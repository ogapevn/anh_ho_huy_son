import type { SwiperOptions } from 'swiper/types'

// Verified against KOVA's running homepage and public theme on 2026-12-24.
// Keep timings explicit: the autoplay delay starts again AFTER the slide transition.
export const homeMotion = {
  reveal: {
    duration: 1300,
    easing: 'ease-in-out',
    offset: 120,
    throttleDelay: 99,
    debounceDelay: 50,
  },
  banner: { duration: 1500, delay: 5000, itemDuration: 300, backgroundDuration: 600 },
  cards: { duration: 1000, productsDelay: 3000, storiesDelay: 4000 },
  hover: { duration: 300, easing: 'ease-in-out', scale: 1.05 },
} as const

export const bannerAutoplay = {
  delay: homeMotion.banner.delay,
  disableOnInteraction: false,
  waitForTransition: true,
  pauseOnMouseEnter: false,
}

export const bannerOptions: SwiperOptions = {
  slidesPerView: 1.25,
  spaceBetween: 12,
  speed: homeMotion.banner.duration,
  loop: true,
  breakpoints: { 1024: { slidesPerView: 'auto', spaceBetween: 24 } },
  autoplay: bannerAutoplay,
  slideToClickedSlide: true,
}

export function getTextTone(hex: string): 'light' | 'dark' {
  const channels = hex.replace('#', '').match(/.{2}/g)
  if (!channels || channels.length !== 3) return 'dark'
  const [r, g, b] = channels.map((value) => {
    const channel = Number.parseInt(value, 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? 'dark' : 'light'
}
