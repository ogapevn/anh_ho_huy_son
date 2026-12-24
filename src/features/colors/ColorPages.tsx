import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { colors, colorGroups, findColor, findSpace, regions } from '../../content/catalog'
import type { PaintColor } from '../../content/types'
import { usePreferences } from '../../app/preferences-context'
import {
  ActionLink,
  ColorDisclaimer,
  EmptyState,
  PageHeading,
  PaletteStrip,
  Picture,
  SectionTitle,
} from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { NotFound } from '../../pages/ContentPages'
import { filterColors, MAX_COMPARE, parseCompareCodes } from './logic'
import styles from './Colors.module.css'

export function ColorCard({ color }: { color: PaintColor }) {
  const { favorites, toggleFavorite, compare, toggleComparison, ready } = usePreferences()
  const saved = favorites.includes(color.code)
  return (
    <article className={styles.card}>
      <div className={styles.swatch} style={{ backgroundColor: color.hex }}>
        <Link to={`/bang-mau/${color.code}`} aria-label={`Xem màu ${color.name}`} />
        <button
          className={styles.favorite}
          type="button"
          aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} ${color.name}`}
          aria-pressed={saved}
          disabled={!ready}
          onClick={() => toggleFavorite(color.code)}
        >
          <Icon name="heart" width={18} height={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className={styles.cardCaption}>
        <div>
          <h2>
            <Link to={`/bang-mau/${color.code}`}>{color.name}</Link>
          </h2>
          <span>{color.code}</span>
        </div>
        <label className={styles.compareCheck}>
          <input
            type="checkbox"
            checked={compare.includes(color.code)}
            onChange={() => toggleComparison(color.code)}
            aria-label={`So sánh ${color.name}`}
          />
          <span>So sánh</span>
        </label>
      </div>
    </article>
  )
}

export function CompareTray() {
  const { compare, toggleComparison, clearComparison } = usePreferences()
  if (!compare.length) return null
  return (
    <aside className={styles.compareTray} aria-label="Các màu đang so sánh">
      <span>
        So sánh sắc độ{' '}
        <strong>
          ({compare.length}/{MAX_COMPARE})
        </strong>
      </span>
      <div>
        {compare.map((code) => (
          <button
            type="button"
            key={code}
            onClick={() => toggleComparison(code)}
            aria-label={`Bỏ so sánh ${findColor(code)?.name}`}
          >
            <i style={{ backgroundColor: findColor(code)?.hex }} />
            {findColor(code)?.name}
            <span>×</span>
          </button>
        ))}
      </div>
      <button className="text-button" type="button" onClick={clearComparison}>
        Xóa chọn
      </button>
      <ActionLink to={`/bang-mau/so-sanh?codes=${compare.join(',')}`}>So sánh ngay</ActionLink>
    </aside>
  )
}

export function ColorList() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const group = params.get('nhom') || ''
  const collection = params.get('vung') || ''
  const result = filterColors(colors, query, group, collection)
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <>
      <PageHeading
        title="Khám phá sắc màu MINOLUX."
        eyebrow="Bảng màu"
        description="Từ sắc độ của thiên nhiên đến cảm giác thuộc về trong mỗi không gian."
      />
      <section className="section container">
        <div className={styles.filters}>
          <label className="field">
            Tìm theo tên hoặc mã màu
            <div className="input-with-icon">
              <Icon name="search" width={18} />
              <input
                type="search"
                value={query}
                placeholder="Ví dụ: Rêu Đá, MLX-402…"
                onChange={(event) => setFilter('q', event.target.value)}
                maxLength={100}
              />
            </div>
          </label>
          <div>
            <p className="field-label">Bộ sưu tập cảm hứng</p>
            <div className="chips">
              <button
                type="button"
                aria-pressed={!collection}
                onClick={() => setFilter('vung', '')}
              >
                Tất cả
              </button>
              {regions.map((region) => (
                <button
                  type="button"
                  key={region.id}
                  aria-pressed={collection === region.id}
                  onClick={() => setFilter('vung', region.id)}
                >
                  {region.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.groupFilter}>
          <span className="field-label">Nhóm màu</span>
          <div className="chips">
            <button type="button" aria-pressed={!group} onClick={() => setFilter('nhom', '')}>
              Tất cả
            </button>
            {colorGroups.map((item) => (
              <button
                type="button"
                key={item.value}
                aria-pressed={group === item.value}
                onClick={() => setFilter('nhom', item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.resultCount}>
          <span role="status">Hiển thị {result.length} sắc màu</span>
          {(query || group || collection) && (
            <button className="text-button" type="button" onClick={() => setParams({})}>
              Xóa bộ lọc
            </button>
          )}
          <Link to="/mau-da-luu">
            <Icon name="heart" width={16} />
            Màu đã lưu
          </Link>
        </div>
        {result.length ? (
          <div className={styles.grid}>
            {result.map((color) => (
              <ColorCard color={color} key={color.code} />
            ))}
          </div>
        ) : (
          <EmptyState title="Chưa có sắc màu phù hợp">
            Hãy thử tên khác hoặc xóa bớt bộ lọc.
          </EmptyState>
        )}
        <ColorDisclaimer />
        <CompareTray />
      </section>
      <section className="section surface">
        <div className="container">
          <SectionTitle
            title="Đặt sắc màu vào không gian của bạn"
            description="Quan sát màu cùng ánh sáng và những chất liệu thân thuộc."
            to="/phoi-mau"
            linkLabel="Thử phối màu"
          />
        </div>
      </section>
    </>
  )
}

export function ColorDetail() {
  const { code } = useParams()
  const color = findColor(code || '')
  const { favorites, toggleFavorite, toggleComparison, compare, notify, ready } = usePreferences()
  if (!color) return <NotFound />
  const saved = favorites.includes(color.code)
  return (
    <>
      <PageHeading
        title={color.name}
        eyebrow={color.code}
        parent={{ label: 'Bảng màu', to: '/bang-mau' }}
        description={`Sắc độ lấy cảm hứng từ ${regions.find((region) => region.id === color.collection)?.name.toLocaleLowerCase('vi')}.`}
      />
      <section className="section container">
        <div className={styles.detailGrid}>
          <div
            className={styles.detailSwatch}
            style={{ backgroundColor: color.hex }}
            aria-label={`Mẫu màu ${color.name}`}
          />
          <div>
            <p className="eyebrow">SẮC MÀU & KHÔNG GIAN</p>
            <h2>{color.name}</h2>
            <p>
              Một sắc độ từ câu chuyện nơi chốn. Kết hợp với ánh sáng tự nhiên, gỗ và đá để tìm cảm
              giác phù hợp với không gian sống.
            </p>
            <dl className="details-list">
              <div>
                <dt>Mã tham khảo</dt>
                <dd>{color.code}</dd>
              </div>
              <div>
                <dt>HEX màn hình</dt>
                <dd>{color.hex}</dd>
              </div>
              <div>
                <dt>Cảm hứng</dt>
                <dd>{regions.find((region) => region.id === color.collection)?.name}</dd>
              </div>
            </dl>
            <div className="button-group">
              <button
                className="button"
                type="button"
                aria-pressed={saved}
                disabled={!ready}
                onClick={() => toggleFavorite(color.code)}
              >
                <Icon name="heart" width={18} />
                {saved ? 'Đã lưu màu' : 'Lưu màu yêu thích'}
              </button>
              <button
                className="button outline"
                type="button"
                aria-pressed={compare.includes(color.code)}
                onClick={() => toggleComparison(color.code)}
              >
                {compare.includes(color.code) ? 'Bỏ so sánh' : 'Thêm so sánh'}
              </button>
              <button
                className="text-button"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(color.code)
                    notify('Đã sao chép mã màu.')
                  } catch {
                    notify(
                      'Không sao chép được. Bạn có thể chọn và sao chép mã hiển thị phía trên.',
                    )
                  }
                }}
              >
                Sao chép mã màu
              </button>
            </div>
            <ActionLink to={`/phoi-mau?mau=${color.code}`} variant="gold">
              Thử màu trong không gian
            </ActionLink>
          </div>
        </div>
        <ColorDisclaimer />
        <CompareTray />
      </section>
      <section className="section surface">
        <div className="container">
          <SectionTitle title="Sắc độ đồng hành" />
          <PaletteStrip
            codes={colors
              .filter((item) => item.collection === color.collection && item.code !== color.code)
              .map((item) => item.code)}
          />
        </div>
      </section>
    </>
  )
}

export function CompareColors() {
  const [params, setParams] = useSearchParams()
  const { compare, notify } = usePreferences()
  const codes = params.has('codes') ? parseCompareCodes(params.get('codes')) : compare
  const selected = codes.flatMap((code) => {
    const color = findColor(code)
    return color ? [color] : []
  })
  return (
    <>
      <PageHeading
        title="So sánh những sắc độ bạn yêu."
        eyebrow="So sánh màu"
        parent={{ label: 'Bảng màu', to: '/bang-mau' }}
        description="Quan sát các màu cạnh nhau để tìm một bảng phối hài hòa."
      />
      <section className="section container">
        {selected.length ? (
          <>
            <div
              className={styles.comparisonGrid}
              style={{
                gridTemplateColumns: `repeat(${Math.max(2, selected.length)}, minmax(0, 1fr))`,
              }}
            >
              {selected.map((color) => (
                <div key={color.code}>
                  <div className={styles.comparisonSwatch} style={{ backgroundColor: color.hex }} />
                  <button
                    type="button"
                    className={styles.removeComparison}
                    aria-label={`Bỏ ${color.name}`}
                    onClick={() =>
                      setParams({ codes: codes.filter((code) => code !== color.code).join(',') })
                    }
                  >
                    ×
                  </button>
                  <h2>
                    <Link to={`/bang-mau/${color.code}`}>{color.name}</Link>
                  </h2>
                  <p>{color.code}</p>
                  <small>{color.hex}</small>
                </div>
              ))}
            </div>
            <ColorDisclaimer />
            <div className="button-group">
              <ActionLink to="/bang-mau" variant="outline">
                Chọn thêm màu
              </ActionLink>
              <button
                type="button"
                className="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `${window.location.origin}/bang-mau/so-sanh?codes=${codes.join(',')}`,
                    )
                    notify('Đã sao chép liên kết so sánh.')
                  } catch {
                    notify('Không thể sao chép. Hãy sao chép địa chỉ trên thanh trình duyệt.')
                  }
                }}
              >
                Chia sẻ bảng so sánh
              </button>
            </div>
          </>
        ) : (
          <EmptyState title="Bạn chưa chọn màu để so sánh." to="/bang-mau">
            Chọn tối đa bốn màu từ bảng màu để đặt chúng cạnh nhau.
          </EmptyState>
        )}
      </section>
    </>
  )
}

export function SavedColors() {
  const { favorites, schemes, removeScheme, ready } = usePreferences()
  const [tab, setTab] = useState('colors')
  return (
    <>
      <PageHeading
        title="Giữ lại những cảm hứng của bạn."
        eyebrow="Bộ sưu tập đã lưu"
        description="Màu yêu thích và phương án phối màu được lưu trên thiết bị này."
      />
      <section className="section container">
        <div className="chips tabs">
          <button type="button" aria-pressed={tab === 'colors'} onClick={() => setTab('colors')}>
            Màu yêu thích ({favorites.length})
          </button>
          <button type="button" aria-pressed={tab === 'schemes'} onClick={() => setTab('schemes')}>
            Phương án phối màu ({schemes.length})
          </button>
        </div>
        {!ready ? (
          <p role="status">Đang đọc bộ sưu tập…</p>
        ) : tab === 'colors' ? (
          favorites.length ? (
            <div className={styles.grid}>
              {colors
                .filter((color) => favorites.includes(color.code))
                .map((color) => (
                  <ColorCard key={color.code} color={color} />
                ))}
            </div>
          ) : (
            <EmptyState title="Bộ sưu tập đang chờ sắc màu đầu tiên." to="/bang-mau">
              Chạm vào biểu tượng trái tim trên màu bạn yêu thích để lưu lại.
            </EmptyState>
          )
        ) : schemes.length ? (
          <div className="grid-two">
            {schemes.map((scheme) => (
              <article className="saved-scheme" key={scheme.id}>
                <Link to={`/phoi-mau/phuong-an/${scheme.id}`}>
                  <Picture
                    name={findSpace(scheme.spaceId)?.image || 'visualizer-villa'}
                    alt={scheme.name}
                  />
                </Link>
                <h2>
                  <Link to={`/phoi-mau/phuong-an/${scheme.id}`}>{scheme.name}</Link>
                </h2>
                <PaletteStrip codes={[...new Set(Object.values(scheme.colors))]} />
                <div className="button-group">
                  <ActionLink to={`/phoi-mau/phuong-an/${scheme.id}`}>Mở phương án</ActionLink>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => removeScheme(scheme.id)}
                  >
                    Bỏ lưu phương án
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Chưa có phương án đã lưu." to="/phoi-mau" action="Bắt đầu phối màu">
            Chọn một không gian, thử sắc độ và lưu phương án để tiếp tục sau.
          </EmptyState>
        )}
        <CompareTray />
      </section>
    </>
  )
}
