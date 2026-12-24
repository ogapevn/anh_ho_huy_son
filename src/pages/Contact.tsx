import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeading, Picture } from '../components/content/Shared'
import { site } from '../content/site'
import { sendInquiry } from '../services/api'
import { downloadFile } from '../services/storage'
import { validPhone } from '../features/warranty/service'

export default function Contact() {
  const [params] = useSearchParams()
  const [topic, setTopic] = useState(params.get('chu-de') || 'Tư vấn màu sắc & chất liệu')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  return (
    <>
      <PageHeading
        title="Cùng viết tiếp câu chuyện của bạn."
        eyebrow="Kết nối MINOLUX"
        description="Chia sẻ không gian, nhu cầu và những ý tưởng bạn đang ấp ủ."
      />
      <section className="section container">
        <div className="contact-layout">
          <aside>
            <Picture name="moodboard" alt="Những mẫu màu và vật liệu chuẩn bị cho công trình" />
            <h2>
              Một nơi chốn.
              <br />
              Nhiều điều để khám phá.
            </h2>
            <p>Hãy bắt đầu từ câu hỏi của bạn về sắc màu, chất liệu hoặc không gian sống.</p>
            {site.contactEmail && (
              <a className="contact-link" href={`mailto:${site.contactEmail}`}>
                {site.contactEmail}
              </a>
            )}
            {site.contactPhone && (
              <a className="contact-link" href={`tel:${site.contactPhone.replace(/[^+\d]/g, '')}`}>
                {site.contactPhone}
              </a>
            )}
            {site.contactAddress && <p>{site.contactAddress}</p>}
            <p className="fine-print">
              {site.apiUrl
                ? 'Biểu mẫu được kết nối tới dịch vụ tiếp nhận của website.'
                : 'Chưa kết nối dịch vụ tiếp nhận. Bạn có thể soạn và tải yêu cầu về máy; thông tin chưa được gửi đi.'}
            </p>
          </aside>
          <form
            className="panel contact-form"
            onSubmit={async (event) => {
              event.preventDefault()
              setStatus('')
              setError('')
              const data = new FormData(event.currentTarget)
              const text = (key: string) => String(data.get(key) || '').trim()
              if (text('website')) return
              const input = {
                name: text('name'),
                phone: text('phone').replace(/\s/g, ''),
                email: text('email'),
                topic: topic.trim(),
                message: text('message'),
                consent: data.get('consent') === 'on',
              }
              if (
                input.name.length < 2 ||
                !validPhone(input.phone) ||
                input.message.length < 10 ||
                !input.consent ||
                !input.topic
              ) {
                setError(
                  'Điền họ tên, số điện thoại hợp lệ, nội dung ít nhất 10 ký tự và xác nhận đồng ý.',
                )
                return
              }
              if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
                setError('Email chưa đúng định dạng.')
                return
              }
              if (!site.apiUrl) {
                downloadFile(
                  'minolux-yeu-cau-tu-van.json',
                  JSON.stringify({ ...input, status: 'Bản nháp — chưa gửi' }, null, 2),
                )
                setStatus('Đã tải bản nháp về thiết bị. Yêu cầu chưa được gửi tới MINOLUX.')
                return
              }
              controller.current?.abort()
              const abort = new AbortController()
              controller.current = abort
              setLoading(true)
              try {
                const reference = await sendInquiry(input, abort.signal)
                if (!abort.signal.aborted)
                  setStatus(`Đã tiếp nhận yêu cầu. Mã tham chiếu: ${reference}.`)
              } catch (cause) {
                if (!abort.signal.aborted)
                  setError(
                    cause instanceof Error
                      ? cause.message
                      : 'Không gửi được yêu cầu. Vui lòng thử lại.',
                  )
              } finally {
                if (!abort.signal.aborted) setLoading(false)
              }
            }}
          >
            <h2>Thông tin yêu cầu tư vấn</h2>
            <div className="form-grid">
              <label className="field">
                Họ và tên *
                <input name="name" autoComplete="name" required minLength={2} maxLength={100} />
              </label>
              <label className="field">
                Số điện thoại *
                <input name="phone" type="tel" autoComplete="tel" required maxLength={20} />
              </label>
              <label className="field">
                Email
                <input name="email" type="email" autoComplete="email" maxLength={150} />
              </label>
              <label className="field">
                Chủ đề *
                <input
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  required
                  maxLength={150}
                />
              </label>
            </div>
            <label className="field">
              Nội dung cần tư vấn *
              <textarea
                name="message"
                rows={6}
                required
                minLength={10}
                maxLength={3000}
                placeholder="Không gian, địa phương, nhu cầu vật liệu hoặc sắc màu…"
              />
            </label>
            <div className="honeypot" aria-hidden="true">
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label className="checkbox-field">
              <input name="consent" type="checkbox" required />
              <span>
                Tôi đồng ý xử lý thông tin trong yêu cầu này theo{' '}
                <Link to="/chinh-sach-bao-mat">chính sách bảo mật</Link>.
              </span>
            </label>
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
            {status && (
              <p className="notice-box" role="status">
                {status}
              </p>
            )}
            <button className="button" type="submit" disabled={loading}>
              {loading ? 'Đang gửi…' : site.apiUrl ? 'Gửi yêu cầu tư vấn' : 'Tải bản nháp yêu cầu'}
            </button>
          </form>
        </div>
      </section>
    </>
  )
}
