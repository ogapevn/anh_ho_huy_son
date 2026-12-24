import { ApiError, requestJson } from '../../services/api'
import { isRecord } from '../../services/storage'

export const DEMO_OTP = '123456'
export const validPhone = (value: string) =>
  /^(?:0|\+84)[35789]\d{8}$/.test(value.replace(/\s/g, ''))
export interface Challenge {
  id: string
  expiresAt: number
  resendAt: number
}
export interface WarrantyRecord {
  id: string
  project: string
  branch: string
  address: string
  start: string
  end: string
  status: 'active' | 'pending' | 'expired'
  materials: string[]
}
export interface WarrantyService {
  start: (phone: string, signal?: AbortSignal) => Promise<Challenge>
  verify: (id: string, code: string, signal?: AbortSignal) => Promise<number>
  list: (signal?: AbortSignal) => Promise<WarrantyRecord[]>
  detail: (id: string, signal?: AbortSignal) => Promise<WarrantyRecord>
  support: (id: string, message: string, signal?: AbortSignal) => Promise<string>
  logout: () => Promise<void>
}

const isChallenge = (value: unknown): value is Challenge =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.expiresAt === 'number' &&
  Number.isFinite(value.expiresAt) &&
  typeof value.resendAt === 'number' &&
  Number.isFinite(value.resendAt)
export const isWarranty = (value: unknown): value is WarrantyRecord =>
  isRecord(value) &&
  ['id', 'project', 'branch', 'address', 'start', 'end'].every(
    (key) => typeof value[key] === 'string',
  ) &&
  ['active', 'pending', 'expired'].includes(String(value.status)) &&
  Array.isArray(value.materials) &&
  value.materials.every((item) => typeof item === 'string')

export class DemoWarrantyService implements WarrantyService {
  private challenge?: Challenge
  private attempts = 0
  private sessionExpiresAt = 0
  private used = false
  constructor(private now = () => Date.now()) {}
  async start(phone: string): Promise<Challenge> {
    if (!validPhone(phone))
      throw new ApiError('Nhập số điện thoại Việt Nam hợp lệ, ví dụ 0912345678.', 400)
    if (this.challenge && this.now() < this.challenge.resendAt)
      throw new ApiError('Hãy đợi hết thời gian gửi lại mã.', 429)
    this.challenge = {
      id: `demo-${this.now()}`,
      expiresAt: this.now() + 120_000,
      resendAt: this.now() + 30_000,
    }
    this.attempts = 0
    this.used = false
    this.sessionExpiresAt = 0
    return this.challenge
  }
  async verify(id: string, code: string): Promise<number> {
    if (!this.challenge || this.challenge.id !== id || this.used)
      throw new ApiError('Mã không còn hiệu lực. Hãy yêu cầu mã mới.', 401)
    if (this.now() >= this.challenge.expiresAt)
      throw new ApiError('Mã xác thực đã hết hạn. Hãy yêu cầu mã mới.', 410)
    if (this.attempts >= 5)
      throw new ApiError('Đã vượt quá số lần thử. Hãy yêu cầu mã mới sau thời gian chờ.', 429)
    this.attempts += 1
    if (code !== DEMO_OTP)
      throw new ApiError(`Mã chưa đúng. Còn ${5 - this.attempts} lần thử.`, 400)
    this.used = true
    this.sessionExpiresAt = this.now() + 15 * 60_000
    return this.sessionExpiresAt
  }
  private requireSession() {
    if (!this.sessionExpiresAt || this.now() >= this.sessionExpiresAt)
      throw new ApiError('Phiên tra cứu đã hết hạn. Vui lòng xác thực lại.', 401)
  }
  async list(): Promise<WarrantyRecord[]> {
    this.requireSession()
    return [
      {
        id: 'DEMO-BH-001',
        project: 'Nhà vườn An Nhiên (minh họa)',
        branch: 'Chi nhánh minh họa',
        address: 'Địa chỉ công trình minh họa',
        start: '2026-01-15',
        end: '2029-01-15',
        status: 'active',
        materials: ['Hệ sơn ngoại thất minh họa', 'Bề mặt trang trí minh họa'],
      },
      {
        id: 'DEMO-BH-002',
        project: 'Không gian sân vườn (minh họa)',
        branch: 'Chi nhánh minh họa',
        address: 'Địa chỉ công trình minh họa',
        start: '2023-01-01',
        end: '2025-01-01',
        status: 'expired',
        materials: ['Vật liệu minh họa'],
      },
    ]
  }
  async detail(id: string) {
    this.requireSession()
    const record = (await this.list()).find((item) => item.id === id)
    if (!record)
      throw new ApiError('Không tìm thấy phiếu hoặc bạn không có quyền xem phiếu này.', 404)
    return record
  }
  async support(id: string, message: string) {
    await this.detail(id)
    if (message.trim().length < 10) throw new ApiError('Nội dung hỗ trợ cần ít nhất 10 ký tự.', 400)
    return 'DEMO — chưa gửi tới bộ phận hỗ trợ'
  }
  async logout() {
    this.sessionExpiresAt = 0
    this.challenge = undefined
    this.used = true
  }
}

export class RemoteWarrantyService implements WarrantyService {
  async start(phone: string, signal?: AbortSignal) {
    const result = await requestJson('/warranty/challenges', {
      method: 'POST',
      body: { phone },
      signal,
    })
    if (!isChallenge(result)) throw new ApiError('Dữ liệu xác thực không hợp lệ.')
    return result
  }
  async verify(id: string, code: string, signal?: AbortSignal) {
    const result = await requestJson('/warranty/session', {
      method: 'POST',
      body: { challengeId: id, code },
      signal,
    })
    if (
      !isRecord(result) ||
      typeof result.expiresAt !== 'number' ||
      !Number.isFinite(result.expiresAt) ||
      result.expiresAt <= Date.now()
    )
      throw new ApiError('Dữ liệu phiên không hợp lệ.')
    return result.expiresAt
  }
  async list(signal?: AbortSignal) {
    const result = await requestJson('/warranty/records', { signal })
    if (!Array.isArray(result) || !result.every(isWarranty))
      throw new ApiError('Dữ liệu danh sách phiếu không hợp lệ.')
    return result
  }
  async detail(id: string, signal?: AbortSignal) {
    const result = await requestJson(`/warranty/records/${encodeURIComponent(id)}`, { signal })
    if (!isWarranty(result)) throw new ApiError('Dữ liệu phiếu không hợp lệ.')
    return result
  }
  async support(id: string, message: string, signal?: AbortSignal) {
    const result = await requestJson(`/warranty/records/${encodeURIComponent(id)}/support`, {
      method: 'POST',
      body: { message },
      signal,
    })
    if (!isRecord(result) || typeof result.reference !== 'string')
      throw new ApiError('Kết quả tiếp nhận chưa hợp lệ.')
    return result.reference
  }
  async logout() {
    await requestJson('/warranty/logout', { method: 'POST' })
  }
}
