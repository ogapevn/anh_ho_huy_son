import { editorInstance } from '../../content/editor-instance'
import {
  useHero,
  useSite,
  useCatalog,
  useContent,
  useContentPreview,
} from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import type { Swiper as SwiperInstance } from 'swiper'
import { Picture } from '../../components/content/Shared'
import { bannerOptions, getTextTone } from './motion'
import { heroBucketAtStep, heroStepForIndex } from './hero-sequence'
import { usePageMotion } from '../../components/ui/motion-context'
import styles from '../../pages/Home.module.css'

function sceneStyle(relative: number) {
  const depth = Math.max(0, Math.abs(relative - 0.5) - 0.5)
  const side = Math.max(-1, Math.min(1, (relative - 0.5) * 2))
  return {
    '--hero-relative': relative,
    '--hero-gap-progress': Math.max(0, Math.min(1, relative)),
    '--hero-scene-scale': Math.max(0.62, 1 - depth * 0.11),
    '--hero-scene-y': `${Math.min(depth, 4) * 8}px`,
    '--hero-scene-angle': `${side * (2.5 + Math.min(depth, 3) * 0.75)}deg`,
    '--hero-scene-opacity': Math.max(0.45, 1 - depth * 0.14),
    zIndex: 100 - Math.round(depth * 10),
  } satisfies CSSProperties & Record<`--${string}`, string | number>
}

function positionScenes(swiper: SwiperInstance) {
  const spacing = typeof swiper.params.spaceBetween === 'number' ? swiper.params.spaceBetween : 0
  swiper.slides.forEach((element, index) => {
    const offset = swiper.slidesGrid[index]
    const step = swiper.slidesSizesGrid[index] + spacing
    if (!Number.isFinite(offset) || !Number.isFinite(step) || step <= 0) return
    // The active scene sits left of the bucket; the next scene sits right.
    // Intermediate scenes pass behind it while the entire rail moves together.
    const rawRelative = (offset + swiper.translate) / step
    const count = swiper.slides.length
    const relative = rawRelative - Math.floor((rawRelative + count / 2) / count) * count
    // Keep wrapped slides on the nearest side even while Swiper reorders its loop.
    element.style.transform = `translateX(${(relative - rawRelative) * step}px)`
    const style = sceneStyle(relative)
    for (const [property, value] of Object.entries(style)) {
      if (property === 'zIndex') element.style.zIndex = String(value)
      else element.style.setProperty(property, String(value))
    }
  })
}

export function HeroCarousel() {
  const { categories: heroCategories, slides: heroSlides } = useHero()
  const site = useSite()
  const { imageInfo } = useCatalog()
  const { settings } = useContent()

  const copyText = useCopy()

  const [step, setStep] = useState(0)
  const active = ((step % heroSlides.length) + heroSlides.length) % heroSlides.length
  const [paused, setPaused] = useState(false)
  const [initialized, setInitialized] = useState(false)
  const instance = useRef<SwiperInstance | null>(null)
  const contentPreview = useContentPreview()
  const reducedMotion = (usePageMotion()?.reducedMotion ?? true) || contentPreview
  const slide = heroSlides[active]
  const category = heroCategories[slide.category]
  const bucket = heroBucketAtStep(step, heroSlides, heroCategories)
  const lightText = getTextTone(slide.background) === 'light'
  const heroStyle: CSSProperties & Record<`--${string}`, string> = {
    backgroundColor: slide.background,
    color: lightText ? '#FFFFFF' : '#292B27',
    '--hero-accent': lightText ? '#F9F3E2' : category.accent,
    '--hero-product-desktop': `${settings.theme.productDesktop}px`,
    '--hero-product-tablet': `${settings.theme.productTablet}px`,
    '--hero-product-mobile': `${settings.theme.productMobile}px`,
    '--hero-scene-desktop': `${settings.theme.sceneDesktop}px`,
    '--hero-scene-tablet': `${settings.theme.sceneTablet}px`,
    '--hero-scene-mobile': `${settings.theme.sceneMobile}px`,
  }

  useEffect(() => {
    const swiper = instance.current
    if (!swiper || swiper.destroyed) return
    if (paused || reducedMotion) {
      swiper.autoplay.stop()
      if (reducedMotion && swiper.animating) {
        // CSS removes motion immediately; release Swiper's pending transition too.
        swiper.translateTo(swiper.translate, 0, false)
        swiper.wrapperEl.dispatchEvent(
          new TransitionEvent('transitionend', { propertyName: 'transform' }),
        )
      }
    } else swiper.autoplay.start()
  }, [paused, reducedMotion])

  return (
    <section
      className={styles.hero}
      data-cms-background={JSON.stringify(['hero', 'slides', active, 'background'])}
      data-home-hero
      data-hero-category={slide.category}
      data-hero-slide={active}
      data-autoplay={paused || reducedMotion ? 'paused' : 'playing'}
      style={heroStyle}
      aria-label={copyText('features.home.HeroCarousel.9')}
      aria-roledescription={copyText('features.home.HeroCarousel.10')}
      aria-describedby="home-hero-instructions"
      aria-keyshortcuts="ArrowLeft ArrowRight Space"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          instance.current?.slidePrev()
        } else if (event.key === 'ArrowRight') {
          event.preventDefault()
          instance.current?.slideNext()
        } else if (event.key === ' ' && !reducedMotion) {
          event.preventDefault()
          setPaused((value) => !value)
        }
      }}
      data-cms-node="features.home.HeroCarousel.13"
      data-cms-instance="root"
      data-cms-aria-label={'["copy","features.home.HeroCarousel.9"]'}
    >
      <p
        id="home-hero-instructions"
        className="sr-only"
        data-cms-node="features.home.HeroCarousel.1"
        data-cms-instance="root"
        data-cms-text={'[["copy","features.home.HeroCarousel.1"]]'}
      >
        {copyText('features.home.HeroCarousel.1')}
      </p>
      <button
        className={styles.heroPause}
        type="button"
        disabled={reducedMotion}
        aria-label={
          reducedMotion
            ? copyText('features.home.HeroCarousel.6')
            : paused
              ? copyText('features.home.HeroCarousel.5')
              : copyText('features.home.HeroCarousel.4')
        }
        aria-pressed={paused || reducedMotion}
        onClick={() => setPaused((value) => !value)}
        data-cms-node="features.home.HeroCarousel.2"
        data-cms-instance="root"
      >
        {paused || reducedMotion
          ? copyText('features.home.HeroCarousel.3')
          : copyText('features.home.HeroCarousel.2')}
      </button>

      <div
        className={styles.heroStage}
        data-hero-stage
        data-cms-node="features.home.HeroCarousel.9"
        data-cms-instance="root"
      >
        <div
          className={styles.heroHalo}
          aria-hidden="true"
          data-cms-node="features.home.HeroCarousel.3"
          data-cms-instance="root"
        />
        <div
          className={styles.heroOrbit}
          aria-hidden="true"
          data-cms-node="features.home.HeroCarousel.4"
          data-cms-instance="root"
        />
        <Swiper
          {...bannerOptions}
          autoplay={{
            delay: settings.banner.delay,
            disableOnInteraction: false,
            waitForTransition: true,
            pauseOnMouseEnter: false,
          }}
          modules={[Autoplay]}
          className="home-hero-swiper"
          watchSlidesProgress
          speed={reducedMotion ? 0 : settings.banner.duration}
          onSwiper={(swiper) => {
            instance.current = swiper
            positionScenes(swiper)
            setInitialized(true)
            if (reducedMotion || paused) swiper.autoplay.stop()
          }}
          onRealIndexChange={(swiper) => {
            const nextIndex = swiper.realIndex
            setStep((current) => heroStepForIndex(current, nextIndex, heroSlides))
          }}
          onSetTranslate={positionScenes}
          onSetTransition={(swiper, duration) => {
            swiper.el.style.setProperty('--hero-scene-duration', `${duration}ms`)
          }}
          onResize={positionScenes}
        >
          {heroSlides.map((item, index) => {
            const image = imageInfo(item.image)
            // Landscape sources need enough pixels for their portrait crop.
            const sizes = `(max-width: 576px) ${Math.ceil((116 * image.width) / image.height)}px, (max-width: 900px) ${Math.ceil((170 * image.width) / image.height)}px, ${Math.ceil((230 * image.width) / image.height)}px`
            const initialRelative =
              index <= heroSlides.length / 2 ? index : index - heroSlides.length
            return (
              <SwiperSlide key={item.id} style={sceneStyle(initialRelative)}>
                {({ isActive }) => {
                  const selected = initialized ? isActive : index === 0
                  return (
                    <div
                      className="home-banner-item"
                      data-cms-node="features.home.HeroCarousel.6"
                      data-cms-instance={editorInstance(item)}
                    >
                      <Link
                        to={heroCategories[item.category].to}
                        className={styles.heroSpace}
                        data-hero-space
                        data-hero-scene-index={index}
                        data-hero-preview={!selected || undefined}
                        tabIndex={selected ? 0 : -1}
                        aria-hidden={!selected}
                        aria-label={copyText('features.home.HeroCarousel.extra1').replaceAll(
                          '{0}',
                          String(item.title.toLocaleLowerCase('vi')),
                        )}
                        onClick={(event) => {
                          if (selected) return
                          event.preventDefault()
                          instance.current?.slideToLoop(index)
                        }}
                        data-cms-node="features.home.HeroCarousel.14"
                        data-cms-instance={editorInstance(item)}
                      >
                        <Picture
                          data-cms-image={JSON.stringify(['hero', 'slides', index, 'image'])}
                          name={item.image}
                          alt={item.alt}
                          sizes={sizes}
                          priority={index === 0}
                          data-cms-node="features.home.HeroCarousel.5"
                          data-cms-instance={editorInstance(item)}
                        />
                      </Link>
                    </div>
                  )
                }}
              </SwiperSlide>
            )
          })}
          <div
            className={styles.heroProduct}
            data-hero-product
            slot="container-end"
            data-cms-node="features.home.HeroCarousel.8"
            data-cms-instance="root"
          >
            <Link
              to={category.to}
              className={styles.heroBucket}
              data-cms-node="features.home.HeroCarousel.15"
              data-cms-instance="root"
            >
              <Picture
                data-cms-image={JSON.stringify([
                  'hero',
                  'categories',
                  slide.category,
                  'buckets',
                  category.buckets.indexOf(bucket),
                  'image',
                ])}
                key={bucket.image}
                name={bucket.image}
                className={styles.heroProductImage}
                alt={copyText('features.home.HeroCarousel.extra2').replaceAll(
                  '{0}',
                  String(bucket.name),
                )}
                sizes="(max-width: 576px) 240px, (max-width: 900px) 350px, 500px"
                priority
                data-cms-node="features.home.HeroCarousel.7"
                data-cms-instance="root"
              />
            </Link>
          </div>
        </Swiper>
      </div>

      <header
        className={styles.heroHeader}
        data-cms-node="features.home.HeroCarousel.12"
        data-cms-instance="root"
      >
        <p
          className={styles.heroEyebrow}
          data-cms-node="features.home.HeroCarousel.10"
          data-cms-instance="root"
          data-cms-text={'[["copy","features.home.HeroCarousel.7"]]'}
        >
          {copyText('features.home.HeroCarousel.7')}
        </p>
        <h1
          className={styles.heroTitle}
          data-cms-node="features.home.HeroCarousel.11"
          data-cms-instance="root"
          data-cms-text={'[["copy","features.home.HeroCarousel.8"]]'}
        >
          {copyText('features.home.HeroCarousel.8')}
          {site.tagline.toLocaleLowerCase('vi')}
        </h1>
      </header>
    </section>
  )
}
