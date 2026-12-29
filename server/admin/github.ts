import type { ManagedContent } from '../../src/content/managed-schema.ts'
import {
  contentFiles,
  managedSections,
  parseContentFiles,
  contentVersionFile,
} from '../../src/content/managed-schema.ts'
import { AdminError, fetchWithTimeout } from './security.ts'
import type { AdminConfig } from './security.ts'

interface GitHubFile {
  type: string
  encoding: string
  content: string
  sha: string
}
export interface GitCommit {
  sha: string
  message: string
  tree: { sha: string }
  parents?: { sha: string }[]
}
export interface RecentCommit {
  sha: string
  commit: { message: string }
}
export interface SourceContent {
  content: ManagedContent
  revision: string
  tree: string
  raw: Record<string, string>
}
export const shaPattern = /^[a-f\d]{40}$/

export class GitHub {
  readonly base: string
  constructor(
    readonly config: AdminConfig,
    readonly fetcher: typeof fetch,
  ) {
    this.base = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repository)}`
  }

  async call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const response = await fetchWithTimeout(this.fetcher, this.base + path, {
      method,
      headers: {
        Authorization: `Bearer ${this.config.repositoryToken}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!response.ok) {
      if (response.status === 404)
        throw new AdminError(
          502,
          'Không tìm thấy dữ liệu nguồn hoặc repository chưa cấp quyền truy cập.',
          'GITHUB_NOT_FOUND',
        )
      if ([409, 422].includes(response.status))
        throw new AdminError(
          409,
          'Nhánh đã thay đổi hoặc quy tắc repository chặn xuất bản. Hãy tải lại nguồn để đối chiếu.',
          'CONFLICT',
        )
      if (response.status === 429 || response.status === 403)
        throw new AdminError(
          503,
          'GitHub đang giới hạn yêu cầu hoặc tài khoản thiếu quyền. Vui lòng thử lại sau.',
          'GITHUB_UNAVAILABLE',
        )
      if (response.status === 401)
        throw new AdminError(
          503,
          'Quyền truy cập repository không còn hợp lệ.',
          'GITHUB_UNAVAILABLE',
        )
      throw new AdminError(502, 'Không thể đọc hoặc ghi dữ liệu GitHub.', 'GITHUB_UNAVAILABLE')
    }
    try {
      return (await response.json()) as T
    } catch {
      throw new AdminError(502, 'GitHub trả về dữ liệu không hợp lệ.', 'GITHUB_UNAVAILABLE')
    }
  }

  async head(): Promise<string> {
    const result = await this.call<{ object: { sha: string } }>(
      `/git/ref/heads/${encodeURIComponent(this.config.branch)}`,
    )
    if (!shaPattern.test(result.object?.sha ?? ''))
      throw new AdminError(502, 'GitHub trả về revision không hợp lệ.', 'GITHUB_UNAVAILABLE')
    return result.object.sha
  }

  recent(): Promise<RecentCommit[]> {
    return this.call(`/commits?sha=${encodeURIComponent(this.config.branch)}&per_page=50`)
  }
  commit(sha: string): Promise<GitCommit> {
    return this.call(`/git/commits/${sha}`)
  }

  async file(path: string, revision: string): Promise<string> {
    let result: GitHubFile
    try {
      result = await this.call<GitHubFile>(
        `/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${revision}`,
      )
    } catch (error) {
      if (error instanceof AdminError && error.code === 'GITHUB_NOT_FOUND')
        throw new AdminError(
          426,
          'Thiếu tài liệu nội dung quản lý tại revision hiện tại. Hãy kiểm tra phiên bản nguồn.',
          'SCHEMA_UPGRADE_REQUIRED',
        )
      throw error
    }
    if (
      result.type !== 'file' ||
      result.encoding !== 'base64' ||
      typeof result.content !== 'string' ||
      result.content.length > 3 * 1024 * 1024
    )
      throw new AdminError(
        426,
        'Cấu trúc nội dung nguồn không tương thích. Hãy chờ deployment mới và tải lại.',
        'SCHEMA_UPGRADE_REQUIRED',
      )
    return Buffer.from(result.content, 'base64').toString('utf8')
  }

  async source(revision?: string): Promise<SourceContent> {
    const current = revision ?? (await this.head())
    const paths = [...managedSections.map((section) => contentFiles[section]), contentVersionFile]
    const [commit, ...rawFiles] = await Promise.all([
      this.commit(current),
      ...paths.map((path) => this.file(path, current)),
    ])
    const raw = Object.fromEntries(paths.map((path, index) => [path, rawFiles[index]]))
    try {
      const files = Object.fromEntries(
        paths.map((path) => [path, JSON.parse(raw[path]) as unknown]),
      )
      const content = parseContentFiles(files)
      if (!shaPattern.test(commit.tree?.sha ?? '')) throw new Error('Missing source tree')
      return { content, revision: current, tree: commit.tree.sha, raw }
    } catch {
      throw new AdminError(
        426,
        'Nội dung nguồn không tương thích với trình quản trị này. Giữ nháp và tải lại sau khi deployment hoàn tất.',
        'SCHEMA_UPGRADE_REQUIRED',
      )
    }
  }

  async blob(content: string, encoding: 'utf-8' | 'base64'): Promise<string> {
    const result = await this.call<{ sha: string }>('/git/blobs', 'POST', { content, encoding })
    if (!shaPattern.test(result.sha))
      throw new AdminError(502, 'GitHub không xác nhận blob.', 'GITHUB_UNAVAILABLE')
    return result.sha
  }
}
