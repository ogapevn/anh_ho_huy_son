/* oxlint-disable react/set-state-in-effect -- Session changes start external requests and must clear previously visible private records. */
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { site } from '../../content/site'
import { ActionLink, EmptyState, PageHeading } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { ApiError } from '../../services/api'
import { downloadFile, normalizeSearch } from '../../services/storage'
import { useWarranty } from './warranty-context'
import { DEMO_OTP, validPhone } from './service'
import type { Challenge, WarrantyRecord } from './service'

const statusLabels = { active: 'Đang hiệu lực', pending: 'Chờ kích hoạt', expired: 'Hết hạn' }
const dateLabel = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').reverse().join('/') : date
function DemoNotice() {
  return (
    !site.apiUrl && (
      <div className="notice-box demo-notice">
        <strong>Bản minh họa bảo hành.</strong> Không gửi SMS, không sử dụng hồ sơ khách hàng thật.
        Mã thử nghiệm: <strong>{DEMO_OTP}</strong>.
      </div>
    )
  )
}

export function WarrantyPage() {
  const { service, expiresAt, authenticate, signOut } = useWarranty()
  const [phone, setPhone] = useState('')
  const [challenge, setChallenge] = useState<Challenge>()
  const [code, setCode] = useState('')
  const [clock, setClock] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<WarrantyRecord[]>([])
  const [query, setQuery] = useState('')
  const [listVersion, retryList] = useState(0)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => {
    if (!challenge) return
    const interval = setInterval(() => setClock(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [challenge])
  useEffect(() => {
    if (!expiresAt) {
      setRecords([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    setError('')
    service
      .list(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setRecords(value)
      })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Không tải được danh sách.')
          if (cause instanceof ApiError && cause.status === 401) {
            authenticate(0)
            setChallenge(undefined)
          }
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [expiresAt, service, listVersion, authenticate])
  const run = async (action: (signal: AbortSignal) => Promise<void>) => {
    abort.current?.abort()
    const controller = new AbortController()
    abort.current = controller
    setLoading(true)
    setError('')
    try {
      await action(controller.signal)
    } catch (cause) {
      if (!controller.signal.aborted)
        setError(cause instanceof Error ? cause.message : 'Không thực hiện được yêu cầu.')
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }
  const start = () =>
    run(async (signal) => {
      if (!validPhone(phone))
        throw new Error('Nhập số điện thoại Việt Nam hợp lệ, ví dụ 0912345678.')
      setChallenge(await service.start(phone.replace(/\s/g, ''), signal))
      setCode('')
      setClock(Date.now())
    })
  const resend = challenge ? Math.max(0, Math.ceil((challenge.resendAt - clock) / 1000)) : 0
  const expired = Boolean(challenge && clock >= challenge.expiresAt)
  const filtered = records.filter((record) =>
    normalizeSearch(`${record.id} ${record.project}`).includes(normalizeSearch(query)),
  )
  return (
    <>
      <PageHeading
        title="Tra cứu & xác thực phiếu bảo hành."
        eyebrow="Hồ sơ bảo hành điện tử"
        description="Xác thực thông tin trước khi truy cập các phiếu và yêu cầu hỗ trợ của công trình."
      />
      <section className="section container">
        <DemoNotice />
        {!expiresAt ? (
          <div className="editorial-columns warranty-form">
            <div>
              <p className="eyebrow">01 / XÁC THỰC THÔNG TIN</p>
              <h2>Hồ sơ của bạn được bảo vệ.</h2>
              <p>
                Nhập số điện thoại đã đăng ký để bắt đầu. Mã xác thực chỉ có hiệu lực trong thời
                gian giới hạn.
              </p>
              <Icon name="shield" width={52} height={52} className="text-primary" />
            </div>
            <form
              className="panel"
              onSubmit={(event) => {
                event.preventDefault()
                if (challenge)
                  void run(async (signal) => {
                    if (!/^\d{6}$/.test(code)) throw new Error('Nhập đủ 6 chữ số xác thực.')
                    authenticate(await service.verify(challenge.id, code, signal))
                  })
                else void start()
              }}
              noValidate
            >
              {!challenge ? (
                <label className="field">
                  Số điện thoại đăng ký
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder="0912345678"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    maxLength={20}
                  />
                </label>
              ) : (
                <>
                  <p>
                    Mã xác thực cho số{' '}
                    <strong>{phone.replace(/(\d{3})\d+(\d{3})$/, '$1***$2')}</strong>
                  </p>
                  <label className="field">
                    Mã xác thực 6 chữ số
                    <input
                      className="otp-input"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={code}
                      onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                    />
                  </label>
                  <p className="fine-print" role="status">
                    {expired
                      ? 'Mã đã hết hạn. Hãy yêu cầu mã mới.'
                      : `Mã có hiệu lực trong ${Math.max(0, Math.ceil((challenge.expiresAt - clock) / 1000))} giây.`}
                  </p>
                </>
              )}
              {error && (
                <p className="error-message" role="alert">
                  {error}
                </p>
              )}
              <div className="button-group">
                <button
                  type="submit"
                  className="button"
                  disabled={loading || (Boolean(challenge) && expired)}
                >
                  {loading
                    ? 'Đang xử lý…'
                    : challenge
                      ? 'Xác nhận mã'
                      : site.apiUrl
                        ? 'Yêu cầu mã xác thực'
                        : 'Bắt đầu tra cứu minh họa'}
                </button>
                {challenge && (
                  <>
                    <button
                      type="button"
                      className="text-button"
                      disabled={loading || resend > 0}
                      onClick={() => void start()}
                    >
                      {resend ? `Gửi lại sau ${resend}s` : 'Yêu cầu mã mới'}
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      disabled={loading}
                      onClick={() => {
                        setChallenge(undefined)
                        setError('')
                        setCode('')
                      }}
                    >
                      Đổi số điện thoại
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="section-heading">
              <div>
                <p className="eyebrow">HỒ SƠ ĐÃ XÁC THỰC</p>
                <h2>Danh sách phiếu bảo hành</h2>
              </div>
              <button
                className="button outline"
                type="button"
                disabled={loading}
                onClick={() =>
                  void run(async () => {
                    try {
                      await signOut()
                    } finally {
                      setChallenge(undefined)
                      setCode('')
                    }
                  })
                }
              >
                Kết thúc phiên
              </button>
            </div>
            <label className="field search-inline">
              Tìm theo mã phiếu hoặc công trình
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            {error && (
              <div className="error-message" role="alert">
                <p>{error}</p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => retryList((current) => current + 1)}
                >
                  Thử tải lại hồ sơ
                </button>
              </div>
            )}
            {loading ? (
              <p role="status">Đang tải hồ sơ…</p>
            ) : filtered.length ? (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Mã phiếu</th>
                      <th>Tên công trình</th>
                      <th>Thời hạn</th>
                      <th>Trạng thái</th>
                      <th>Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.project}</td>
                        <td>
                          {dateLabel(record.start)} – {dateLabel(record.end)}
                        </td>
                        <td>
                          <span className={`status ${record.status}`}>
                            {statusLabels[record.status]}
                          </span>
                        </td>
                        <td>
                          <Link className="text-button" to={`/bao-hanh/phieu/${record.id}`}>
                            Xem phiếu →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="Chưa có phiếu phù hợp.">
                Kiểm tra từ khóa hoặc liên hệ hỗ trợ để được kiểm tra thông tin.
              </EmptyState>
            )}
          </>
        )}
      </section>
    </>
  )
}

export function WarrantyDetail() {
  const { id } = useParams()
  const { service, expiresAt, authenticate } = useWarranty()
  const [record, setRecord] = useState<WarrantyRecord>()
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [message, setMessage] = useState('')
  const [feedback, setFeedback] = useState('')
  const [sending, setSending] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (!expiresAt || !id) {
      setRecord(undefined)
      return
    }
    const abort = new AbortController()
    setError('')
    setRecord(undefined)
    service
      .detail(id, abort.signal)
      .then(setRecord)
      .catch((cause) => {
        if (!abort.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Không tải được phiếu.')
          if (cause instanceof ApiError && cause.status === 401) authenticate(0)
        }
      })
    return () => abort.abort()
  }, [id, expiresAt, service, retry, authenticate])
  if (!expiresAt)
    return (
      <section className="section container">
        <EmptyState title="Xác thực trước khi xem hồ sơ." to="/bao-hanh" action="Đi đến tra cứu">
          Phiên tra cứu chưa có hoặc đã hết hạn. Vui lòng xác thực lại.
        </EmptyState>
      </section>
    )
  return (
    <>
      <PageHeading
        title={record?.project || 'Chi tiết phiếu bảo hành'}
        eyebrow={id}
        parent={{ label: 'Bảo hành', to: '/bao-hanh' }}
      />
      <section className="section container">
        <DemoNotice />
        {error ? (
          <div className="notice-box" role="alert">
            <p>{error}</p>
            <button type="button" className="button outline" onClick={() => setRetry(retry + 1)}>
              Thử lại
            </button>
          </div>
        ) : !record ? (
          <p role="status">Đang tải phiếu bảo hành…</p>
        ) : (
          <div className="editorial-columns">
            <div>
              <span className={`status ${record.status}`}>{statusLabels[record.status]}</span>
              <h2>{record.id}</h2>
              <dl className="details-list">
                <div>
                  <dt>Công trình</dt>
                  <dd>{record.project}</dd>
                </div>
                <div>
                  <dt>Địa chỉ</dt>
                  <dd>{record.address}</dd>
                </div>
                <div>
                  <dt>Chi nhánh</dt>
                  <dd>{record.branch}</dd>
                </div>
                <div>
                  <dt>Thời hạn</dt>
                  <dd>
                    {dateLabel(record.start)} – {dateLabel(record.end)}
                  </dd>
                </div>
              </dl>
              <h3>Vật liệu trong hồ sơ</h3>
              <ul>
                {record.materials.map((material) => (
                  <li key={material}>{material}</li>
                ))}
              </ul>
              <button
                type="button"
                className="button outline"
                onClick={() => downloadFile(`${record.id}.json`, JSON.stringify(record, null, 2))}
              >
                <Icon name="download" width={18} />
                Tải thông tin phiếu
              </button>
            </div>
            <form
              className="panel"
              onSubmit={async (event) => {
                event.preventDefault()
                setFeedback('')
                if (message.trim().length < 10) {
                  setFeedback('Vui lòng mô tả ít nhất 10 ký tự.')
                  return
                }
                controller.current?.abort()
                const abort = new AbortController()
                controller.current = abort
                setSending(true)
                try {
                  const reference = await service.support(record.id, message.trim(), abort.signal)
                  setFeedback(site.apiUrl ? `Đã tiếp nhận yêu cầu: ${reference}` : reference)
                } catch (cause) {
                  if (!abort.signal.aborted)
                    setFeedback(cause instanceof Error ? cause.message : 'Không gửi được yêu cầu.')
                } finally {
                  if (!abort.signal.aborted) setSending(false)
                }
              }}
            >
              <p className="eyebrow">YÊU CẦU HỖ TRỢ</p>
              <h2>Chúng tôi có thể giúp gì?</h2>
              <label className="field">
                Mô tả vấn đề
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={6}
                />
              </label>
              {feedback && (
                <p role="status" className="notice-box">
                  {feedback}
                </p>
              )}
              <button className="button" type="submit" disabled={sending}>
                {sending
                  ? 'Đang xử lý…'
                  : site.apiUrl
                    ? 'Gửi yêu cầu hỗ trợ'
                    : 'Thử luồng hỗ trợ minh họa'}
              </button>
            </form>
          </div>
        )}
        <div className="button-group">
          <ActionLink to="/bao-hanh" variant="outline">
            Quay lại danh sách
          </ActionLink>
        </div>
      </section>
    </>
  )
}
