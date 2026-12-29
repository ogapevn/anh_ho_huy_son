import { z } from 'zod'
import { contentFiles, contentSchema, managedSections } from '../../src/content/managed-schema.ts'
import type { Session } from './auth.ts'
import { GitHub, shaPattern } from './github.ts'
import { verifyAssets } from './media.ts'
import { AdminError, digest, fetchWithTimeout, readBoundedBody } from './security.ts'
import type { AdminConfig } from './security.ts'

export const operationSchema = z.uuid()
const publishSchema = z.strictObject({
  content: contentSchema,
  revision: z.string().regex(shaPattern),
  operationId: operationSchema,
  message: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((message) =>
      [...message].every(
        (character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127,
      ),
    ),
  assets: z.array(z.string().min(1).max(5000)).max(100),
})
interface OperationMetadata {
  operationId: string
  digest: string
  base: string
}
export interface Publication {
  sha: string
  url: string
  operationId: string
  state: 'committed' | 'live' | 'pending' | 'failed' | 'superseded'
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']'
  if (typeof value === 'object' && value !== null)
    return (
      '{' +
      Object.entries(value)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([key, entry]) => JSON.stringify(key) + ':' + canonical(entry))
        .join(',') +
      '}'
    )
  return JSON.stringify(value)
}

const metadataSchema = z.strictObject({
  operationId: operationSchema,
  digest: z.string().regex(/^[a-f\d]{64}$/),
  base: z.string().regex(shaPattern),
})
function metadata(message: string): OperationMetadata | undefined {
  const line = message.match(/\n\nMINOLUX_ADMIN (\{[^\n]+\})\s*$/)?.[1]
  if (!line) return undefined
  try {
    const result = metadataSchema.safeParse(JSON.parse(line))
    return result.success ? result.data : undefined
  } catch {
    return undefined
  }
}

function publication(
  sha: string,
  operationId: string,
  github: GitHub,
  state: Publication['state'] = 'committed',
): Publication {
  return {
    sha,
    operationId,
    state,
    url: `https://github.com/${encodeURIComponent(github.config.owner)}/${encodeURIComponent(github.config.repository)}/commit/${sha}`,
  }
}

async function recover(
  github: GitHub,
  operation: OperationMetadata,
): Promise<Publication | undefined> {
  const recent = await github.recent()
  if (!Array.isArray(recent))
    throw new AdminError(502, 'Không thể kiểm tra lịch sử xuất bản.', 'GITHUB_UNAVAILABLE')
  for (const commit of recent.slice(0, 50)) {
    const saved =
      typeof commit.commit?.message === 'string' ? metadata(commit.commit.message) : undefined
    if (saved?.operationId !== operation.operationId) continue
    if (saved.digest !== operation.digest || saved.base !== operation.base)
      throw new AdminError(
        409,
        'Mã thao tác đã dùng với nội dung hoặc revision khác. Giữ nguyên yêu cầu xuất bản ban đầu.',
        'OPERATION_CONFLICT',
      )
    if (!shaPattern.test(commit.sha))
      throw new AdminError(502, 'Lịch sử xuất bản không hợp lệ.', 'GITHUB_UNAVAILABLE')
    return publication(commit.sha, operation.operationId, github)
  }
  return undefined
}

export async function publish(
  request: Request,
  session: Session,
  config: AdminConfig,
  github: GitHub,
): Promise<Publication> {
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  )
    throw new AdminError(415, 'Yêu cầu xuất bản phải là JSON.', 'INVALID_CONTENT_TYPE')
  const raw = await readBoundedBody(request, 500 * 1024)
  let input: unknown
  try {
    input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw))
  } catch {
    throw new AdminError(400, 'JSON xuất bản không hợp lệ.', 'VALIDATION_ERROR')
  }
  if (
    typeof input === 'object' &&
    input !== null &&
    'content' in input &&
    typeof input.content === 'object' &&
    input.content !== null &&
    'schemaVersion' in input.content &&
    input.content.schemaVersion !== 1
  )
    throw new AdminError(
      426,
      'Phiên bản nội dung không tương thích. Hãy tải lại trình quản trị.',
      'SCHEMA_UPGRADE_REQUIRED',
    )
  const validated = publishSchema.safeParse(input)
  if (!validated.success)
    throw new AdminError(
      400,
      'Nội dung xuất bản không hợp lệ.',
      'VALIDATION_ERROR',
      validated.error.issues.slice(0, 50).map((issue) => ({
        path: issue.path.filter(
          (part): part is string | number => typeof part === 'string' || typeof part === 'number',
        ),
        message: issue.message,
      })),
    )
  const { content, revision, operationId, assets, message } = validated.data
  const operation: OperationMetadata = {
    operationId,
    digest: digest(canonical(content)),
    base: revision,
  }
  const previous = await recover(github, operation)
  if (previous) return previous
  const current = await github.head()
  if (current !== revision)
    throw new AdminError(
      409,
      'Nguồn đã thay đổi. Giữ nháp, tải lại và đối chiếu trước khi xuất bản.',
      'CONFLICT',
    )
  const source = await github.source(current)
  const receipts = await verifyAssets(assets, content, source.content, session, config)
  const changed = managedSections
    .map((section) => ({
      path: contentFiles[section],
      body: JSON.stringify(content[section], null, 2) + '\n',
    }))
    .filter((file) => source.raw[file.path] !== file.body)
  if (!changed.length && !receipts.length) return publication(current, operationId, github)
  let mutationStarted = false
  try {
    const entries = await Promise.all(
      changed.map(async (file) => ({
        path: file.path,
        mode: '100644' as const,
        type: 'blob' as const,
        sha: await github.blob(file.body, 'utf-8'),
      })),
    )
    for (const receipt of receipts)
      entries.push({ path: receipt.path, mode: '100644', type: 'blob', sha: receipt.sha })
    const tree = await github.call<{ sha: string }>('/git/trees', 'POST', {
      base_tree: source.tree,
      tree: entries,
    })
    if (!shaPattern.test(tree.sha))
      throw new AdminError(502, 'GitHub không xác nhận cây nội dung.', 'GITHUB_UNAVAILABLE')
    mutationStarted = true
    const commit = await github.call<{ sha: string }>('/git/commits', 'POST', {
      message: `${message}\n\nMINOLUX_ADMIN ${JSON.stringify(operation)}`,
      tree: tree.sha,
      parents: [revision],
    })
    if (!shaPattern.test(commit.sha))
      throw new AdminError(502, 'GitHub không xác nhận commit.', 'GITHUB_UNAVAILABLE')
    await github.call(`/git/refs/heads/${encodeURIComponent(config.branch)}`, 'PATCH', {
      sha: commit.sha,
      force: false,
    })
    return publication(commit.sha, operationId, github)
  } catch (error) {
    if (!mutationStarted) throw error
    try {
      const saved = await recover(github, operation)
      if (saved) return saved
    } catch (recoveryError) {
      if (recoveryError instanceof AdminError && recoveryError.code === 'OPERATION_CONFLICT')
        throw recoveryError
    }
    if (error instanceof AdminError && error.status === 409) throw error
    throw new AdminError(
      503,
      'Chưa xác định được kết quả xuất bản. Giữ nguyên nháp, revision và mã thao tác; thử lại cùng yêu cầu để khôi phục, không tạo mã mới.',
      'PUBLISH_UNCERTAIN',
    )
  }
}

export async function publicationStatus(request: Request, github: GitHub): Promise<Publication> {
  const url = new URL(request.url)
  const sha = url.searchParams.get('sha') ?? ''
  const operationId = url.searchParams.get('operationId') ?? ''
  if (!shaPattern.test(sha) || !operationSchema.safeParse(operationId).success)
    throw new AdminError(400, 'Revision hoặc mã thao tác không hợp lệ.', 'VALIDATION_ERROR')
  const result = publication(sha, operationId, github)
  let deployedSha: string | undefined
  try {
    const markerUrl = new URL('/.well-known/minolux-build.json', github.config.origin)
    markerUrl.searchParams.set('publication', `${sha}-${Date.now()}`)
    const marker = await fetchWithTimeout(github.fetcher, markerUrl.toString(), {
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache, no-store' },
    })
    if (marker.ok) {
      const deployed = (await marker.json()) as { sha?: unknown }
      if (deployed.sha === sha) return { ...result, state: 'live' }
      if (typeof deployed.sha === 'string' && shaPattern.test(deployed.sha))
        deployedSha = deployed.sha
    }
  } catch {
    /* A failed marker poll never changes a confirmed source commit to live. */
  }
  try {
    const head = await github.head()
    if (deployedSha) {
      type Comparison = { status?: string; ahead_by?: number; merge_base_commit?: { sha?: string } }
      const newer = await github.call<Comparison>(`/compare/${sha}...${deployedSha}`)
      if (
        newer.status === 'ahead' &&
        (newer.ahead_by ?? 0) > 0 &&
        newer.merge_base_commit?.sha === sha
      ) {
        let onBranch = head === deployedSha
        if (!onBranch) {
          const branch = await github.call<Comparison>(`/compare/${deployedSha}...${head}`)
          onBranch = branch.status === 'ahead' && branch.merge_base_commit?.sha === deployedSha
        }
        if (onBranch) return { ...result, state: 'superseded' }
      }
    }
    const status = await github.call<{ state?: string }>(`/commits/${sha}/status`)
    return {
      ...result,
      state: status.state === 'failure' || status.state === 'error' ? 'failed' : 'pending',
    }
  } catch {
    return result
  }
}
