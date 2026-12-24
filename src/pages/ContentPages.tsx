import { Link, useParams, useSearchParams } from 'react-router-dom'
import { colors, products, regions, stories } from '../content/catalog'
import { site } from '../content/site'
import { normalizeSearch } from '../services/storage'
import {
  ActionLink,
  EmptyState,
  PageHeading,
  PaletteStrip,
  Picture,
  SectionTitle,
  StoryCard,
} from '../components/content/Shared'
import { Icon } from '../components/ui/Icon'

export function RegionIndex() {
  return (
    <>
      <PageHeading
        title="Mỗi vùng đất, một câu chuyện."
        eyebrow="Câu chuyện vùng miền"
        description="Tìm cảm hứng từ khí hậu, cảnh quan và nhịp sống của những nơi chốn thân thuộc."
      />
      <section className="section container">
        <div className="grid-three">
          {regions.map((region, index) => (
            <article className="story-card" key={region.id}>
              <Link to={`/vung-mien/${region.slug}`} className="image-link">
                <Picture name={region.image} alt={region.name} />
              </Link>
              <p className="eyebrow">CHƯƠNG 0{index + 1}</p>
              <h2>
                <Link to={`/vung-mien/${region.slug}`}>{region.name}</Link>
              </h2>
              <p>{region.intro}</p>
              <ActionLink to={`/vung-mien/${region.slug}`} variant="outline">
                Khám phá vùng miền
              </ActionLink>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export function RegionDetail() {
  const { slug } = useParams()
  const region = regions.find((item) => item.slug === slug)
  if (!region) return <NotFound />
  return (
    <>
      <PageHeading
        title={region.title}
        eyebrow={region.name}
        parent={{ label: 'Vùng miền', to: '/vung-mien' }}
        description={region.intro}
      />
      <div className="container">
        <Picture
          className="wide-hero"
          name={region.image}
          alt={`Cảnh quan kiến trúc ${region.name}`}
          priority
        />
      </div>
      <section className="section container">
        <div className="editorial-columns">
          <div>
            <p className="eyebrow">TỪ CẢNH QUAN ĐẾN SẮC ĐỘ</p>
            <h2>Bảng màu từ thiên nhiên</h2>
            <p>
              Quan sát ánh sáng và những vật liệu địa phương để tìm bảng màu phù hợp với nhịp sống
              của bạn.
            </p>
          </div>
          <PaletteStrip codes={region.colorCodes} />
        </div>
      </section>
      <section className="section surface">
        <div className="container editorial-columns">
          <div>
            <p className="eyebrow">ĐIỀU KIỆN MÔI TRƯỜNG</p>
            <h2>Kiến trúc thích ứng với nơi chốn</h2>
            <p>{region.climate}</p>
          </div>
          <div>
            <p className="eyebrow">TIẾP CẬN CHẤT LIỆU</p>
            <h2>Thấu hiểu từ bề mặt</h2>
            <p>{region.approach}</p>
            <ActionLink to="/san-pham" variant="outline">
              Khám phá vật liệu
            </ActionLink>
          </div>
        </div>
      </section>
      <section className="section container">
        <SectionTitle eyebrow="CẢM HỨNG ĐỊA PHƯƠNG" title="Không gian & câu chuyện liên quan" />
        <div className="grid-three">
          {stories
            .filter((story) => story.region === region.id)
            .map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
        </div>
      </section>
    </>
  )
}

export function StoryIndex() {
  return (
    <>
      <PageHeading
        title="Những câu chuyện của sắc màu."
        eyebrow="Góc cảm hứng"
        description="Từ một khoảng xanh để thở đến ngôi nhà đi qua những mùa. Cùng khám phá cảm hứng cho không gian sống."
      />
      <section className="section container">
        <div className="grid-two">
          {stories.map((story) => (
            <StoryCard key={story.slug} story={story} />
          ))}
        </div>
      </section>
    </>
  )
}

export function StoryDetail() {
  const { slug } = useParams()
  const story = stories.find((item) => item.slug === slug)
  if (!story) return <NotFound />
  return (
    <>
      <PageHeading
        title={story.title}
        eyebrow={story.category}
        parent={{ label: 'Câu chuyện', to: '/cau-chuyen' }}
        description={story.subtitle}
      />
      <div className="container">
        <Picture className="wide-hero" name={story.image} alt={story.title} priority />
      </div>
      <article className="section article">
        <p className="eyebrow">CẢM HỨNG MINOLUX · 5 PHÚT ĐỌC</p>
        {story.paragraphs.map((paragraph, index) => (
          <div key={paragraph.title}>
            <h2>{paragraph.title}</h2>
            <p>{paragraph.body}</p>
            {index === 0 && (
              <Picture
                className="article-picture"
                name={story.secondaryImage}
                alt={story.subtitle}
              />
            )}
          </div>
        ))}
        <h2>Sắc độ trong câu chuyện</h2>
        <PaletteStrip codes={story.colorCodes} />
        <div className="article-actions">
          <ActionLink to="/phoi-mau">Thử phối màu cho ngôi nhà</ActionLink>
          <button className="button outline" type="button" onClick={() => window.print()}>
            Lưu bài viết / In
          </button>
        </div>
      </article>
      <section className="section surface">
        <div className="container">
          <SectionTitle title="Tiếp nối cảm hứng" />
          <div className="grid-three">
            {stories
              .filter((item) => item.slug !== story.slug)
              .slice(0, 3)
              .map((item) => (
                <StoryCard story={item} key={item.slug} />
              ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function ProductIndex() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const filtered = products.filter((product) =>
    normalizeSearch(`${product.title} ${product.description}`).includes(normalizeSearch(query)),
  )
  return (
    <>
      <PageHeading
        title="Mỗi bề mặt, một câu chuyện riêng."
        eyebrow="Khám phá chất liệu"
        description="Khám phá chất liệu qua ứng dụng, cảm hứng và sắc độ. Hồ sơ sản phẩm trong bộ thiết kế đang chờ xác nhận thông số chính thức."
      />
      <section className="section container">
        <div className="filter-toolbar">
          <label>
            Tìm chất liệu
            <input
              type="search"
              placeholder="Sơn đá, sơn thể thao…"
              value={query}
              onChange={(event) =>
                setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })
              }
            />
          </label>
          <span className="muted">{filtered.length} nhóm chất liệu</span>
        </div>
        {filtered.length ? (
          <div className="grid-two">
            {filtered.map((product) => (
              <article className="product-card" key={product.slug}>
                <Link className="image-link" to={`/san-pham/${product.slug}`}>
                  <Picture name={product.image} alt={product.title} />
                </Link>
                <div>
                  <p className="eyebrow">{product.category}</p>
                  <h2>{product.title}</h2>
                  <h3>{product.subtitle}</h3>
                  <p>{product.description}</p>
                  <ActionLink to={`/san-pham/${product.slug}`}>Khám phá chi tiết</ActionLink>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Chưa tìm thấy chất liệu">
            Thử tìm với tên khác hoặc xóa từ khóa.
          </EmptyState>
        )}
      </section>
    </>
  )
}

export function ProductDetail() {
  const { slug } = useParams()
  const product = products.find((item) => item.slug === slug)
  if (!product) return <NotFound />
  return (
    <>
      <PageHeading
        title={product.subtitle}
        eyebrow={product.title}
        parent={{ label: 'Sản phẩm', to: '/san-pham' }}
        description={product.description}
      />
      <div className="container">
        <Picture name={product.image} className="wide-hero" alt={product.title} priority />
      </div>
      <section className="section container">
        <div className="editorial-columns">
          <div>
            <p className="eyebrow">CHẤT LIỆU & ỨNG DỤNG</p>
            <h2>Từ vi cấu trúc đến hình khối kiến trúc</h2>
            <p>{product.description}</p>
            <ul className="feature-list">
              {product.applications.map((item) => (
                <li key={item}>
                  <Icon name="check" width={17} />
                  {item}
                </li>
              ))}
            </ul>
            <ActionLink to={`/lien-he?chu-de=${encodeURIComponent(product.title)}`}>
              Yêu cầu tư vấn chất liệu
            </ActionLink>
          </div>
          <Picture
            className="detail-texture"
            name={product.texture}
            alt={`Cận cảnh bề mặt ${product.title.toLocaleLowerCase('vi')}`}
          />
        </div>
        <div className="notice-box">
          Nội dung giới thiệu theo bộ thiết kế. Tên thương mại, định mức, tính năng, chứng nhận và
          quy trình thi công cần được xác nhận bằng tài liệu chính thức trước khi lựa chọn cho công
          trình.
        </div>
      </section>
      <section className="section surface">
        <div className="container">
          <SectionTitle
            eyebrow="CẢM HỨNG MÀU SẮC"
            title={slug === 'son-da' ? 'Sắc độ khoáng thạch' : 'Sắc màu trên từng sân chơi'}
          />
          <PaletteStrip codes={product.colorCodes} />
        </div>
      </section>
      <section className="section container">
        <SectionTitle
          title="Hình dung trong không gian của bạn"
          description="Bắt đầu từ một phối cảnh và thử những sắc độ bạn yêu thích."
          to="/phoi-mau"
          linkLabel="Thử phối màu"
        />
      </section>
    </>
  )
}

export function About() {
  return (
    <>
      <PageHeading
        title="Thấu hiểu nơi chốn, bắt đầu từ chất liệu."
        eyebrow="Về MINOLUX"
        description="Một góc nhìn về sắc màu kiến trúc, gắn với khí hậu và nhịp sống của người Việt."
      />
      <div className="container">
        <Picture
          className="wide-hero"
          name="studio"
          alt="Không gian nghiên cứu chất liệu với gỗ, gốm và mẫu màu"
          priority
        />
      </div>
      <section className="section article">
        <p className="eyebrow">CÂU CHUYỆN THƯƠNG HIỆU</p>
        <h2>Cảm hứng đến từ nơi chốn.</h2>
        <p>
          MINOLUX bắt đầu bằng việc quan sát. Màu đất, mái ngói, đá núi và cây xanh không đứng riêng
          lẻ; chúng tạo nên ký ức về một nơi mình thuộc về.
        </p>
        <p>
          Bộ sưu tập câu chuyện kết nối sắc màu với bối cảnh kiến trúc: ven biển, đồng bằng & đô
          thị, vùng cao. Mỗi lựa chọn là lời mời tìm hiểu kỹ hơn về ánh sáng, vật liệu và điều kiện
          sử dụng.
        </p>
        <h2>Chất liệu được phát triển để thích nghi.</h2>
        <p>
          Tìm hiểu bề mặt, chuẩn bị nền và sử dụng đúng hệ vật liệu là những bước đi cùng quyết định
          thẩm mỹ. Những thông số kỹ thuật cần được xác nhận qua hồ sơ chính thức và tư vấn tại công
          trình.
        </p>
        <ActionLink to="/vung-mien">Khám phá ba chương vùng miền</ActionLink>
      </section>
    </>
  )
}

export function Search() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const normalized = normalizeSearch(query)
  const items = [
    ...colors.map((item) => ({
      title: `${item.name} — ${item.code}`,
      text: 'Sắc màu MINOLUX',
      to: `/bang-mau/${item.code}`,
    })),
    ...stories.map((item) => ({
      title: item.title,
      text: item.subtitle,
      to: `/cau-chuyen/${item.slug}`,
    })),
    ...products.map((item) => ({
      title: item.title,
      text: item.description,
      to: `/san-pham/${item.slug}`,
    })),
    ...regions.map((item) => ({
      title: item.name,
      text: item.title,
      to: `/vung-mien/${item.slug}`,
    })),
    { title: 'Tính lượng sơn', text: 'Ước tính vật tư cho công trình', to: '/tinh-luong-son' },
    { title: 'Mẫu nhà phối màu', text: 'Thử màu theo vùng trên ảnh mẫu', to: '/phoi-mau' },
  ].filter(
    (item) => normalized && normalizeSearch(`${item.title} ${item.text}`).includes(normalized),
  )
  return (
    <>
      <PageHeading title="Tìm cảm hứng của bạn." eyebrow="Tìm kiếm" />
      <section className="section container narrow">
        <label className="field">
          Từ khóa
          <input
            type="search"
            value={query}
            onChange={(event) => setParams({ q: event.target.value }, { replace: true })}
            placeholder="Tên màu, mã màu, câu chuyện…"
            maxLength={150}
          />
        </label>
        <p className="muted">
          {items.length} kết quả{query ? ` cho “${query}”` : ''}
        </p>
        {items.length ? (
          <div className="search-results">
            {items.map((item) => (
              <Link to={item.to} key={item.to}>
                <div>
                  <h2>{item.title}</h2>
                  <p>{item.text}</p>
                </div>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title={query ? 'Chưa tìm thấy kết quả' : 'Bạn đang tìm điều gì?'}>
            Thử một từ khóa như “xanh”, “ven biển” hoặc “sơn đá”.
          </EmptyState>
        )}
      </section>
    </>
  )
}

export function Privacy() {
  return (
    <>
      <PageHeading title="Thông tin & quyền riêng tư" eyebrow="Chính sách bảo mật" />
      <article className="section article">
        <h2>Dữ liệu trên thiết bị</h2>
        <p>
          Màu yêu thích, phương án phối màu và kết quả tính sơn được lưu trong trình duyệt của bạn.
          Chúng không tự đồng bộ sang thiết bị khác. Bạn có thể bỏ lưu từng mục hoặc xóa dữ liệu
          website trong cài đặt trình duyệt.
        </p>
        <h2>Biểu mẫu liên hệ</h2>
        <p>
          {site.apiUrl
            ? 'Thông tin bạn chủ động gửi sẽ được chuyển tới dịch vụ tiếp nhận yêu cầu được cấu hình cho website. Chỉ nhập thông tin cần thiết cho việc tư vấn.'
            : 'Phiên bản hiện tại chưa kết nối dịch vụ tiếp nhận. Bạn có thể tải yêu cầu về thiết bị; biểu mẫu không gửi dữ liệu cho bên thứ ba.'}
        </p>
        <h2>Tra cứu bảo hành</h2>
        <p>
          Chế độ minh họa chỉ sử dụng hồ sơ giả và không gửi SMS. Khi kết nối dịch vụ thật, quyền
          truy cập hồ sơ phải được xác thực trên máy chủ; mã OTP không được lưu cùng dữ liệu yêu
          thích.
        </p>
        <h2>Tài nguyên và liên kết bên ngoài</h2>
        <p>
          Ảnh và font hiển thị được phục vụ cục bộ. Liên kết chỉ đường mở dịch vụ bản đồ bên ngoài
          khi bạn chủ động chọn. Website không yêu cầu quyền vị trí để xem danh sách chi nhánh.
        </p>
        <ActionLink to="/lien-he">Liên hệ về dữ liệu</ActionLink>
      </article>
    </>
  )
}

export function NotFound() {
  return (
    <section className="section container">
      <EmptyState title="Trang này chưa có trong câu chuyện." to="/" action="Trở về trang chủ">
        Đường dẫn có thể đã thay đổi hoặc nội dung bạn tìm chưa tồn tại. Hãy bắt đầu lại từ trang
        chủ.
      </EmptyState>
    </section>
  )
}
