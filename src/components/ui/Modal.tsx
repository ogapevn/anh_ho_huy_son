import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PropsWithChildren, ReactNode } from 'react'
import { Icon } from './Icon'
import { swingEasing } from './motion-curves'

export function Modal({
  title,
  onClose,
  children,
  variant = 'default',
  heading,
}: PropsWithChildren<{
  title: string
  onClose: () => void
  variant?: 'default' | 'search' | 'navigation'
  heading?: ReactNode
}>) {
  const ref = useRef<HTMLDialogElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const focusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    const previous = document.activeElement
    const dialog = ref.current
    dialog?.showModal()
    if (variant === 'search') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      focusTimer.current = setTimeout(
        () => dialog?.querySelector<HTMLInputElement>('input[type="search"]')?.focus(),
        reduced ? 0 : 350,
      )
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      clearTimeout(closeTimer.current)
      clearTimeout(focusTimer.current)
      document.body.style.overflow = overflow
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [variant])
  const requestClose = () => {
    if (closeTimer.current !== undefined) return
    setClosing(true)
    clearTimeout(focusTimer.current)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    closeTimer.current = setTimeout(onClose, reduced ? 0 : variant === 'navigation' ? 400 : 350)
  }
  const motionStyle: CSSProperties & { '--motion-swing': string } = {
    '--motion-swing': swingEasing,
  }
  return (
    <dialog
      ref={ref}
      className={`modal modal-${variant}${closing ? ' is-closing' : ''}`}
      style={motionStyle}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div className="modal-heading">
        {heading || <h2>{title}</h2>}
        <button
          className="icon-button"
          type="button"
          onClick={requestClose}
          aria-label="Đóng hộp thoại"
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
