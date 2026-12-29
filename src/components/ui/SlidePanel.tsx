import { useEffect, useLayoutEffect, useRef } from 'react'
import type { PropsWithChildren } from 'react'
import { swingEasing } from './motion-curves'

export function SlidePanel({
  expanded,
  id,
  className,
  children,
}: PropsWithChildren<{ expanded: boolean; id: string; className: string }>) {
  const ref = useRef<HTMLDivElement>(null)
  const animation = useRef<Animation | null>(null)
  useEffect(() => () => animation.current?.cancel(), [])
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const hidden = element.hidden
    const startHeight = hidden ? 0 : element.getBoundingClientRect().height
    const current = getComputedStyle(element)
    const startMargins = hidden ? ['0px', '0px'] : [current.marginTop, current.marginBottom]
    animation.current?.cancel()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || (hidden && !expanded)) {
      element.hidden = !expanded
      return
    }
    element.hidden = false
    const target = element.getBoundingClientRect().height
    const natural = getComputedStyle(element)
    element.style.overflow = 'hidden'
    const transition = element.animate(
      [
        { height: `${startHeight}px`, marginTop: startMargins[0], marginBottom: startMargins[1] },
        {
          height: `${expanded ? target : 0}px`,
          marginTop: expanded ? natural.marginTop : '0px',
          marginBottom: expanded ? natural.marginBottom : '0px',
        },
      ],
      { duration: 400, easing: swingEasing },
    )
    animation.current = transition
    transition.onfinish = () => {
      element.hidden = !expanded
      element.style.overflow = ''
      animation.current = null
    }
  }, [expanded])
  return (
    <div
      ref={ref}
      id={id}
      className={className}
      hidden
      data-cms-node="components.ui.SlidePanel.1"
      data-cms-instance="root"
    >
      {children}
    </div>
  )
}
