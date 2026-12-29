import { editorInstance } from '../../content/editor-instance'
import { useSite } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { Link } from 'react-router-dom'
import { Logo } from './Header'
import { Icon } from '../ui/Icon'
import styles from './Layout.module.css'
import { Picture } from '../content/Shared'

export function Footer() {
  const site = useSite()
  const { navigation } = useSite()

  const copyText = useCopy()

  return (
    <footer
      className={styles.footer}
      data-cms-node="components.layout.Footer.27"
      data-cms-instance="root"
    >
      <Picture
        name={copyText('components.layout.Footer.1')}
        alt={copyText('components.layout.Footer.2')}
        sizes="1920px"
        className={styles.footerBackground}
        data-cms-node="components.layout.Footer.1"
        data-cms-instance="root"
        data-cms-image={'["copy","components.layout.Footer.1"]'}
        data-cms-alt={'["copy","components.layout.Footer.2"]'}
      />
      <div
        className="container"
        data-cms-node="components.layout.Footer.26"
        data-cms-instance="root"
      >
        <div
          className={styles.footerCallout}
          data-cms-node="components.layout.Footer.7"
          data-cms-instance="root"
        >
          <div data-cms-node="components.layout.Footer.5" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="components.layout.Footer.2"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.3"]]'}
            >
              {copyText('components.layout.Footer.3')}
            </p>
            <h2
              data-cms-node="components.layout.Footer.4"
              data-cms-instance="root"
              data-cms-text={
                '[["copy","components.layout.Footer.4"],["copy","components.layout.Footer.5"]]'
              }
            >
              {copyText('components.layout.Footer.4')}
              <br data-cms-node="components.layout.Footer.3" data-cms-instance="root" />
              {copyText('components.layout.Footer.5')}
            </h2>
          </div>
          <Link
            to={copyText('components.layout.Footer.extra1')}
            className="button gold"
            data-cms-node="components.layout.Footer.28"
            data-cms-instance="root"
            data-cms-text={'[["copy","components.layout.Footer.6"]]'}
            data-cms-link={'["copy","components.layout.Footer.extra1"]'}
          >
            {copyText('components.layout.Footer.6')}
            <Icon
              name="arrow"
              data-cms-node="components.layout.Footer.6"
              data-cms-instance="root"
            />
          </Link>
        </div>
        <div
          className={styles.footerGrid}
          data-cms-node="components.layout.Footer.22"
          data-cms-instance="root"
        >
          <div data-cms-node="components.layout.Footer.10" data-cms-instance="root">
            <Logo />
            <p data-cms-node="components.layout.Footer.8" data-cms-instance="root">
              {site.tagline}.
            </p>
            <Link
              to={copyText('components.layout.Footer.extra2')}
              className={styles.footerTextLink}
              data-cms-node="components.layout.Footer.29"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.7"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra2"]'}
            >
              {copyText('components.layout.Footer.7')}
              <Icon
                name="arrow"
                width={16}
                data-cms-node="components.layout.Footer.9"
                data-cms-instance="root"
              />
            </Link>
          </div>
          <div data-cms-node="components.layout.Footer.12" data-cms-instance="root">
            <h3
              data-cms-node="components.layout.Footer.11"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.8"]]'}
            >
              {copyText('components.layout.Footer.8')}
            </h3>
            {navigation.slice(0, 4).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                data-cms-node="components.layout.Footer.30"
                data-cms-instance={editorInstance(item)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div data-cms-node="components.layout.Footer.14" data-cms-instance="root">
            <h3
              data-cms-node="components.layout.Footer.13"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.9"]]'}
            >
              {copyText('components.layout.Footer.9')}
            </h3>
            <Link
              to={copyText('components.layout.Footer.extra3')}
              data-cms-node="components.layout.Footer.31"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.10"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra3"]'}
            >
              {copyText('components.layout.Footer.10')}
            </Link>
            <Link
              to={copyText('components.layout.Footer.extra4')}
              data-cms-node="components.layout.Footer.32"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.11"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra4"]'}
            >
              {copyText('components.layout.Footer.11')}
            </Link>
            <Link
              to={copyText('components.layout.Footer.extra5')}
              data-cms-node="components.layout.Footer.33"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.12"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra5"]'}
            >
              {copyText('components.layout.Footer.12')}
            </Link>
            <Link
              to={copyText('components.layout.Footer.extra6')}
              data-cms-node="components.layout.Footer.34"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.13"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra6"]'}
            >
              {copyText('components.layout.Footer.13')}
            </Link>
            <Link
              to={copyText('components.layout.Footer.extra7')}
              data-cms-node="components.layout.Footer.35"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.14"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra7"]'}
            >
              {copyText('components.layout.Footer.14')}
            </Link>
          </div>
          <div data-cms-node="components.layout.Footer.21" data-cms-instance="root">
            <h3
              data-cms-node="components.layout.Footer.15"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.15"]]'}
            >
              {copyText('components.layout.Footer.15')}
            </h3>
            {site.contactAddress && (
              <p data-cms-node="components.layout.Footer.16" data-cms-instance="root">
                {site.contactAddress}
              </p>
            )}
            {site.contactPhone && (
              <a
                href={`tel:${site.contactPhone.replace(/[^+\d]/g, '')}`}
                data-cms-node="components.layout.Footer.17"
                data-cms-instance="root"
              >
                {site.contactPhone}
              </a>
            )}
            {site.contactEmail && (
              <a
                href={`mailto:${site.contactEmail}`}
                data-cms-node="components.layout.Footer.18"
                data-cms-instance="root"
              >
                {site.contactEmail}
              </a>
            )}
            <p
              data-cms-node="components.layout.Footer.19"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.16"]]'}
            >
              {copyText('components.layout.Footer.16')}
            </p>
            <Link
              to={copyText('components.layout.Footer.extra8')}
              data-cms-node="components.layout.Footer.36"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Footer.17"]]'}
              data-cms-link={'["copy","components.layout.Footer.extra8"]'}
            >
              {copyText('components.layout.Footer.17')}
              <Icon
                name="arrow"
                width={16}
                data-cms-node="components.layout.Footer.20"
                data-cms-instance="root"
              />
            </Link>
          </div>
        </div>
        <div
          className={styles.copyright}
          data-cms-node="components.layout.Footer.25"
          data-cms-instance="root"
        >
          <span
            data-cms-node="components.layout.Footer.23"
            data-cms-instance="root"
            data-cms-text={'[["copy","components.layout.Footer.18"]]'}
          >
            {copyText('components.layout.Footer.18')}
            {site.tagline}.
          </span>
          <span
            data-cms-node="components.layout.Footer.24"
            data-cms-instance="root"
            data-cms-text={'[["copy","components.layout.Footer.19"]]'}
          >
            {copyText('components.layout.Footer.19')}
          </span>
        </div>
      </div>
    </footer>
  )
}
