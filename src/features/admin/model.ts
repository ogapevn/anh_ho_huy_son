import { z } from 'zod'
import { contentSchema, type ManagedContent } from '../../content/managed-schema'

export type FieldPath = (string | number)[]
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
export function fieldId(path: FieldPath) {
  return `admin-field-${encodeURIComponent(JSON.stringify(path))}`
}
export function getValue(value: unknown, path: FieldPath): unknown {
  if (!path.length) return value
  const [key, ...rest] = path
  return getValue(
    Array.isArray(value) && typeof key === 'number'
      ? value[key]
      : isRecord(value)
        ? value[String(key)]
        : undefined,
    rest,
  )
}
export function setValue(value: unknown, path: FieldPath, next: unknown): unknown {
  if (!path.length) return next
  const [key, ...rest] = path
  if (Array.isArray(value) && typeof key === 'number')
    return value.map((item: unknown, i: number) => (i === key ? setValue(item, rest, next) : item))
  const source = isRecord(value) ? value : {}
  return { ...source, [key]: setValue(source[String(key)], rest, next) }
}
export const publishPayloadSchema = z.object({
  content: contentSchema,
  revision: z.string(),
  operationId: z.string(),
  message: z.string(),
  assets: z.array(z.string()),
})
export type PublishPayload = z.infer<typeof publishPayloadSchema>
export const publicationSchema = z.object({
  sha: z.string(),
  url: z.string().optional(),
  operationId: z.string().optional(),
  state: z.enum(['committed', 'live', 'pending', 'failed', 'superseded']),
})
export type Publication = z.infer<typeof publicationSchema>
export const sessionSchema = z.object({
  configured: z.boolean(),
  authenticated: z.boolean(),
  user: z.object({ id: z.string(), login: z.string() }).optional(),
  csrfToken: z.string().optional(),
  missing: z.array(z.string()).optional(),
})
export type Session = z.infer<typeof sessionSchema>
export const contentResponseSchema = z.object({
  content: contentSchema,
  revision: z.string().min(1),
})
export const mediaResponseSchema = z.object({
  image: z.object({
    name: z.string().regex(/^[\w-]+\.(png|jpe?g|webp)$/),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: z.string(),
  }),
  receipt: z.string(),
})
export const issueSchema = z.object({
  path: z.array(z.union([z.string(), z.number()])),
  message: z.string(),
})
export type FieldIssue = z.infer<typeof issueSchema>
const errorSchema = z.object({
  error: z.string(),
  code: z.string().optional(),
  issues: z.array(issueSchema).optional(),
})
export class AdminError extends Error {
  constructor(
    message: string,
    readonly status = 0,
    readonly code?: string,
    readonly issues: FieldIssue[] = [],
  ) {
    super(message)
  }
}
export async function request<T>(
  action: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
  signal?: AbortSignal,
): Promise<T> {
  const timer = new AbortController()
  const timeout = window.setTimeout(() => timer.abort(), 25_000)
  try {
    const response = await fetch(`/api/admin?action=${action}`, {
      ...init,
      credentials: 'same-origin',
      cache: 'no-store',
      signal: signal ? AbortSignal.any([signal, timer.signal]) : timer.signal,
    })
    const raw: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      const error = errorSchema.safeParse(raw)
      throw new AdminError(
        error.success ? error.data.error : `Yêu cầu thất bại (${response.status}).`,
        response.status,
        error.success ? error.data.code : undefined,
        error.success ? error.data.issues : [],
      )
    }
    const parsed = schema.safeParse(raw)
    if (!parsed.success)
      throw new AdminError('Phản hồi máy chủ không hợp lệ. Nháp của bạn vẫn được giữ.')
    return parsed.data
  } catch (error) {
    if (error instanceof AdminError) throw error
    throw new AdminError(
      timer.signal.aborted
        ? 'Yêu cầu quá thời gian chờ. Chưa xác định kết quả.'
        : 'Mất kết nối. Chưa xác định kết quả; nháp của bạn vẫn được giữ.',
    )
  } finally {
    window.clearTimeout(timeout)
  }
}
const draftSchema = z.object({
  revision: z.string(),
  base: contentSchema,
  content: z.unknown(),
  receipts: z.record(z.string(), z.string()),
  operation: publishPayloadSchema.nullable(),
  savedAt: z.string(),
})
export type SavedDraft = z.infer<typeof draftSchema>
export function draftPrefix(userId: string) {
  return `minolux.admin.draft.${encodeURIComponent(userId)}.`
}
export function draftKey(userId: string, revision: string) {
  return `${draftPrefix(userId)}${encodeURIComponent(revision)}`
}
export function readDrafts(userId: string): SavedDraft[] {
  const drafts: SavedDraft[] = []
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(draftPrefix(userId))) continue
    try {
      const result = draftSchema.safeParse(JSON.parse(localStorage.getItem(key) || 'null'))
      if (
        result.success &&
        (result.data.operation ||
          JSON.stringify(result.data.content) !== JSON.stringify(result.data.base))
      )
        drafts.push(result.data)
    } catch {
      /* An unreadable entry never replaces the server content. */
    }
  }
  return drafts.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}
export function changedSections(base: ManagedContent, content: unknown) {
  return Object.keys(base).filter(
    (key) =>
      key !== 'schemaVersion' &&
      JSON.stringify(getValue(base, [key])) !== JSON.stringify(getValue(content, [key])),
  )
}
export function downloadDraft(content: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'minolux-ban-nhap.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function mediaDatabase(): Promise<IDBDatabase> {
  if (!globalThis.indexedDB) throw new Error('Trình duyệt không hỗ trợ IndexedDB.')
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('minolux-admin-media', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('files')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Kho ảnh đang bị khóa.'))
  })
}
export async function storeImage(userId: string, name: string, file: Blob): Promise<void> {
  const db = await mediaDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite')
      tx.objectStore('files').put(file, `${userId}/${name}`)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
export async function loadImage(userId: string, name: string): Promise<Blob | null> {
  const db = await mediaDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('files').objectStore('files').get(`${userId}/${name}`)
      request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null)
      request.onerror = () => reject(request.error)
    })
  } finally {
    db.close()
  }
}
export async function deleteImages(userId: string): Promise<void> {
  const db = await mediaDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite')
      const store = tx.objectStore('files')
      const cursor = store.openCursor()
      cursor.onsuccess = () => {
        const item = cursor.result
        if (item) {
          if (String(item.key).startsWith(`${userId}/`)) item.delete()
          item.continue()
        }
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
