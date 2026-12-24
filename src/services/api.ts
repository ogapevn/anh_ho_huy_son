import { site } from '../content/site'
import { isRecord } from './storage'

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function requestJson(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; signal?: AbortSignal } = {},
): Promise<unknown> {
  if (!site.apiUrl) throw new ApiError('Dịch vụ chưa được cấu hình.')
  const base = new URL(site.apiUrl, window.location.origin)
  if (base.username || base.password || base.search || base.hash)
    throw new ApiError('Cấu hình dịch vụ không hợp lệ.')
  if (base.protocol !== 'https:' && base.origin !== window.location.origin)
    throw new ApiError('Dịch vụ phải dùng HTTPS hoặc cùng nguồn với website.')
  const timeout = AbortSignal.timeout(15_000)
  const signal = options.signal ? AbortSignal.any([timeout, options.signal]) : timeout
  try {
    const response = await fetch(`${base.href.replace(/\/$/, '')}${path}`, {
      method: options.method || 'GET',
      credentials: 'include',
      signal,
      headers: {
        Accept: 'application/json',
        ...(options.body !== undefined
          ? { 'Content-Type': 'application/json', 'X-Requested-With': 'MINOLUX' }
          : {}),
      },
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    })
    if (!response.ok) {
      const messages: Record<number, string> = {
        400: 'Dữ liệu chưa hợp lệ. Vui lòng kiểm tra lại.',
        401: 'Phiên tra cứu đã hết hạn. Vui lòng xác thực lại.',
        403: 'Bạn không có quyền truy cập hồ sơ này.',
        404: 'Không tìm thấy hồ sơ yêu cầu.',
        410: 'Mã xác thực đã hết hạn. Hãy yêu cầu mã mới.',
        429: 'Bạn thao tác quá nhanh. Vui lòng đợi trước khi thử lại.',
      }
      throw new ApiError(
        messages[response.status] || 'Dịch vụ tạm thời gián đoạn. Vui lòng thử lại sau.',
        response.status,
      )
    }
    if (response.status === 204) return null
    try {
      return await response.json()
    } catch {
      throw new ApiError('Dịch vụ trả về dữ liệu không hợp lệ.')
    }
  } catch (cause) {
    if (cause instanceof ApiError) throw cause
    if (options.signal?.aborted) throw new ApiError('Yêu cầu đã được hủy.')
    if (timeout.aborted) throw new ApiError('Kết nối quá thời gian chờ. Vui lòng thử lại.')
    throw new ApiError('Không kết nối được dịch vụ. Kiểm tra mạng và thử lại.')
  }
}

export async function sendInquiry(
  input: {
    name: string
    phone: string
    email: string
    topic: string
    message: string
    consent: boolean
  },
  signal?: AbortSignal,
) {
  const response = await requestJson('/inquiries', { method: 'POST', body: input, signal })
  if (
    !isRecord(response) ||
    typeof response.reference !== 'string' ||
    response.reference.length > 100
  )
    throw new ApiError('Dịch vụ trả về kết quả chưa hợp lệ. Vui lòng kiểm tra trước khi gửi lại.')
  return response.reference
}
