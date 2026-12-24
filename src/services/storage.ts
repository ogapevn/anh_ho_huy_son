export interface StorageResult<T> {
  value: T
  warning?: string
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function readStored<T>(
  storage: Pick<Storage, 'getItem'>,
  key: string,
  fallback: T,
  valid: (value: unknown) => value is T,
): StorageResult<T> {
  try {
    const raw = storage.getItem(key)
    if (!raw) return { value: fallback }
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed) || parsed.version !== 1 || !valid(parsed.value)) {
      return {
        value: fallback,
        warning: 'Dữ liệu đã lưu không còn tương thích. Bạn có thể lưu lại lựa chọn mới.',
      }
    }
    return { value: parsed.value }
  } catch {
    return { value: fallback, warning: 'Không đọc được dữ liệu đã lưu trên thiết bị này.' }
  }
}

export function writeStored<T>(
  storage: Pick<Storage, 'setItem'>,
  key: string,
  value: T,
): string | undefined {
  try {
    storage.setItem(key, JSON.stringify({ version: 1, value }))
    return undefined
  } catch {
    return 'Không thể lưu trên thiết bị. Bộ nhớ có thể đã đầy hoặc trình duyệt đang chặn lưu trữ.'
  }
}

export function downloadFile(name: string, value: string | Blob, type = 'application/json') {
  const blob = typeof value === 'string' ? new Blob([value], { type }) : value
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLocaleLowerCase('vi')
    .trim()
}
