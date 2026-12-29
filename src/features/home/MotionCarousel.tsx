import { editorInstance } from '../../content/editor-instance'
import { useCopy } from '../../content/content-context'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import type { Swiper as SwiperInstance } from 'swiper'
import { usePageMotion } from '../../components/ui/motion-context'
import { homeMotion } from './motion'
import { Icon } from '../../components/ui/Icon'

export function MotionCarousel({
  items,
  variant,
  label,
}: {
  items: { id: string; content: ReactNode }[]
  variant: 'products' | 'spaces' | 'stories'
  label: string
}) {
  const copyText = useCopy()

  const instance = useRef<SwiperInstance | null>(null)
  const reducedMotion = usePageMotion()?.reducedMotion ?? true
  const [paused, setPaused] = useState(false)
  const [initialized, setInitialized] = useState(false)
  const [edges, setEdges] = useState({ first: true, last: false })
  const columns = variant === 'stories' ? 3 : 2
  // Loop copies are presentation only; they do not create extra catalog entries.
  const repeats = Math.ceil((columns + 2) / Math.max(items.length, 1))
  const repeated = Array.from({ length: repeats }, (_, cycle) =>
    items.map((item) => ({ ...item, key: `${item.id}-${cycle}` })),
  ).flat()
  const delay =
    variant === 'products' ? homeMotion.cards.productsDelay : homeMotion.cards.storiesDelay
  useEffect(() => {
    const swiper = instance.current
    if (!swiper || swiper.destroyed) return
    if (paused || reducedMotion) swiper.autoplay.stop()
    else swiper.autoplay.start()
  }, [paused, reducedMotion])
  return (
    <div
      className={`home-card-carousel home-card-carousel-${variant}`}
      data-home-carousel={variant}
      aria-label={label}
      aria-roledescription={copyText('features.home.MotionCarousel.3')}
      data-cms-node="features.home.MotionCarousel.8"
      data-cms-instance="root"
    >
      <Swiper
        modules={[Autoplay, Pagination]}
        watchSlidesProgress
        slidesPerView="auto"
        spaceBetween={0}
        loop={false}
        speed={reducedMotion ? 0 : homeMotion.cards.duration}
        autoplay={{
          delay,
          disableOnInteraction: true,
          waitForTransition: true,
          pauseOnMouseEnter: false,
        }}
        pagination={variant === 'spaces' ? { type: 'progressbar' } : false}
        onSwiper={(swiper) => {
          instance.current = swiper
          setInitialized(true)
          setEdges({ first: swiper.isBeginning, last: swiper.isEnd })
          if (reducedMotion || paused) swiper.autoplay.stop()
        }}
        onSlideChange={(swiper) => setEdges({ first: swiper.isBeginning, last: swiper.isEnd })}
      >
        {repeated.map((item, index) => (
          <SwiperSlide key={item.key}>
            {({ isVisible }) => (
              <div
                className="home-carousel-card"
                aria-hidden={initialized ? !isVisible : index >= items.length}
                inert={initialized ? !isVisible : index >= items.length}
                data-original={index < items.length ? 'true' : 'false'}
                data-cms-node="features.home.MotionCarousel.1"
                data-cms-instance={editorInstance(item)}
              >
                {item.content}
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
      <div
        className="home-carousel-controls"
        data-cms-node="features.home.MotionCarousel.7"
        data-cms-instance="root"
      >
        <button
          type="button"
          className="icon-button"
          aria-label={copyText('features.home.MotionCarousel.extra1').replaceAll(
            '{0}',
            String(label),
          )}
          disabled={edges.first}
          onClick={() => instance.current?.slidePrev()}
          data-cms-node="features.home.MotionCarousel.3"
          data-cms-instance="root"
        >
          <Icon
            name="chevron"
            style={{ transform: 'rotate(180deg)' }}
            width={16}
            data-cms-node="features.home.MotionCarousel.2"
            data-cms-instance="root"
          />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label={copyText('features.home.MotionCarousel.extra2').replaceAll(
            '{0}',
            String(label),
          )}
          disabled={edges.last}
          onClick={() => instance.current?.slideNext()}
          data-cms-node="features.home.MotionCarousel.5"
          data-cms-instance="root"
        >
          <Icon
            name="chevron"
            width={16}
            data-cms-node="features.home.MotionCarousel.4"
            data-cms-instance="root"
          />
        </button>
        <button
          type="button"
          className="icon-button"
          disabled={reducedMotion}
          aria-label={`${paused ? copyText('features.home.MotionCarousel.2') : copyText('features.home.MotionCarousel.1')} ${label}`}
          aria-pressed={paused || reducedMotion}
          onClick={() => setPaused((value) => !value)}
          data-cms-node="features.home.MotionCarousel.6"
          data-cms-instance="root"
        >
          {paused || reducedMotion ? '▷' : 'Ⅱ'}
        </button>
      </div>
    </div>
  )
}
