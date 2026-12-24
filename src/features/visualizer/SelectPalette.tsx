import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { colors, findColor } from '../../content/catalog'
import type { SpaceTemplate } from '../../content/types'
import { usePreferences } from '../../app/preferences-context'
import { ColorDisclaimer, PageHeading, Picture } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { normalizeSearch } from '../../services/storage'
import styles from './Visualizer.module.css'

export function SelectPalette({ space }: { space: SpaceTemplate }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { favorites } = usePreferences()
  const [selected, setSelected] = useState(() => {
    const initial = params.get('bang-mau')?.split(',') || [
      params.get('mau') || '',
      ...space.zones.map((zone) => zone.initialColor),
    ]
    return [...new Set(initial.filter((code) => Boolean(findColor(code))))].slice(0, 6)
  })
  const [query, setQuery] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const [error, setError] = useState('')
  const visible = colors.filter(
    (color) =>
      (!onlySaved || favorites.includes(color.code)) &&
      normalizeSearch(`${color.name} ${color.code}`).includes(normalizeSearch(query)),
  )
  return (
    <>
      <PageHeading
        title="Chọn dải màu cho cảm hứng của bạn."
        eyebrow="Phối màu — Bước 2"
        parent={{ label: 'Mẫu nhà phối màu', to: '/phoi-mau' }}
        description="Kết hợp tối đa sáu sắc độ. Bạn sẽ áp dụng từng màu lên các vùng kiến trúc ở bước tiếp theo."
      />
      <section className="section container">
        <ol className={styles.steps}>
          <li>
            <Link to="/phoi-mau">1 · Chọn không gian</Link>
          </li>
          <li aria-current="step">2 · Chọn sắc độ</li>
          <li>3 · Thử phối màu</li>
        </ol>
        <div className="editorial-columns">
          <aside>
            <Picture name={space.image} alt={space.name} priority />
            <h2>{space.name}</h2>
            <p className="fine-print">
              Phối cảnh minh họa với {space.zones.length} vùng sơn. Màu sắc sẽ được áp dụng ở bước
              tiếp theo.
            </p>
            <div className="palette-strip">
              {selected.map((code) => {
                const color = findColor(code)!
                return (
                  <button
                    className={styles.selectedColor}
                    type="button"
                    key={code}
                    onClick={() =>
                      setSelected((current) => current.filter((item) => item !== code))
                    }
                    aria-label={`Bỏ chọn ${color.name}`}
                  >
                    <span style={{ backgroundColor: color.hex }} />
                    <small>{color.code} ×</small>
                  </button>
                )
              })}
            </div>
            <p className="fine-print" role="status">
              Đã chọn {selected.length}/6 sắc độ
            </p>
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
            <button
              className="button"
              type="button"
              disabled={!selected.length}
              onClick={() =>
                navigate(
                  `/phoi-mau/khong-gian/${space.id}?bang-mau=${selected.join(',')}&mau=${selected[0]}`,
                )
              }
            >
              Tiếp tục thử phối màu
              <Icon name="arrow" width={18} />
            </button>
          </aside>
          <div>
            <label className="field">
              Tìm trong thư viện màu
              <input
                type="search"
                placeholder="Tên hoặc mã màu…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div className="chips tabs">
              <button type="button" aria-pressed={!onlySaved} onClick={() => setOnlySaved(false)}>
                Tất cả sắc độ
              </button>
              <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(true)}>
                Màu yêu thích ({favorites.length})
              </button>
            </div>
            <div className={styles.selectionGrid}>
              {visible.map((color) => (
                <button
                  type="button"
                  key={color.code}
                  aria-pressed={selected.includes(color.code)}
                  aria-label={`Chọn ${color.name}`}
                  onClick={() => {
                    setError('')
                    if (selected.includes(color.code))
                      setSelected((current) => current.filter((code) => code !== color.code))
                    else if (selected.length < 6) setSelected((current) => [...current, color.code])
                    else setError('Chọn tối đa 6 sắc độ. Hãy bỏ một màu trước khi thêm.')
                  }}
                >
                  <span style={{ backgroundColor: color.hex }}>
                    {selected.includes(color.code) && <Icon name="check" width={20} />}
                  </span>
                  <strong>{color.name}</strong>
                  <small>{color.code}</small>
                </button>
              ))}
            </div>
            {!visible.length && (
              <p className="notice-box">
                Chưa có màu phù hợp. Thử từ khóa khác hoặc xem tất cả sắc độ.
              </p>
            )}
          </div>
        </div>
        <ColorDisclaimer />
      </section>
    </>
  )
}
