import { createHash } from 'node:crypto'
import {
  AdminError,
  cookie,
  equalTokens,
  fetchWithTimeout,
  oauthCookie,
  randomToken,
  readCookie,
  seal,
  sessionCookie,
  unseal,
} from './security.ts'
import type { AdminConfig } from './security.ts'

export interface Session {
  id: string
  login: string
  token: string
  csrf: string
}

export async function storedSession(
  request: Request,
  config: AdminConfig,
): Promise<Session | undefined> {
  const data = await unseal(readCookie(request, sessionCookie), config.secret, 'session')
  if (
    !data ||
    typeof data.id !== 'string' ||
    !config.allowedIds.has(data.id) ||
    typeof data.login !== 'string' ||
    typeof data.token !== 'string' ||
    typeof data.csrf !== 'string'
  )
    return undefined
  return { id: data.id, login: data.login, token: data.token, csrf: data.csrf }
}

async function githubUser(
  token: string,
  fetcher: typeof fetch,
): Promise<{ id: string; login: string }> {
  const response = await fetchWithTimeout(fetcher, 'https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  })
  if (response.status === 401 || response.status === 403)
    throw new AdminError(401, 'Phiên GitHub không còn hợp lệ. Hãy đăng nhập lại.', 'UNAUTHORIZED')
  if (!response.ok)
    throw new AdminError(502, 'Không thể xác minh tài khoản GitHub.', 'UPSTREAM_UNAVAILABLE')
  let user: { id?: unknown; login?: unknown }
  try {
    user = (await response.json()) as typeof user
  } catch {
    throw new AdminError(502, 'Không thể xác minh tài khoản GitHub.', 'UPSTREAM_UNAVAILABLE')
  }
  if (
    !Number.isSafeInteger(user.id) ||
    Number(user.id) <= 0 ||
    typeof user.login !== 'string' ||
    !/^[a-zA-Z0-9-]{1,100}$/.test(user.login)
  )
    throw new AdminError(401, 'Tài khoản GitHub không hợp lệ.', 'UNAUTHORIZED')
  return { id: String(user.id), login: user.login }
}

export async function authenticate(
  request: Request,
  config: AdminConfig,
  fetcher: typeof fetch,
): Promise<Session> {
  const session = await storedSession(request, config)
  if (!session) throw new AdminError(401, 'Vui lòng đăng nhập tài khoản quản trị.', 'UNAUTHORIZED')
  const user = await githubUser(session.token, fetcher)
  if (user.id !== session.id || !config.allowedIds.has(user.id))
    throw new AdminError(401, 'Tài khoản không được phép quản trị.', 'UNAUTHORIZED')
  return { ...session, login: user.login }
}

export function csrf(request: Request, session: Session): void {
  if (!equalTokens(request.headers.get('x-csrf-token') ?? '', session.csrf))
    throw new AdminError(403, 'Phiên thao tác không hợp lệ. Hãy tải lại trang.', 'FORBIDDEN')
}

export async function beginLogin(config: AdminConfig): Promise<Response> {
  const state = randomToken()
  const verifier = randomToken()
  const token = await seal({ kind: 'oauth', state, verifier }, config.secret, 600)
  const url = new URL('https://github.com/login/oauth/authorize')
  url.searchParams.set('client_id', config.oauthClientId)
  url.searchParams.set('redirect_uri', config.origin + '/api/admin?action=callback')
  url.searchParams.set('scope', 'read:user')
  url.searchParams.set('state', state)
  url.searchParams.set('code_challenge', createHash('sha256').update(verifier).digest('base64url'))
  url.searchParams.set('code_challenge_method', 'S256')
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString(), 'Set-Cookie': cookie(oauthCookie, token, config, 600) },
  })
}

export async function finishLogin(
  request: Request,
  config: AdminConfig,
  fetcher: typeof fetch,
): Promise<Response> {
  const url = new URL(request.url)
  const state = await unseal(readCookie(request, oauthCookie), config.secret, 'oauth')
  const code = url.searchParams.get('code')
  if (
    !state ||
    typeof state.state !== 'string' ||
    typeof state.verifier !== 'string' ||
    !equalTokens(url.searchParams.get('state') ?? '', state.state) ||
    !code ||
    code.length > 1024
  )
    throw new AdminError(400, 'Yêu cầu đăng nhập đã hết hạn hoặc không hợp lệ.', 'OAUTH_INVALID')
  const response = await fetchWithTimeout(fetcher, 'https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: config.oauthClientId,
      client_secret: config.oauthClientSecret,
      code,
      code_verifier: state.verifier,
      redirect_uri: config.origin + '/api/admin?action=callback',
    }),
  })
  if (!response.ok)
    throw new AdminError(502, 'Không thể hoàn tất đăng nhập GitHub.', 'OAUTH_FAILED')
  let result: { access_token?: unknown }
  try {
    result = (await response.json()) as typeof result
  } catch {
    throw new AdminError(502, 'Không thể hoàn tất đăng nhập GitHub.', 'OAUTH_FAILED')
  }
  if (
    typeof result.access_token !== 'string' ||
    !result.access_token ||
    result.access_token.length > 1000
  )
    throw new AdminError(401, 'GitHub từ chối đăng nhập. Vui lòng thử lại.', 'OAUTH_FAILED')
  const user = await githubUser(result.access_token, fetcher)
  if (!config.allowedIds.has(user.id))
    throw new AdminError(403, 'Tài khoản GitHub không nằm trong danh sách quản trị.', 'FORBIDDEN')
  const session = await seal(
    { kind: 'session', ...user, token: result.access_token, csrf: randomToken() },
    config.secret,
    8 * 3600,
  )
  const headers = new Headers({ Location: config.origin + '/admin' })
  headers.append('Set-Cookie', cookie(sessionCookie, session, config, 8 * 3600))
  headers.append('Set-Cookie', cookie(oauthCookie, '', config, 0))
  return new Response(null, { status: 302, headers })
}
