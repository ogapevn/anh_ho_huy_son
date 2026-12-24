import { useEffect, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { usePageMotion } from './motion-context'

export function Reveal({
  children,
  className,
  as: Element = 'div',
  direction = 'up',
  delay = 0,
  disabled = false,
}: PropsWithChildren<{
  className?: string
  as?: 'div' | 'article'
  direction?: 'up' | 'left' | 'right'
  delay?: number
  disabled?: boolean
}>) {
  const home = usePageMotion()
  const inPageMotion = home !== null
  const ref = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (inPageMotion || disabled || !element || !('IntersectionObserver' in window)) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches) return
    if (element.getBoundingClientRect().top < window.innerHeight) return
    setPending(true)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPending(false)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -40px 0px' },
    )
    observer.observe(element)
    const handlePreference = () => {
      if (preference.matches) {
        setPending(false)
        observer.disconnect()
      }
    }
    preference.addEventListener('change', handlePreference)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', handlePreference)
    }
  }, [inPageMotion, disabled])
  return (
    <Element
      ref={ref}
      className={className}
      data-reveal={disabled ? undefined : direction}
      data-reveal-state={home || disabled ? undefined : pending ? 'pending' : 'visible'}
      data-aos={home?.ready && !home.reducedMotion && !disabled ? `fade-${direction}` : undefined}
      data-aos-delay={home && !disabled ? String(delay) : undefined}
      style={home || disabled ? undefined : { transitionDelay: `${delay}ms` }}
    >
      {children}
    </Element>
  )
}
