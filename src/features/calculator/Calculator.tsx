import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { usePreferences } from '../../app/preferences-context'
import { ActionLink, PageHeading, Picture } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { downloadFile, isRecord, readStored, writeStored } from '../../services/storage'
import { calculatePaint, defaultInput } from './logic'
import type { CalculatorInput, Estimate } from './logic'

const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })
function isCalculatorInput(value: unknown): value is CalculatorInput {
  if (!isRecord(value) || !['direct', 'floor'].includes(String(value.mode))) return false
  return Object.entries(defaultInput).every(([key, item]) => typeof value[key] === typeof item)
}

export default function Calculator() {
  const [input, setInput] = useState<CalculatorInput>(defaultInput)
  const [result, setResult] = useState<Estimate>()
  const [error, setError] = useState('')
  const resultRef = useRef<HTMLDivElement>(null)
  const { notify } = usePreferences()
  const update = <K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }))
    setResult(undefined)
    setError('')
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    try {
      setResult(calculatePaint(input))
      setError('')
      requestAnimationFrame(() => resultRef.current?.focus())
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Không tính được kết quả. Hãy kiểm tra lại dữ liệu.',
      )
    }
  }
  const numberField = (key: keyof CalculatorInput, label: string, help?: string, step = 'any') => (
    <label className="field" key={key}>
      {label}
      <input
        type="number"
        value={
          typeof input[key] === 'number' && Number.isFinite(input[key]) ? String(input[key]) : ''
        }
        min={key === 'openings' || key === 'wastePercent' ? 0 : 0.01}
        step={step}
        inputMode="decimal"
        onChange={(event) =>
          update(key, event.target.value === '' ? Number.NaN : Number(event.target.value))
        }
        aria-describedby={help ? `help-${key}` : undefined}
      />
      {help && <small id={`help-${key}`}>{help}</small>}
    </label>
  )
  return (
    <>
      <PageHeading
        title="Tính lượng sơn cho không gian của bạn."
        eyebrow="Tính lượng sơn"
        description="Ước tính lượng vật tư từ diện tích, số lớp và định mức bạn nhập. Chủ động chuẩn bị cho bước tiếp theo."
      />
      <section className="section container">
        <div className="calculator-layout">
          <form onSubmit={submit} noValidate>
            <p className="eyebrow">01 / THÔNG TIN CÔNG TRÌNH</p>
            <div className="chips tabs">
              <button
                type="button"
                aria-pressed={input.mode === 'direct'}
                onClick={() => update('mode', 'direct')}
              >
                Nhập diện tích tường
              </button>
              <button
                type="button"
                aria-pressed={input.mode === 'floor'}
                onClick={() => update('mode', 'floor')}
              >
                Ước tính từ diện tích sàn
              </button>
            </div>
            <div className="form-grid">
              {numberField(
                'area',
                input.mode === 'direct'
                  ? 'Diện tích tường trước khi trừ cửa (m²)'
                  : 'Diện tích sàn mỗi tầng (m²)',
              )}
              {numberField('openings', 'Tổng diện tích cửa cần trừ (m²)')}
              {input.mode === 'floor' && (
                <>
                  {numberField('floors', 'Số tầng', undefined, '1')}
                  {numberField(
                    'wallFactor',
                    'Hệ số diện tích tường / sàn',
                    'Hệ số 3,5 chỉ là ví dụ; điều chỉnh theo bản vẽ công trình.',
                  )}
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={input.ceiling}
                      onChange={(event) => update('ceiling', event.target.checked)}
                    />
                    Tính thêm trần theo diện tích sàn
                  </label>
                </>
              )}
            </div>
            <p className="eyebrow form-section-title">02 / ĐỊNH MỨC DO BẠN LỰA CHỌN</p>
            <p className="fine-print">
              Các giá trị điền sẵn dùng minh họa cách tính, chưa phải định mức sản phẩm MINOLUX. Hãy
              nhập định mức từ hồ sơ kỹ thuật của sản phẩm sử dụng.
            </p>
            <div className="form-grid">
              {numberField('coverage', 'Độ phủ sơn phủ (m²/lít/lớp)')}
              {numberField('coats', 'Số lớp sơn phủ', undefined, '1')}
              {numberField('primerCoverage', 'Độ phủ sơn lót (m²/lít/lớp)', 'Tính 1 lớp lót.')}
              {numberField('wastePercent', 'Hao hụt dự trù (%)')}
              {numberField('packageLiters', 'Dung tích thùng sơn (lít)')}
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={input.putty}
                  onChange={(event) => update('putty', event.target.checked)}
                />
                Tính thêm bột bả
              </label>
              {input.putty && (
                <>
                  {numberField(
                    'puttyRate',
                    'Bột bả cho cả hệ lớp (kg/m²)',
                    'Định mức cả hệ, không nhân thêm số lớp sơn phủ.',
                  )}
                  {numberField('bagKg', 'Khối lượng mỗi bao bột bả (kg)')}
                </>
              )}
            </div>
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
            <div className="button-group">
              <button className="button" type="submit">
                <Icon name="calculator" width={18} />
                Tính lượng sơn
              </button>
              <button
                className="button outline"
                type="button"
                onClick={() => {
                  setInput(defaultInput)
                  setResult(undefined)
                  setError('')
                }}
              >
                Đặt lại
              </button>
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  try {
                    const stored = readStored(
                      window.localStorage,
                      'minolux.calculator',
                      defaultInput,
                      isCalculatorInput,
                    )
                    if (stored.warning) {
                      notify(stored.warning)
                      return
                    }
                    if (!window.localStorage.getItem('minolux.calculator')) {
                      notify('Chưa có kết quả được lưu trên thiết bị.')
                      return
                    }
                    const estimate = calculatePaint(stored.value)
                    setInput(stored.value)
                    setResult(estimate)
                    setError('')
                    notify('Đã khôi phục lần tính đã lưu.')
                  } catch {
                    notify('Không khôi phục được kết quả đã lưu.')
                  }
                }}
              >
                Mở lần tính đã lưu
              </button>
            </div>
          </form>
          <aside>
            <div
              className="estimate-panel"
              ref={resultRef}
              tabIndex={-1}
              aria-label="Kết quả tính lượng sơn"
            >
              <p className="eyebrow">03 / KẾT QUẢ DỰ KIẾN</p>
              <h2>Lượng vật tư ước tính</h2>
              {result ? (
                <>
                  <div className="estimate-summary">
                    <span>
                      Diện tích tường<strong>{numberFormat.format(result.wallArea)} m²</strong>
                    </span>
                    <span>
                      Diện tích trần<strong>{numberFormat.format(result.ceilingArea)} m²</strong>
                    </span>
                  </div>
                  <div className="estimate-rows">
                    {result.materials.map((material) => (
                      <div key={material.label}>
                        <div>
                          <strong>{material.label}</strong>
                          <small>
                            {material.packages} {material.packageName} ×{' '}
                            {numberFormat.format(material.packageSize)} {material.unit}
                          </small>
                        </div>
                        <span>
                          {numberFormat.format(material.quantity)} <small>{material.unit}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="fine-print">
                    Đã gồm {input.wastePercent}% hao hụt. Số bao/thùng làm tròn lên riêng từng loại
                    vật tư.
                  </p>
                  <div className="button-group">
                    <button
                      className="button"
                      type="button"
                      onClick={() => {
                        try {
                          const warning = writeStored(
                            window.localStorage,
                            'minolux.calculator',
                            input,
                          )
                          notify(warning || 'Đã lưu kết quả trên thiết bị này.')
                        } catch {
                          notify('Trình duyệt không cho phép lưu kết quả.')
                        }
                      }}
                    >
                      Lưu kết quả
                    </button>
                    <button
                      className="button outline"
                      type="button"
                      onClick={() =>
                        downloadFile(
                          'minolux-du-toan-son.json',
                          JSON.stringify(
                            {
                              input,
                              result,
                              note: 'Ước tính theo định mức người dùng nhập; không phải báo giá.',
                            },
                            null,
                            2,
                          ),
                        )
                      }
                    >
                      <Icon name="download" width={16} />
                      Tải kết quả
                    </button>
                    <button className="text-button" type="button" onClick={() => window.print()}>
                      In / lưu PDF
                    </button>
                  </div>
                </>
              ) : (
                <div className="estimate-empty">
                  <Icon name="calculator" width={42} height={42} />
                  <p>Nhập thông tin công trình và định mức để bắt đầu.</p>
                </div>
              )}
              <div className="notice-box">
                Kết quả mang tính tham khảo, không phải báo giá hoặc cam kết định mức. Điều kiện
                nền, phương pháp thi công và quy cách đóng gói thực tế có thể làm thay đổi lượng vật
                tư.
              </div>
            </div>
            <div className="calculator-related">
              <Picture name="moodboard" alt="Bảng vật liệu và sắc màu cho kiến trúc" />
              <h3>Còn một bước để hình dung.</h3>
              <ActionLink to="/phoi-mau" variant="outline">
                Thử phối màu
              </ActionLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
