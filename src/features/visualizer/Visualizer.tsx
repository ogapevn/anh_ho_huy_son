import { useReducer, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { colors, findColor, findSpace, imageUrl, spaces } from '../../content/catalog'
import type { SavedScheme, SpaceTemplate } from '../../content/types'
import { usePreferences } from '../../app/preferences-context'
import {
  ActionLink,
  ColorDisclaimer,
  EmptyState,
  PageHeading,
  Picture,
} from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { NotFound } from '../../pages/ContentPages'
import { downloadFile } from '../../services/storage'
import { initialHistory, paintReducer } from './history'
import styles from './Visualizer.module.css'
import { SelectPalette } from './SelectPalette'

export function SpaceLibrary() {
  const [params, setParams] = useSearchParams()
  const category = params.get('loai') || ''
  const color = findColor(params.get('mau') || '')
  const filtered = spaces.filter((space) => !category || space.category === category)
  const updateCategory = (value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set('loai', value)
    else next.delete('loai')
    setParams(next, { replace: true })
  }
  return (
    <>
      <PageHeading
        title="Hình dung sắc màu trong không gian của bạn."
        eyebrow="Mẫu nhà phối màu"
        description="Chọn một không gian, khám phá sắc độ và thử màu trên từng vùng kiến trúc."
      />
      <section className="section container">
        <div className="section-heading">
          <div className="chips">
            <button type="button" aria-pressed={!category} onClick={() => updateCategory('')}>
              Tất cả không gian
            </button>
            <button
              type="button"
              aria-pressed={category === 'exterior'}
              onClick={() => updateCategory('exterior')}
            >
              Ngoại thất
            </button>
            <button
              type="button"
              aria-pressed={category === 'interior'}
              onClick={() => updateCategory('interior')}
            >
              Nội thất
            </button>
          </div>
          <Link to="/mau-da-luu" className="text-button">
            Phương án đã lưu →
          </Link>
        </div>
        {color && (
          <p className="notice-box">
            Bạn đang thử màu{' '}
            <strong>
              {color.name} — {color.code}
            </strong>
            . Chọn không gian để bắt đầu.
          </p>
        )}
        {filtered.length ? (
          <div className="grid-two">
            {filtered.map((space) => (
              <article className="space-card" key={space.id}>
                <Link
                  to={`/phoi-mau/khong-gian/${space.id}?buoc=chon-mau${color ? `&mau=${color.code}` : ''}`}
                  className="image-link"
                >
                  <Picture name={space.image} alt={space.name} />
                </Link>
                <p className="eyebrow">
                  {space.category === 'exterior' ? 'NGOẠI THẤT' : 'NỘI THẤT'} · {space.zones.length}{' '}
                  VÙNG SƠN
                </p>
                <h2>{space.name}</h2>
                <ActionLink
                  to={`/phoi-mau/khong-gian/${space.id}?buoc=chon-mau${color ? `&mau=${color.code}` : ''}`}
                  variant="outline"
                >
                  Chọn không gian này
                </ActionLink>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Chưa có không gian thuộc nhóm này.">Hãy chọn lại bộ lọc.</EmptyState>
        )}
        <ColorDisclaimer />
      </section>
    </>
  )
}

export function VisualizerRoute() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const space = findSpace(id || '')
  if (!space) return <NotFound />
  if (params.get('buoc') === 'chon-mau') return <SelectPalette key={space.id} space={space} />
  const paletteCodes = [
    ...new Set(
      (params.get('bang-mau') || '').split(',').filter((code) => Boolean(findColor(code))),
    ),
  ].slice(0, 6)
  return (
    <Editor
      key={`${space.id}-${paletteCodes.join(',')}`}
      space={space}
      initialCode={params.get('mau') || undefined}
      paletteCodes={paletteCodes}
    />
  )
}

export function SavedSchemeRoute() {
  const { id } = useParams()
  const { schemes, ready } = usePreferences()
  if (!ready)
    return (
      <section className="section container">
        <p role="status">Đang mở phương án trên thiết bị…</p>
      </section>
    )
  const scheme = schemes.find((item) => item.id === id)
  const space = scheme && findSpace(scheme.spaceId)
  if (!scheme || !space)
    return (
      <section className="section container">
        <EmptyState
          title="Không tìm thấy phương án trên thiết bị này."
          to="/phoi-mau"
          action="Tạo phương án mới"
        >
          Phương án được lưu cục bộ. Hãy mở bằng trình duyệt đã lưu hoặc tạo phương án mới.
        </EmptyState>
      </section>
    )
  return <Editor key={scheme.id} space={space} saved={scheme} />
}

function Editor({
  space,
  saved,
  initialCode,
  paletteCodes = [],
}: {
  space: SpaceTemplate
  saved?: SavedScheme
  initialCode?: string
  paletteCodes?: string[]
}) {
  const defaults = Object.fromEntries(space.zones.map((zone) => [zone.id, zone.initialColor]))
  const startColors = saved?.colors || {
    ...Object.fromEntries(
      space.zones.map((zone, index) => [
        zone.id,
        paletteCodes[index % paletteCodes.length] || zone.initialColor,
      ]),
    ),
    ...(initialCode && findColor(initialCode) ? { [space.zones[0].id]: initialCode } : {}),
  }
  const [history, dispatch] = useReducer(paintReducer, startColors, initialHistory)
  const [zone, setZone] = useState(space.zones[0].id)
  const [compare, setCompare] = useState(false)
  const [reveal, setReveal] = useState(50)
  const [zoom, setZoom] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState(saved?.name || space.name)
  const [exporting, setExporting] = useState(false)
  const [showAll, setShowAll] = useState(!paletteCodes.length)
  const { saveScheme, favorites, notify, ready } = usePreferences()
  const navigate = useNavigate()
  const imageRef = useRef<HTMLImageElement>(null)
  const palette = colors
    .filter((color) => showAll || paletteCodes.includes(color.code))
    .sort((a, b) => Number(favorites.includes(b.code)) - Number(favorites.includes(a.code)))
  const selectedZone = space.zones.find((item) => item.id === zone)!
  const stage = (large = false) => (
    <div className={styles.stage} style={{ aspectRatio: `${space.width}/${space.height}` }}>
      <img
        ref={large ? undefined : imageRef}
        src={imageUrl(space.image)}
        alt={space.name}
        width={space.width}
        height={space.height}
      />
      <svg
        className={styles.overlay}
        viewBox={`0 0 ${space.width} ${space.height}`}
        role="group"
        aria-label="Các vùng sơn trên phối cảnh"
        style={compare ? { clipPath: `inset(0 ${100 - reveal}% 0 0)` } : undefined}
      >
        {space.zones.map((item) => (
          <g key={item.id}>
            <path
              d={item.path}
              fill={findColor(history.present[item.id])?.hex}
              fillRule="evenodd"
              style={{ mixBlendMode: 'multiply', opacity: 0.74 }}
              role="button"
              tabIndex={0}
              aria-label={`Chọn vùng ${item.name}`}
              aria-pressed={zone === item.id}
              onClick={() => setZone(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setZone(item.id)
                }
              }}
            />
            <path
              d={item.path}
              className={styles.zoneOutline}
              fill="none"
              stroke={zone === item.id ? '#d21921' : 'transparent'}
              strokeWidth="1.5"
              strokeDasharray="4 3"
              pointerEvents="none"
            />
          </g>
        ))}
      </svg>
      {compare && (
        <>
          <span className={styles.beforeLabel}>SAU</span>
          <span className={styles.afterLabel}>TRƯỚC</span>
          <span className={styles.splitLine} style={{ left: `${reveal}%` }}>
            <span>↔</span>
          </span>
        </>
      )}
    </div>
  )
  const exportImage = async () => {
    setExporting(true)
    try {
      const image = imageRef.current
      if (!image || !image.complete || !image.naturalWidth)
        throw new Error('Ảnh chưa tải xong. Vui lòng thử lại.')
      const canvas = document.createElement('canvas')
      canvas.width = space.width
      canvas.height = space.height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Trình duyệt không hỗ trợ xuất ảnh.')
      context.drawImage(image, 0, 0, space.width, space.height)
      context.globalCompositeOperation = 'multiply'
      context.globalAlpha = 0.74
      for (const item of space.zones) {
        context.fillStyle = findColor(history.present[item.id])?.hex || '#ffffff'
        context.fill(new Path2D(item.path), 'evenodd')
      }
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error('Không xuất được ảnh.'))),
          'image/png',
        ),
      )
      downloadFile(`minolux-${space.id}.png`, blob)
      notify('Đã xuất ảnh phối màu. Màu chỉ mang tính minh họa.')
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : 'Không xuất được ảnh. Vui lòng thử lại.')
    } finally {
      setExporting(false)
    }
  }
  return (
    <>
      <PageHeading
        title={saved ? saved.name : 'Áp dụng màu theo vùng.'}
        eyebrow="Thử phối màu"
        parent={{ label: 'Mẫu nhà phối màu', to: '/phoi-mau' }}
        description="Chọn vùng kiến trúc và thử sắc độ. Kết cấu, ánh sáng của ảnh được giữ lại để tham khảo."
      />
      <section className="section container">
        <ol className={styles.steps}>
          <li>
            <Link to="/phoi-mau">1 · Chọn không gian</Link>
          </li>
          <li>
            <Link
              to={`/phoi-mau/khong-gian/${space.id}?buoc=chon-mau&bang-mau=${Object.values(history.present).join(',')}`}
            >
              2 · Chọn sắc độ
            </Link>
          </li>
          <li aria-current="step">3 · Thử phối màu</li>
        </ol>
        <div className={styles.editor}>
          <div>
            <p className="eyebrow">
              {space.name} / VÙNG CHỌN: {selectedZone.name}
            </p>
            <div className={styles.toolbar}>
              <button
                type="button"
                disabled={!history.past.length}
                onClick={() => dispatch({ type: 'undo' })}
              >
                ↶ Hoàn tác
              </button>
              <button
                type="button"
                disabled={!history.future.length}
                onClick={() => dispatch({ type: 'redo' })}
              >
                ↷ Làm lại
              </button>
              <button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)}>
                ◧ Xem trước / sau
              </button>
              <button type="button" onClick={() => setZoom(true)}>
                ⤢ Phóng to
              </button>
              <button type="button" onClick={() => dispatch({ type: 'reset', colors: defaults })}>
                Đặt lại
              </button>
            </div>
            {stage()}
            {compare && (
              <label className={styles.rangeLabel}>
                Kéo để so sánh trước / sau
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={reveal}
                  onChange={(event) => setReveal(Number(event.target.value))}
                />
              </label>
            )}
            <ColorDisclaimer />
            <div className={styles.assignments}>
              <h3>Bảng màu đang áp dụng</h3>
              {space.zones.map((item) => (
                <div key={item.id}>
                  <span>{item.name}</span>
                  <strong>
                    <i style={{ backgroundColor: findColor(history.present[item.id])?.hex }} />
                    {findColor(history.present[item.id])?.name}
                    <small>{history.present[item.id]}</small>
                  </strong>
                </div>
              ))}
            </div>
            <div className="button-group">
              <button
                type="button"
                className="button outline"
                onClick={() => void exportImage()}
                disabled={exporting}
              >
                <Icon name="download" width={18} />
                {exporting ? 'Đang xuất ảnh…' : 'Xuất ảnh phối màu'}
              </button>
              {saved && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() =>
                    downloadFile(
                      `${saved.id}.json`,
                      JSON.stringify({ ...saved, colors: history.present }, null, 2),
                    )
                  }
                >
                  Tải thông tin phương án
                </button>
              )}
            </div>
          </div>
          <aside className={styles.panel}>
            <h2>Chọn vùng sơn</h2>
            <div className={styles.zones}>
              {space.zones.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={zone === item.id}
                  onClick={() => setZone(item.id)}
                >
                  <i style={{ backgroundColor: findColor(history.present[item.id])?.hex }} />
                  <span>
                    {item.name}
                    <small>{findColor(history.present[item.id])?.name}</small>
                  </span>
                  {zone === item.id && <Icon name="check" width={18} />}
                </button>
              ))}
            </div>
            <h3>Dải màu cho không gian</h3>
            {paletteCodes.length > 0 && (
              <button className="text-button" type="button" onClick={() => setShowAll(!showAll)}>
                {showAll ? 'Xem dải màu đã chọn' : 'Xem toàn bộ thư viện'}
              </button>
            )}
            <p className="fine-print">
              Chọn sắc độ để áp dụng cho{' '}
              <strong>{selectedZone.name.toLocaleLowerCase('vi')}</strong>. Màu yêu thích được xếp
              trước.
            </p>
            <div className={styles.palette}>
              {palette.map((color) => (
                <button
                  type="button"
                  key={color.code}
                  aria-label={`Áp dụng ${color.name}`}
                  aria-pressed={history.present[zone] === color.code}
                  onClick={() => dispatch({ type: 'paint', zone, color: color.code })}
                >
                  <span style={{ backgroundColor: color.hex }}>
                    {history.present[zone] === color.code && <Icon name="check" width={18} />}
                  </span>
                  <strong>{color.name}</strong>
                  <small>{color.code}</small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button"
              disabled={!ready}
              onClick={() => setSaving(true)}
            >
              Lưu phương án
            </button>
            <ActionLink to="/phoi-mau" variant="outline">
              Đổi phối cảnh
            </ActionLink>
          </aside>
        </div>
      </section>
      {zoom && (
        <Modal title={space.name} onClose={() => setZoom(false)}>
          {stage(true)}
          <ColorDisclaimer />
        </Modal>
      )}
      {saving && (
        <Modal title="Lưu phương án phối màu" onClose={() => setSaving(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = name.trim()
              if (!trimmed) return
              const scheme: SavedScheme = {
                id: saved?.id || `scheme-${crypto.randomUUID()}`,
                name: trimmed,
                spaceId: space.id,
                colors: { ...history.present },
                createdAt: saved?.createdAt || new Date().toISOString(),
              }
              saveScheme(scheme)
              setSaving(false)
              navigate(`/phoi-mau/phuong-an/${scheme.id}`)
            }}
          >
            <label className="field">
              Tên phương án
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
              />
            </label>
            <p className="fine-print">
              Lưu trên trình duyệt này. Bạn có thể tải ảnh hoặc thông tin phương án để giữ một bản
              riêng.
            </p>
            <button type="submit" className="button">
              Lưu vào bộ sưu tập
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
