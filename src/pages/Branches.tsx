import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { regions } from '../content/catalog'
import { site } from '../content/site'
import { useBranches } from '../features/branches/useBranches'
import { normalizeSearch } from '../services/storage'
import {
  ActionLink,
  EmptyState,
  PageHeading,
  Picture,
  SectionTitle,
} from '../components/content/Shared'
import { Icon } from '../components/ui/Icon'
import { NotFound } from './ContentPages'

export function Branches() {
  const catalog = useBranches()
  const branches = catalog.data
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState('branches')
  const query = params.get('q') || ''
  const province = params.get('tinh') || ''
  const filtered = branches.filter(
    (branch) =>
      (!province || branch.province === province) &&
      normalizeSearch(`${branch.name} ${branch.province}`).includes(normalizeSearch(query)),
  )
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <>
      <PageHeading
        title="MINOLUX tại nơi bạn sống."
        eyebrow="Kết nối địa phương"
        description="Khám phá chi nhánh và những câu chuyện chất liệu trong bối cảnh khí hậu địa phương."
      />
      <section className="section container">
        <div className="chips tabs">
          <button
            type="button"
            aria-pressed={tab === 'branches'}
            onClick={() => setTab('branches')}
          >
            Tìm chi nhánh
          </button>
          <button
            type="button"
            aria-pressed={tab === 'warranty'}
            onClick={() => setTab('warranty')}
          >
            Tra cứu bảo hành
          </button>
        </div>
        {tab === 'warranty' ? (
          <div className="panel">
            <Icon name="shield" width={40} height={40} />
            <h2>Hồ sơ bảo hành điện tử</h2>
            <p>Xác thực số điện thoại để truy cập phiếu bảo hành và các yêu cầu hỗ trợ của bạn.</p>
            <ActionLink to="/bao-hanh">Bắt đầu tra cứu</ActionLink>
          </div>
        ) : (
          <>
            {!site.apiUrl && (
              <div className="notice-box">
                Dữ liệu chi nhánh đang ở chế độ minh họa theo bộ thiết kế. Địa chỉ, số điện thoại và
                tình trạng hoạt động cần được xác nhận trước khi công bố.
              </div>
            )}
            <div className="filter-toolbar">
              <label className="field">
                Tên chi nhánh hoặc địa phương
                <input
                  type="search"
                  value={query}
                  placeholder="Sầm Sơn, Thanh Hóa…"
                  onChange={(event) => update('q', event.target.value)}
                />
              </label>
              <label className="field">
                Tỉnh / Thành phố
                <select value={province} onChange={(event) => update('tinh', event.target.value)}>
                  <option value="">Tất cả địa phương</option>
                  {[...new Set(branches.map((branch) => branch.province))].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              {(province || query) && (
                <button className="text-button" type="button" onClick={() => setParams({})}>
                  Xóa bộ lọc
                </button>
              )}
            </div>
            <p className="muted" role="status">
              {filtered.length} chi nhánh phù hợp
            </p>
            {catalog.loading ? (
              <p role="status">Đang tải thông tin chi nhánh…</p>
            ) : catalog.error ? (
              <div className="notice-box" role="alert">
                <p>{catalog.error}</p>
                <button className="button outline" type="button" onClick={catalog.retry}>
                  Thử tải lại
                </button>
              </div>
            ) : filtered.length ? (
              <div className="branch-grid">
                {filtered.map((branch) => (
                  <article key={branch.slug} className="branch-card">
                    <Link to={`/chi-nhanh/${branch.slug}`}>
                      <Picture name={branch.image} alt="Công trình minh họa khu vực ven biển" />
                    </Link>
                    <div>
                      <p className="eyebrow">
                        {branch.province}
                        {branch.demonstration ? ' · HỒ SƠ MINH HỌA' : ''}
                      </p>
                      <h2>
                        <Link to={`/chi-nhanh/${branch.slug}`}>{branch.name}</Link>
                      </h2>
                      <p>{branch.description}</p>
                      <ActionLink to={`/chi-nhanh/${branch.slug}`} variant="outline">
                        Xem chi nhánh
                      </ActionLink>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="Chưa tìm thấy chi nhánh phù hợp.">
                Thử tên địa phương khác hoặc xóa bộ lọc.
              </EmptyState>
            )}
          </>
        )}
      </section>
    </>
  )
}

export function BranchDetail() {
  const { slug } = useParams()
  const catalog = useBranches(slug)
  if (catalog.loading)
    return (
      <>
        <PageHeading title="Thông tin chi nhánh" />
        <section className="section container">
          <p role="status">Đang tải thông tin chi nhánh…</p>
        </section>
      </>
    )
  if (catalog.error && catalog.status !== 404)
    return (
      <>
        <PageHeading title="Thông tin chi nhánh" />
        <section className="section container">
          <div className="notice-box" role="alert">
            <p>{catalog.error}</p>
            <button type="button" className="button outline" onClick={catalog.retry}>
              Thử tải lại
            </button>
          </div>
        </section>
      </>
    )
  const branch = catalog.data.find((item) => item.slug === slug)
  if (!branch) return <NotFound />
  const region = regions.find((item) => item.id === branch.area)!
  return (
    <>
      <PageHeading
        title={`Chi nhánh ${branch.name}`}
        eyebrow={branch.province}
        parent={{ label: 'Hệ thống chi nhánh', to: '/chi-nhanh' }}
        description={branch.description}
      />
      <div className="container">
        <Picture
          className="wide-hero"
          name={branch.image}
          alt="Kiến trúc duyên hải minh họa"
          priority
        />
      </div>
      <section className="section container">
        <div className="editorial-columns">
          <div>
            <p className="eyebrow">THẤU HIỂU ĐỊA PHƯƠNG</p>
            <h2>{region.title}</h2>
            <p>{region.climate}</p>
            <p>{region.approach}</p>
            <ActionLink to={`/vung-mien/${region.slug}`} variant="outline">
              Khám phá câu chuyện vùng miền
            </ActionLink>
          </div>
          <aside className="panel">
            <Icon name="pin" width={36} height={36} className="text-primary" />
            <h2>Kết nối chi nhánh</h2>
            {branch.demonstration && (
              <p className="notice-box">
                Hồ sơ minh họa. Địa chỉ cụ thể, hotline và giờ làm việc chưa được xác nhận.
              </p>
            )}
            {branch.address && <p>{branch.address}</p>}
            {branch.phone && (
              <p>
                <a className="text-button" href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}>
                  {branch.phone}
                </a>
              </p>
            )}
            {branch.hours && <p>Giờ làm việc: {branch.hours}</p>}
            <div className="button-group">
              <ActionLink to={`/lien-he?chu-de=${encodeURIComponent(`Chi nhánh ${branch.name}`)}`}>
                Yêu cầu thông tin chi nhánh
              </ActionLink>
              <a
                className="text-button"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address || `${branch.name} ${branch.province}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {branch.address ? 'Xem địa chỉ trên bản đồ ↗' : 'Xem khu vực trên bản đồ ↗'}
              </a>
            </div>
          </aside>
        </div>
      </section>
      <section className="section surface">
        <div className="container">
          <SectionTitle title="Công cụ cho công trình của bạn" />
          <div className="grid-three">
            <ActionLink to="/bang-mau" variant="outline">
              Khám phá bảng màu
            </ActionLink>
            <ActionLink to="/tinh-luong-son" variant="outline">
              Tính lượng sơn
            </ActionLink>
            <ActionLink to="/bao-hanh" variant="outline">
              Tra cứu bảo hành
            </ActionLink>
          </div>
        </div>
      </section>
    </>
  )
}
