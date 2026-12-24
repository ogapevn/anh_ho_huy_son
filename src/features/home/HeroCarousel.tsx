import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import type { Swiper as SwiperInstance } from 'swiper'
import { colors } from '../../content/catalog'
import { Picture } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { bannerOptions, getTextTone } from './motion'
import { usePageMotion } from '../../components/ui/motion-context'
import styles from '../../pages/Home.module.css'

const slides = [
  {
    image: 'stone-villa.png',
    side: 'courtyard',
    title: 'Mỗi sắc màu,\nmột cảm giác thuộc về.',
    code: 'MLX-402',
    to: '/cau-chuyen/mot-khoang-xanh-de-tho',
    background: '#F9F3E2',
  },
  {
    image: 'coast',
    side: 'coast-terrace',
    title: 'Từ nơi chốn,\nmở ra nguồn cảm hứng.',
    code: 'MLX-508',
    to: '/vung-mien/ven-bien',
    background: '#4E7449',
  },
  {
    image: 'highland',
    side: 'forest',
    title: 'Cùng thiên nhiên,\nviết tiếp chuyện nhà.',
    code: 'MLX-701',
    to: '/vung-mien/vung-cao',
    background: '#CDE1CF',
  },
  {
    image: 'green-room',
    side: 'living',
    title: 'Một khoảng xanh\nđể thở.',
    code: 'MLX-402',
    to: '/cau-chuyen/mot-khoang-xanh-de-tho',
    background: '#FFCF77',
  },
  {
    image: 'reading',
    side: 'urban',
    title: 'Góc nhỏ,\nmột khoảng bình yên.',
    code: 'MLX-101',
    to: '/cau-chuyen/goc-nho-mot-khoang-rieng',
    background: '#ADE2D5',
  },
]

export function HeroCarousel() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const instance = useRef<SwiperInstance | null>(null)
  const reducedMotion = usePageMotion()?.reducedMotion ?? true
  const slide = slides[active]
  const featuredColor = colors.find((color) => color.code === slide.code)!
  useEffect(() => {
    const swiper = instance.current
    if (!swiper || swiper.destroyed) return
    if (paused || reducedMotion) swiper.autoplay.stop()
    else swiper.autoplay.start()
  }, [paused, reducedMotion])
  return (
    <section
      className={styles.hero}
      data-home-hero
      data-text-tone={getTextTone(slide.background)}
      style={{ backgroundColor: slide.background }}
      aria-label="Cảm hứng MINOLUX"
      aria-roledescription="trình chiếu"
    >
      <div className="container">
        <div className={styles.heroTopline}>
          <span>MINOLUX · SẮC MÀU TỪ NƠI CHỐN</span>
          <span>KIẾN TRÚC / CHẤT LIỆU / CUỘC SỐNG</span>
        </div>
        <div className={styles.heroGrid}>
          <div className={styles.heroLeft}>
            <Link to={slide.to} tabIndex={-1} aria-hidden="true">
              <Picture
                name={slide.side}
                alt=""
                sizes="(max-width: 576px) 40vw, (max-width: 1024px) 30vw, 16vw"
                priority
              />
            </Link>
            <h1>{slide.title}</h1>
            <Link className={styles.heroLink} to={slide.to}>
              Khám phá câu chuyện
              <Icon name="arrow" width={18} />
            </Link>
          </div>
          <div className={styles.heroTrack}>
            <Swiper
              {...bannerOptions}
              modules={[Autoplay]}
              className="home-hero-swiper"
              watchSlidesProgress
              speed={reducedMotion ? 0 : bannerOptions.speed}
              onSwiper={(swiper) => {
                instance.current = swiper
                if (reducedMotion || paused) swiper.autoplay.stop()
              }}
              onSlideChangeTransitionStart={(swiper) => setActive(swiper.realIndex)}
            >
              {slides.map((item, index) => (
                <SwiperSlide key={item.image}>
                  {({ isActive }) => (
                    <div className="home-banner-item">
                      <Link
                        to={item.to}
                        className={styles.heroMain}
                        tabIndex={isActive ? 0 : -1}
                        aria-hidden={!isActive}
                        aria-label="Khám phá cảm hứng từ nơi chốn"
                        onClick={(event) => {
                          if (!isActive) event.preventDefault()
                        }}
                      >
                        <Picture
                          name={item.image}
                          alt="Kiến trúc Việt kết nối với thiên nhiên và sắc màu bản địa"
                          sizes="(max-width: 576px) 75vw, (max-width: 1024px) 45vw, 26vw"
                          priority={index === 0}
                        />
                        <span>Không gian sống. Cảm hứng bất tận.</span>
                      </Link>
                    </div>
                  )}
                </SwiperSlide>
              ))}
            </Swiper>
            <Link className={styles.heroSwatch} to={`/bang-mau/${slide.code}`}>
              <span style={{ backgroundColor: featuredColor.hex }} />
              <div>
                <small>SẮC ĐỘ CỦA NƠI CHỐN</small>
                <strong>{featuredColor.name}</strong>
                <small>{slide.code}</small>
              </div>
              <Icon name="arrow" width={18} />
            </Link>
          </div>
        </div>
        <div className={styles.heroBottom}>
          <span>Cảm hứng đến từ nơi chốn. Chất liệu được phát triển để thích nghi.</span>
          <div className={styles.sliderControls}>
            <button
              type="button"
              className="icon-button"
              aria-label="Cảm hứng trước"
              onClick={() => instance.current?.slidePrev()}
            >
              <Icon name="arrow" style={{ transform: 'rotate(180deg)' }} width={18} />
            </button>
            {slides.map((item, index) => (
              <button
                key={item.image}
                type="button"
                aria-label={`Cảm hứng ${index + 1}`}
                aria-pressed={active === index}
                onClick={() => instance.current?.slideToLoop(index)}
              >
                {String(index + 1).padStart(2, '0')}
              </button>
            ))}
            <button
              type="button"
              className="icon-button"
              aria-label="Cảm hứng tiếp theo"
              onClick={() => instance.current?.slideNext()}
            >
              <Icon name="arrow" width={18} />
            </button>
          </div>
          <button
            className={styles.autoplayControl}
            type="button"
            disabled={reducedMotion}
            aria-label={
              reducedMotion
                ? 'Tự chuyển đã tắt theo cài đặt giảm chuyển động'
                : paused
                  ? 'Phát trình chiếu'
                  : 'Tạm dừng trình chiếu'
            }
            aria-pressed={paused || reducedMotion}
            onClick={() => setPaused((value) => !value)}
          >
            {paused || reducedMotion ? '▷' : 'Ⅱ'}
          </button>
        </div>
      </div>
    </section>
  )
}
