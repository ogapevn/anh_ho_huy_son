import { useEffect, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import type AOS from 'aos'
import { MotionContext } from '../../components/ui/motion-context'
import { homeMotion } from './motion'
import 'aos/dist/aos.css'
import 'swiper/swiper.css'
import './home-motion.css'

export function HomeMotion({ children }: PropsWithChildren) {
  const [reducedMotion, setReducedMotion] = useState(true)
  const [ready, setReady] = useState(false)
  const engine = useRef<typeof AOS | null>(null)
  useEffect(() => {
    let disposed = false
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    update()
    preference.addEventListener('change', update)
    import('aos')
      .then((module) => {
        if (disposed) return
        engine.current = module.default
        setReady(true)
      })
      .catch((cause: unknown) => {
        if (!disposed) console.warn('Không tải được hiệu ứng cuộn; nội dung vẫn khả dụng.', cause)
      })
    return () => {
      disposed = true
      preference.removeEventListener('change', update)
      // AOS owns one document-level observer/listener set. Reuse it on return
      // visits, and release references to the unmounted homepage elements.
      engine.current?.refreshHard()
    }
  }, [])
  useEffect(() => {
    const aos = engine.current
    if (!ready || !aos) return
    if (reducedMotion || document.documentElement.dataset.homeAosInitialized === 'true') {
      aos.refreshHard()
      return
    }
    document.documentElement.dataset.homeAosInitialized = 'true'
    aos.init({ ...homeMotion.reveal, once: false })
  }, [ready, reducedMotion])
  return (
    <MotionContext.Provider value={{ ready, reducedMotion }}>
      <div className="home-motion">{children}</div>
    </MotionContext.Provider>
  )
}
