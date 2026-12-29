import { editorInstance } from '../../content/editor-instance'
import { useCatalog } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { Link } from 'react-router-dom'
import type { PropsWithChildren } from 'react'
import type { Story } from '../../content/types'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'

export function Picture({
  name,
  alt,
  className = '',
  priority = false,
  sizes = '(max-width: 768px) 90vw, 65vw',
  ...editorAttributes
}: {
  name: string
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
  [key: `data-cms-${string}`]: string | undefined
}) {
  const { imageInfo } = useCatalog()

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
      data-cms-node="components.content.Shared.1"
      data-cms-instance="root"
      data-cms-image-name={name}
      {...editorAttributes}
    />
  )
}

export function ActionLink({
  to,
  children,
  variant = '',
  ...editorAttributes
}: PropsWithChildren<{
  to: string
  variant?: string
  [key: `data-cms-${string}`]: string | undefined
}>) {
  return (
    <Link
      to={to}
      className={`button ${variant}`}
      data-cms-node="components.content.Shared.33"
      data-cms-instance="root"
      {...editorAttributes}
    >
      {children}
      <Icon
        name="arrow"
        width={18}
        data-cms-node="components.content.Shared.2"
        data-cms-instance="root"
      />
    </Link>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  to,
  linkLabel,
}: {
  eyebrow?: string
  title: string
  description?: string
  to?: string
  linkLabel?: string
}) {
  const copyText = useCopy()

  return (
    <Reveal className="section-heading">
      <div data-cms-node="components.content.Shared.6" data-cms-instance="root">
        {eyebrow && (
          <p
            className="eyebrow"
            data-cms-node="components.content.Shared.3"
            data-cms-instance="root"
          >
            {eyebrow}
          </p>
        )}
        <h2 data-cms-node="components.content.Shared.4" data-cms-instance="root">
          {title}
        </h2>
        {description && (
          <p
            className="section-description"
            data-cms-node="components.content.Shared.5"
            data-cms-instance="root"
          >
            {description}
          </p>
        )}
      </div>
      {to && (
        <ActionLink
          to={to}
          variant="outline"
          data-cms-node="components.content.Shared.34"
          data-cms-instance="root"
        >
          {linkLabel ?? copyText('components.content.Shared.1')}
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
  const copyText = useCopy()

  return (
    <section
      className="page-heading"
      data-cms-node="components.content.Shared.17"
      data-cms-instance="root"
    >
      <div
        className="container"
        data-cms-node="components.content.Shared.16"
        data-cms-instance="root"
      >
        <nav
          className="breadcrumb"
          aria-label={copyText('components.content.Shared.3')}
          data-cms-node="components.content.Shared.10"
          data-cms-instance="root"
          data-cms-aria-label={'["copy","components.content.Shared.3"]'}
        >
          <Link
            to={copyText('components.content.Shared.extra1')}
            data-cms-node="components.content.Shared.35"
            data-cms-instance="root"
            data-cms-text={'[["copy","components.content.Shared.2"]]'}
            data-cms-link={'["copy","components.content.Shared.extra1"]'}
          >
            {copyText('components.content.Shared.2')}
          </Link>
          <span data-cms-node="components.content.Shared.7" data-cms-instance="root">
            /
          </span>
          {parent && (
            <>
              <Link
                to={parent.to}
                data-cms-node="components.content.Shared.36"
                data-cms-instance="root"
              >
                {parent.label}
              </Link>
              <span data-cms-node="components.content.Shared.8" data-cms-instance="root">
                /
              </span>
            </>
          )}
          <span
            aria-current="page"
            data-cms-node="components.content.Shared.9"
            data-cms-instance="root"
          >
            {eyebrow || title}
          </span>
        </nav>
        <div
          className="page-heading-content"
          data-cms-node="components.content.Shared.15"
          data-cms-instance="root"
        >
          <div data-cms-node="components.content.Shared.13" data-cms-instance="root">
            {eyebrow && (
              <p
                className="eyebrow"
                data-cms-node="components.content.Shared.11"
                data-cms-instance="root"
              >
                {eyebrow}
              </p>
            )}
            <h1 data-cms-node="components.content.Shared.12" data-cms-instance="root">
              {title}
            </h1>
          </div>
          {description && (
            <p data-cms-node="components.content.Shared.14" data-cms-instance="root">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export function StoryCard({ story, animated = true }: { story: Story; animated?: boolean }) {
  return (
    <Reveal as="article" className="story-card" disabled={!animated}>
      <Link
        to={`/cau-chuyen/${story.slug}`}
        className="image-link"
        data-cms-node="components.content.Shared.37"
        data-cms-instance={editorInstance(story)}
      >
        <Picture
          name={story.image}
          alt={story.title}
          data-cms-node="components.content.Shared.18"
          data-cms-instance={editorInstance(story)}
        />
        <span
          className="image-arrow"
          data-cms-node="components.content.Shared.20"
          data-cms-instance={editorInstance(story)}
        >
          <Icon
            name="arrow"
            data-cms-node="components.content.Shared.19"
            data-cms-instance={editorInstance(story)}
          />
        </span>
      </Link>
      <p
        className="eyebrow"
        data-cms-node="components.content.Shared.21"
        data-cms-instance={editorInstance(story)}
      >
        {story.category}
      </p>
      <h3 data-cms-node="components.content.Shared.22" data-cms-instance={editorInstance(story)}>
        <Link
          to={`/cau-chuyen/${story.slug}`}
          data-cms-node="components.content.Shared.38"
          data-cms-instance={editorInstance(story)}
        >
          {story.title}
        </Link>
      </h3>
      <p data-cms-node="components.content.Shared.23" data-cms-instance={editorInstance(story)}>
        {story.subtitle}
      </p>
    </Reveal>
  )
}

export function PaletteStrip({ codes }: { codes: string[] }) {
  const { colors } = useCatalog()

  return (
    <div
      className="palette-strip"
      data-cms-node="components.content.Shared.27"
      data-cms-instance="root"
    >
      {codes.map((code) => {
        const color = colors.find((item) => item.code === code)
        return (
          color && (
            <Link
              key={code}
              to={`/bang-mau/${code}`}
              title={color.name}
              data-cms-node="components.content.Shared.39"
              data-cms-instance={editorInstance(code)}
            >
              <span
                style={{ backgroundColor: color.hex }}
                data-cms-node="components.content.Shared.24"
                data-cms-instance={editorInstance(code)}
              />
              <strong
                data-cms-node="components.content.Shared.25"
                data-cms-instance={editorInstance(code)}
              >
                {color.name}
              </strong>
              <small
                data-cms-node="components.content.Shared.26"
                data-cms-instance={editorInstance(code)}
              >
                {code}
              </small>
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
  action,
}: PropsWithChildren<{ title: string; to?: string; action?: string }>) {
  const copyText = useCopy()

  return (
    <div
      className="empty-state"
      data-cms-node="components.content.Shared.31"
      data-cms-instance="root"
    >
      <Icon
        name="palette"
        width={44}
        height={44}
        data-cms-node="components.content.Shared.28"
        data-cms-instance="root"
      />
      <h2 data-cms-node="components.content.Shared.29" data-cms-instance="root">
        {title}
      </h2>
      <p data-cms-node="components.content.Shared.30" data-cms-instance="root">
        {children}
      </p>
      {to && (
        <ActionLink to={to} data-cms-node="components.content.Shared.40" data-cms-instance="root">
          {action ?? copyText('components.content.Shared.4')}
        </ActionLink>
      )}
    </div>
  )
}

export function ColorDisclaimer() {
  const copyText = useCopy()

  return (
    <p
      className="fine-print"
      data-cms-node="components.content.Shared.32"
      data-cms-instance="root"
      data-cms-text={'[["copy","components.content.Shared.5"]]'}
    >
      {copyText('components.content.Shared.5')}
    </p>
  )
}
