import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { EncryptJWT, jwtDecrypt } from 'jose'

export class AdminError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'REQUEST_FAILED',
    public issues?: { path: (string | number)[]; message: string }[],
  ) {
    super(message)
  }
}

export interface AdminConfig {
  origin: string
  secret: string
  allowedIds: Set<string>
  oauthClientId: string
  oauthClientSecret: string
  repositoryToken: string
  owner: string
  repository: string
  branch: string
  secure: boolean
  preview: boolean
}

export const sessionCookie = 'minolux_admin'
export const oauthCookie = 'minolux_oauth'
const required = [
  'ADMIN_ORIGIN',
  'ADMIN_SESSION_SECRET',
  'ADMIN_GITHUB_USER_IDS',
  'GITHUB_OAUTH_CLIENT_ID',
  'GITHUB_OAUTH_CLIENT_SECRET',
  'GITHUB_TOKEN',
  'GITHUB_OWNER',
  'GITHUB_REPO',
] as const

export function configuration(env: NodeJS.ProcessEnv): { config?: AdminConfig; missing: string[] } {
  const missing: string[] = required.filter((name) => !env[name]?.trim())
  let origin: URL | undefined
  try {
    origin = new URL(env.ADMIN_ORIGIN ?? '')
    const localhost = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
    if (
      origin.username ||
      origin.password ||
      origin.pathname !== '/' ||
      origin.search ||
      origin.hash ||
      (origin.protocol !== 'https:' &&
        !(
          origin.protocol === 'http:' &&
          localhost &&
          !env.VERCEL &&
          !env.VERCEL_ENV &&
          env.NODE_ENV !== 'production'
        ))
    )
      origin = undefined
  } catch {
    /* Invalid configuration is reported by field name only. */
  }
  if (!origin && !missing.includes('ADMIN_ORIGIN')) missing.push('ADMIN_ORIGIN')
  if (
    Buffer.byteLength(env.ADMIN_SESSION_SECRET ?? '') < 32 &&
    !missing.includes('ADMIN_SESSION_SECRET')
  )
    missing.push('ADMIN_SESSION_SECRET')
  const ids = (env.ADMIN_GITHUB_USER_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
  if (
    (!ids.length || ids.some((id) => !/^[1-9]\d*$/.test(id))) &&
    !missing.includes('ADMIN_GITHUB_USER_IDS')
  )
    missing.push('ADMIN_GITHUB_USER_IDS')
  for (const key of ['GITHUB_OWNER', 'GITHUB_REPO'] as const) {
    if (!/^[a-zA-Z0-9_.-]+$/.test(env[key] ?? '') && !missing.includes(key)) missing.push(key)
  }
  const branch = env.GITHUB_BRANCH || 'main'
  if (
    branch.length > 200 ||
    !/^[\w./-]+$/.test(branch) ||
    branch.includes('..') ||
    branch.startsWith('/') ||
    branch.endsWith('/') ||
    branch.endsWith('.lock')
  )
    missing.push('GITHUB_BRANCH')
  if (missing.length || !origin) return { missing }
  return {
    missing,
    config: {
      origin: origin.origin,
      secret: env.ADMIN_SESSION_SECRET!,
      allowedIds: new Set(ids),
      oauthClientId: env.GITHUB_OAUTH_CLIENT_ID!,
      oauthClientSecret: env.GITHUB_OAUTH_CLIENT_SECRET!,
      repositoryToken: env.GITHUB_TOKEN!,
      owner: env.GITHUB_OWNER!,
      repository: env.GITHUB_REPO!,
      branch,
      secure: origin.protocol === 'https:',
      preview: env.VERCEL_ENV === 'preview',
    },
  }
}

function key(secret: string): Uint8Array {
  return createHash('sha256').update(secret).digest()
}

export async function seal(
  payload: Record<string, unknown>,
  secret: string,
  seconds: number,
): Promise<string> {
  return new EncryptJWT(payload)
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setIssuer('minolux-admin')
    .setAudience('minolux-admin')
    .setExpirationTime(Math.floor(Date.now() / 1000) + seconds)
    .encrypt(key(secret))
}

export async function unseal(
  token: string,
  secret: string,
  kind: string,
): Promise<Record<string, unknown> | undefined> {
  try {
    const { payload } = await jwtDecrypt(token, key(secret), {
      issuer: 'minolux-admin',
      audience: 'minolux-admin',
      keyManagementAlgorithms: ['dir'],
      contentEncryptionAlgorithms: ['A256GCM'],
    })
    return payload.kind === kind ? payload : undefined
  } catch {
    return undefined
  }
}

export function readCookie(request: Request, name: string): string {
  const matches = (request.headers.get('cookie') ?? '')
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.startsWith(name + '='))
  return matches.length === 1 ? matches[0].slice(name.length + 1) : ''
}

export function cookie(name: string, value: string, config: AdminConfig, maxAge: number): string {
  return `${name}=${value}; Path=/api/admin; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${config.secure ? '; Secure' : ''}`
}

export function randomToken(): string {
  return randomBytes(32).toString('base64url')
}
export function digest(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}
export function equalTokens(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length > 0 && left.length === right.length && timingSafeEqual(left, right)
}

export function checkOrigin(
  request: Request,
  config: AdminConfig,
  required: boolean,
  allowCrossSiteNavigation = false,
): void {
  const origin = request.headers.get('origin')
  if ((required && !origin) || (origin !== null && origin !== config.origin))
    throw new AdminError(403, 'Yêu cầu phải đến từ trang quản trị đã cấu hình.', 'FORBIDDEN')
  if (request.headers.get('sec-fetch-site') === 'cross-site' && !allowCrossSiteNavigation)
    throw new AdminError(403, 'Không cho phép yêu cầu từ trang khác.', 'FORBIDDEN')
}

export async function readBoundedBody(request: Request, limit: number): Promise<Uint8Array> {
  const length = request.headers.get('content-length')
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > limit))
    throw new AdminError(413, 'Dữ liệu vượt quá dung lượng cho phép.', 'BODY_TOO_LARGE')
  if (!request.body) return new Uint8Array()
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const result = await reader.read()
      if (result.done) break
      size += result.value.byteLength
      if (size > limit) {
        await reader.cancel()
        throw new AdminError(413, 'Dữ liệu vượt quá dung lượng cho phép.', 'BODY_TOO_LARGE')
      }
      chunks.push(result.value)
    }
  } finally {
    reader.releaseLock()
  }
  return Buffer.concat(chunks)
}

export async function fetchWithTimeout(
  fetcher: typeof fetch,
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetcher(url, {
      ...options,
      signal: controller.signal,
      cache: 'no-store',
      redirect: 'error',
    })
    // Keep the deadline active while reading, not merely until response headers arrive.
    if (!response.body) return response
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let length = 0
    try {
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) break
        length += chunk.value.byteLength
        if (length > 4 * 1024 * 1024) {
          await reader.cancel()
          throw new Error('Upstream response too large')
        }
        chunks.push(chunk.value)
      }
    } finally {
      reader.releaseLock()
    }
    return new Response(Buffer.concat(chunks), {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    })
  } catch {
    throw new AdminError(
      502,
      'Không thể kết nối dịch vụ. Vui lòng thử lại cùng thao tác.',
      'UPSTREAM_UNAVAILABLE',
    )
  } finally {
    clearTimeout(timeout)
  }
}
