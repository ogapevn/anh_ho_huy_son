import { useCopy } from '../../content/content-context'
import { useEffect, useRef, useState } from 'react'
import { usePageMotion } from '../../components/ui/motion-context'

export function BackgroundVideo({ className }: { className: string }) {
  const copyText = useCopy()

  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const reducedMotion = usePageMotion()?.reducedMotion ?? true
  useEffect(() => {
    if (reducedMotion || failed) video.current?.pause()
  }, [reducedMotion, failed])
  useEffect(() => {
    const element = root.current
    if (!element || reducedMotion || loaded) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLoaded(true)
          observer.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [loaded, reducedMotion])
  return (
    <div
      className={className}
      ref={root}
      aria-hidden="true"
      data-background-video={failed ? 'unavailable' : loaded ? 'loaded' : 'waiting'}
      data-cms-node="features.home.BackgroundVideo.2"
      data-cms-instance="root"
    >
      <video
        ref={video}
        src={
          loaded && !reducedMotion && !failed
            ? copyText('features.home.BackgroundVideo.source')
            : undefined
        }
        autoPlay={!reducedMotion}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        onError={() => {
          setFailed(true)
          console.warn(copyText('features.home.BackgroundVideo.1'))
        }}
        data-cms-node="features.home.BackgroundVideo.1"
        data-cms-instance="root"
      />
    </div>
  )
}
