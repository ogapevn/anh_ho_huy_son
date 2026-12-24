import { useState } from 'react'
import { Link } from 'react-router-dom'
import { products, regions, stories } from '../content/catalog'
import {
  ActionLink,
  PaletteStrip,
  Picture,
  SectionTitle,
  StoryCard,
} from '../components/content/Shared'
import { Icon } from '../components/ui/Icon'
import type { IconName } from '../components/ui/Icon'
import styles from './Home.module.css'
import { Reveal } from '../components/ui/Reveal'
import { HomeMotion } from '../features/home/HomeMotion'
import { HeroCarousel } from '../features/home/HeroCarousel'
import { MotionCarousel } from '../features/home/MotionCarousel'
import { BackgroundVideo } from '../features/home/BackgroundVideo'

const utilities: { title: string; text: string; to: string; icon: IconName; image: string }[] = [
  {
    title: 'Tính lượng sơn',
    text: 'Chủ động dự trù vật tư cho công trình.',
    to: '/tinh-luong-son',
    icon: 'calculator',
    image: 'blueprint',
  },
  {
    title: 'Bảng màu',
    text: 'Tìm sắc độ gắn với cảm hứng của bạn.',
    to: '/bang-mau',
    icon: 'palette',
    image: 'swatches',
  },
  {
    title: 'Mẫu nhà phối màu',
    text: 'Hình dung sắc màu trong không gian thực.',
    to: '/phoi-mau',
    icon: 'home',
    image: 'moodboard',
  },
]

export default function Home() {
  return (
    <HomeMotion>
      <HomeContent />
    </HomeMotion>
  )
}

function HomeContent() {
  const [activeRegion, setActiveRegion] = useState(regions[0].id)
  return (
    <>
      <HeroCarousel />

      <section className={styles.introduction}>
        <BackgroundVideo className={styles.backgroundVideo} />
        <div className={`container ${styles.introGrid}`}>
          <Reveal className={styles.introImage} direction="right">
            <Picture name="courtyard" alt="Ngôi nhà sân trong với mái ngói và cây xanh" />
            <span>NƠI CHỐN LÀ KHỞI ĐẦU</span>
          </Reveal>
          <div className={styles.introContent}>
            <p className="eyebrow">THẤU HIỂU ĐỂ GẮN KẾT</p>
            <Reveal>
              <h2>
                Mỗi vùng đất có một nhịp sống.
                <br />
                Mỗi khí hậu cần một cách thấu hiểu.
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p>
                Từ nắng gió duyên hải đến những ngày nồm ẩm đồng bằng, từ lớp sương vùng cao đến
                nhịp sống đô thị — mỗi ngôi nhà đều có câu chuyện riêng.
              </p>
              <p>
                MINOLUX tìm cảm hứng từ nơi chốn, kết nối sắc màu với kiến trúc và những bề mặt gần
                gũi trong đời sống Việt.
              </p>
              <ActionLink to="/ve-minolux" variant="gold">
                Câu chuyện MINOLUX
              </ActionLink>
            </Reveal>
            <div className={styles.introChapters}>
              {regions.map((region, index) => (
                <Reveal delay={index * 100} key={region.id}>
                  <Link to={`/vung-mien/${region.slug}`}>
                    <strong>0{index + 1}</strong>
                    <span>{region.name}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={`section ${styles.featuredStory}`}>
        <div className="container">
          <SectionTitle
            eyebrow="CÂU CHUYỆN SẮC MÀU"
            title="Một khoảng xanh để thở"
            description="Giữa những chuyển động của cuộc sống, có một nơi để tìm về sự tĩnh tại."
            to="/cau-chuyen/mot-khoang-xanh-de-tho"
            linkLabel="Đọc câu chuyện"
          />
          <div className={styles.storyGrid}>
            <Reveal className={styles.forestImage} direction="right">
              <Link to="/cau-chuyen/mot-khoang-xanh-de-tho">
                <Picture name="forest" alt="Suối và những tảng đá phủ rêu giữa rừng xanh" />
              </Link>
            </Reveal>
            <Reveal direction="left">
              <Picture name="green-room" alt="Góc nghỉ với tường xanh rêu, gỗ và gốm" />
              <p className="eyebrow">TỪ THIÊN NHIÊN ĐẾN KHÔNG GIAN</p>
              <h3>
                Sắc xanh chạm vào
                <br />
                những bình yên.
              </h3>
              <p>
                Màu rêu trên đá, ánh sáng qua tán lá. Những điều nhỏ bé trở thành cảm hứng cho một
                không gian thuộc về bạn.
              </p>
              <PaletteStrip codes={stories[0].colorCodes} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle
            eyebrow="KHÔNG GIAN SỐNG"
            title="Bạn muốn trở về một không gian như thế nào?"
            to="/phoi-mau"
            linkLabel="Thử phối màu"
          />
          <Reveal delay={200}>
            <div className={styles.livingCarousel}>
              <MotionCarousel
                variant="spaces"
                label="Không gian sống"
                items={[
                  {
                    id: 'phong-khach',
                    content: (
                      <Link
                        className={styles.spaceMotionCard}
                        to="/phoi-mau/khong-gian/phong-khach-mo"
                      >
                        <Picture name="living" alt="Phòng khách mở ra khoảng hiên và khu vườn" />
                        <div>
                          <span className="eyebrow">GẦN GŨI THIÊN NHIÊN</span>
                          <h3>Khoảng mở cho một nhịp sống chậm</h3>
                          <Icon name="arrow" />
                        </div>
                      </Link>
                    ),
                  },
                  {
                    id: 'goc-doc-sach',
                    content: (
                      <Link
                        className={`${styles.spaceMotionCard} ${styles.staggeredSpace}`}
                        to="/cau-chuyen/goc-nho-mot-khoang-rieng"
                      >
                        <Picture name="reading" alt="Góc đọc sách trong ánh sáng ấm" />
                        <div>
                          <span className="eyebrow">MỘT KHOẢNG RIÊNG</span>
                          <h3>Góc nhỏ, một khoảng bình yên</h3>
                          <Icon name="arrow" />
                        </div>
                      </Link>
                    ),
                  },
                ]}
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className={styles.regionalSection}>
        <div className="container">
          <SectionTitle
            eyebrow="BA CHƯƠNG VÙNG MIỀN"
            title="Cùng một ngôi nhà, khác những mùa đi qua."
            description="Khám phá cách nơi chốn định hình sắc màu, vật liệu và cảm giác sống."
            to="/vung-mien"
          />
          <Reveal className={styles.regionList} direction="left">
            {regions.map((region, index) => (
              <Link
                to={`/vung-mien/${region.slug}`}
                key={region.id}
                data-region-active={activeRegion === region.id}
                onMouseEnter={() => setActiveRegion(region.id)}
                onFocus={() => setActiveRegion(region.id)}
              >
                <span className={styles.regionNumber}>0{index + 1}</span>
                <div>
                  <h3>{region.name}</h3>
                  <p>{region.title}</p>
                </div>
                <Picture
                  name={region.image}
                  alt={`Kiến trúc ${region.name.toLocaleLowerCase('vi')}`}
                />
                <span className={styles.regionArrow}>
                  <Icon name="arrow" />
                </span>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <section className={`section ${styles.materialSection}`}>
        <div className="container">
          <SectionTitle
            eyebrow="KHÁM PHÁ CHẤT LIỆU"
            title="Thấu hiểu nơi chốn, bắt đầu từ chất liệu."
            description="Từ cấu trúc hạt đến nhịp điệu bề mặt. Mỗi chất liệu mở ra một khả năng cho kiến trúc."
            to="/san-pham"
            linkLabel="Tất cả chất liệu"
          />
          <Reveal delay={200}>
            <MotionCarousel
              variant="products"
              label="Chất liệu nổi bật"
              items={products.map((product) => ({
                id: product.slug,
                content: (
                  <Link
                    className={styles.productCard}
                    key={product.slug}
                    to={`/san-pham/${product.slug}`}
                  >
                    <div className={styles.productImage}>
                      <Picture name={product.image} alt={product.subtitle} />
                      <span>{product.category}</span>
                    </div>
                    <div>
                      <p className="eyebrow">{product.title}</p>
                      <h3>{product.subtitle}</h3>
                      <span className={styles.explore}>
                        Khám phá chất liệu
                        <Icon name="arrow" width={18} />
                      </span>
                    </div>
                  </Link>
                ),
              }))}
            />
          </Reveal>
        </div>
      </section>

      <section className={`section ${styles.utilities}`}>
        <div className="container">
          <SectionTitle
            eyebrow="CÙNG BẠN HÌNH DUNG"
            title="Từ cảm hứng đến không gian thực."
            description="Những công cụ nhỏ giúp bạn tiến gần hơn đến ngôi nhà mình mong muốn."
          />
          <Reveal className={styles.utilityGrid} direction="left">
            {utilities.map((utility) => (
              <Link to={utility.to} key={utility.to}>
                <Picture name={utility.image} alt={utility.title} />
                <div>
                  <Icon name={utility.icon} width={30} height={30} />
                  <h3>{utility.title}</h3>
                  <p>{utility.text}</p>
                  <span className={styles.explore}>
                    Trải nghiệm ngay
                    <Icon name="arrow" width={18} />
                  </span>
                </div>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle
            eyebrow="GÓC CẢM HỨNG"
            title="Tiếp nối câu chuyện"
            to="/cau-chuyen"
            linkLabel="Tất cả câu chuyện"
          />
          <Reveal>
            <MotionCarousel
              variant="stories"
              label="Câu chuyện cảm hứng"
              items={stories.slice(1).map((story) => ({
                id: story.slug,
                content: <StoryCard story={story} animated={false} />,
              }))}
            />
          </Reveal>
        </div>
      </section>
      <section className={styles.branchCallout}>
        <div className="container">
          <div>
            <p className="eyebrow">KẾT NỐI ĐỊA PHƯƠNG</p>
            <h2>MINOLUX tại nơi bạn sống.</h2>
            <p>Tìm hiểu sắc màu và chất liệu trong bối cảnh khí hậu của công trình.</p>
            <ActionLink to="/chi-nhanh" variant="gold">
              Khám phá chi nhánh
            </ActionLink>
          </div>
          <Picture name="showroom" alt="Không gian trưng bày vật liệu và sắc màu kiến trúc" />
        </div>
      </section>
    </>
  )
}
