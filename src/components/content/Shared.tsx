import { Link } from 'react-router-dom'
import type { PropsWithChildren } from 'react'
import { colors, imageInfo } from '../../content/catalog'
import type { Story } from '../../content/types'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'

export function Picture({
  name,
  alt,
  className = '',
  priority = false,
  sizes = '(max-width: 768px) 90vw, 65vw',
}: {
  name: string
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
}) {
  const info = imageInfo(name)
  return (
    <img
      className={`picture ${className}`}
      src={info.src}
      srcSet={info.srcSet || undefined}
      sizes={sizes}
      alt={alt}
      width={info.width}
      height={info.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  )
}

export function ActionLink({
  to,
  children,
  variant = '',
}: PropsWithChildren<{ to: string; variant?: string }>) {
  return (
    <Link to={to} className={`button ${variant}`}>
      {children}
      <Icon name="arrow" width={18} />
    </Link>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  to,
  linkLabel = 'Khám phá thêm',
}: {
  eyebrow?: string
  title: string
  description?: string
  to?: string
  linkLabel?: string
}) {
  return (
    <Reveal className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {to && (
        <ActionLink to={to} variant="outline">
          {linkLabel}
        </ActionLink>
      )}
    </Reveal>
  )
}

export function PageHeading({
  title,
  description,
  eyebrow,
  parent,
}: {
  title: string
  description?: string
  eyebrow?: string
  parent?: { label: string; to: string }
}) {
  return (
    <section className="page-heading">
      <div className="container">
        <nav className="breadcrumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          {parent && (
            <>
              <Link to={parent.to}>{parent.label}</Link>
              <span>/</span>
            </>
          )}
          <span aria-current="page">{eyebrow || title}</span>
        </nav>
        <div className="page-heading-content">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1>{title}</h1>
          </div>
          {description && <p>{description}</p>}
        </div>
      </div>
    </section>
  )
}

export function StoryCard({ story, animated = true }: { story: Story; animated?: boolean }) {
  return (
    <Reveal as="article" className="story-card" disabled={!animated}>
      <Link to={`/cau-chuyen/${story.slug}`} className="image-link">
        <Picture name={story.image} alt={story.title} />
        <span className="image-arrow">
          <Icon name="arrow" />
        </span>
      </Link>
      <p className="eyebrow">{story.category}</p>
      <h3>
        <Link to={`/cau-chuyen/${story.slug}`}>{story.title}</Link>
      </h3>
      <p>{story.subtitle}</p>
    </Reveal>
  )
}

export function PaletteStrip({ codes }: { codes: string[] }) {
  return (
    <div className="palette-strip">
      {codes.map((code) => {
        const color = colors.find((item) => item.code === code)
        return (
          color && (
            <Link key={code} to={`/bang-mau/${code}`} title={color.name}>
              <span style={{ backgroundColor: color.hex }} />
              <strong>{color.name}</strong>
              <small>{code}</small>
            </Link>
          )
        )
      })}
    </div>
  )
}

export function EmptyState({
  title,
  children,
  to,
  action = 'Khám phá bảng màu',
}: PropsWithChildren<{ title: string; to?: string; action?: string }>) {
  return (
    <div className="empty-state">
      <Icon name="palette" width={44} height={44} />
      <h2>{title}</h2>
      <p>{children}</p>
      {to && <ActionLink to={to}>{action}</ActionLink>}
    </div>
  )
}

export function ColorDisclaimer() {
  return (
    <p className="fine-print">
      Bảng màu tham khảo từ thiết kế. Màu hiển thị có thể khác mẫu thực do màn hình, ánh sáng và bề
      mặt. Vui lòng đối chiếu mẫu màu thực trước thi công.
    </p>
  )
}
