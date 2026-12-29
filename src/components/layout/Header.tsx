import { editorInstance } from '../../content/editor-instance'
import { useSite } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { usePreferences } from '../../app/preferences-context'
import { Icon } from '../ui/Icon'
import { Modal } from '../ui/Modal'
import { SlidePanel } from '../ui/SlidePanel'
import styles from './Layout.module.css'

export function Logo() {
  const site = useSite()

  const copyText = useCopy()

  return (
    <Link
      className={styles.logo}
      to={copyText('components.layout.Header.extra1')}
      aria-label={copyText('components.layout.Header.extra2').replaceAll('{0}', String(site.name))}
      data-cms-node="components.layout.Header.29"
      data-cms-instance="root"
      data-cms-link={'["copy","components.layout.Header.extra1"]'}
    >
      <strong data-cms-node="components.layout.Header.1" data-cms-instance="root">
        {site.name}
      </strong>
      <span
        data-cms-node="components.layout.Header.2"
        data-cms-instance="root"
        data-cms-text={'[["copy","components.layout.Header.1"]]'}
      >
        {copyText('components.layout.Header.1')}
      </span>
    </Link>
  )
}

export function Header() {
  const location = useLocation()
  return <HeaderControls key={location.key} />
}

function HeaderControls() {
  const { navigation } = useSite()

  const copyText = useCopy()

  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string[]>([])
  const navigate = useNavigate()
  const { favorites } = usePreferences()
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        data-cms-node="components.layout.Header.3"
        data-cms-instance="root"
        data-cms-text={'[["copy","components.layout.Header.2"]]'}
      >
        {copyText('components.layout.Header.2')}
      </a>
      <header
        className={styles.header}
        data-cms-node="components.layout.Header.16"
        data-cms-instance="root"
      >
        <div
          className={styles.headerInner}
          data-cms-node="components.layout.Header.15"
          data-cms-instance="root"
        >
          <Logo />
          <nav
            className={styles.desktopNav}
            aria-label={copyText('components.layout.Header.3')}
            data-cms-node="components.layout.Header.6"
            data-cms-instance="root"
            data-cms-aria-label={'["copy","components.layout.Header.3"]'}
          >
            {navigation.map((item) => (
              <div
                className={styles.navGroup}
                key={item.to}
                data-cms-node="components.layout.Header.5"
                data-cms-instance={editorInstance(item)}
              >
                <NavLink
                  to={item.to}
                  data-cms-node="components.layout.Header.30"
                  data-cms-instance={editorInstance(item)}
                >
                  {item.label}
                </NavLink>
                {item.children && (
                  <div
                    className={styles.submenu}
                    data-cms-node="components.layout.Header.4"
                    data-cms-instance={editorInstance(item)}
                  >
                    {item.children.map((child) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        data-cms-node="components.layout.Header.31"
                        data-cms-instance={editorInstance(item, child)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div
            className={styles.actions}
            data-cms-node="components.layout.Header.14"
            data-cms-instance="root"
          >
            <span
              className={styles.language}
              data-cms-node="components.layout.Header.7"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Header.4"]]'}
            >
              {copyText('components.layout.Header.4')}
            </span>
            <button
              className="icon-button"
              type="button"
              aria-label={copyText('components.layout.Header.5')}
              onClick={() => setSearch(true)}
              data-cms-node="components.layout.Header.9"
              data-cms-instance="root"
              data-cms-aria-label={'["copy","components.layout.Header.5"]'}
            >
              <Icon
                name="search"
                data-cms-node="components.layout.Header.8"
                data-cms-instance="root"
              />
            </button>
            <Link
              className={`icon-button ${styles.favorites}`}
              to={copyText('components.layout.Header.extra3')}
              aria-label={copyText('components.layout.Header.extra4').replaceAll(
                '{0}',
                String(favorites.length),
              )}
              data-cms-node="components.layout.Header.32"
              data-cms-instance="root"
              data-cms-link={'["copy","components.layout.Header.extra3"]'}
            >
              <Icon
                name="heart"
                data-cms-node="components.layout.Header.10"
                data-cms-instance="root"
              />
              {favorites.length > 0 && (
                <span data-cms-node="components.layout.Header.11" data-cms-instance="root">
                  {favorites.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              className={`icon-button ${styles.menuToggle}`}
              aria-label={copyText('components.layout.Header.6')}
              onClick={() => setMenu(true)}
              data-cms-node="components.layout.Header.13"
              data-cms-instance="root"
              data-cms-aria-label={'["copy","components.layout.Header.6"]'}
            >
              <Icon
                name="menu"
                data-cms-node="components.layout.Header.12"
                data-cms-instance="root"
              />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Modal
          title={copyText('components.layout.Header.8')}
          variant="navigation"
          heading={<Logo />}
          onClose={() => setMenu(false)}
        >
          <nav
            className={styles.mobileNav}
            aria-label={copyText('components.layout.Header.7')}
            data-cms-node="components.layout.Header.21"
            data-cms-instance="root"
            data-cms-aria-label={'["copy","components.layout.Header.7"]'}
          >
            {navigation.map((item) => (
              <div
                key={item.to}
                data-cms-node="components.layout.Header.20"
                data-cms-instance={editorInstance(item)}
              >
                <div
                  className={styles.mobileNavRow}
                  data-cms-node="components.layout.Header.19"
                  data-cms-instance={editorInstance(item)}
                >
                  <NavLink
                    to={item.to}
                    data-cms-node="components.layout.Header.33"
                    data-cms-instance={editorInstance(item)}
                  >
                    {item.label}
                  </NavLink>
                  {item.children && (
                    <button
                      type="button"
                      aria-label={copyText('components.layout.Header.extra5').replaceAll(
                        '{0}',
                        String(item.label),
                      )}
                      aria-expanded={expanded.includes(item.to)}
                      aria-controls={`mobile-${item.to.slice(1)}`}
                      onClick={() =>
                        setExpanded((items) =>
                          items.includes(item.to)
                            ? items.filter((value) => value !== item.to)
                            : [...items, item.to],
                        )
                      }
                      data-cms-node="components.layout.Header.18"
                      data-cms-instance={editorInstance(item)}
                    >
                      <Icon
                        name="chevron"
                        width={14}
                        height={14}
                        data-cms-node="components.layout.Header.17"
                        data-cms-instance={editorInstance(item)}
                      />
                    </button>
                  )}
                </div>
                {item.children && (
                  <SlidePanel
                    id={`mobile-${item.to.slice(1)}`}
                    className={styles.mobileSubmenu}
                    expanded={expanded.includes(item.to)}
                  >
                    {item.children.map((child) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        data-cms-node="components.layout.Header.34"
                        data-cms-instance={editorInstance(item, child)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </SlidePanel>
                )}
              </div>
            ))}
          </nav>
        </Modal>
      )}
      {search && (
        <Modal
          title={copyText('components.layout.Header.12')}
          variant="search"
          onClose={() => setSearch(false)}
        >
          <form
            className="search-form"
            onSubmit={(event) => {
              event.preventDefault()
              navigate(`/tim-kiem?q=${encodeURIComponent(query.trim())}`)
            }}
            data-cms-node="components.layout.Header.28"
            data-cms-instance="root"
          >
            <label
              className="sr-only"
              htmlFor="site-search"
              data-cms-node="components.layout.Header.22"
              data-cms-instance="root"
              data-cms-text={'[["copy","components.layout.Header.9"]]'}
            >
              {copyText('components.layout.Header.9')}
            </label>
            <div
              className="search-input-wrapper"
              data-cms-node="components.layout.Header.27"
              data-cms-instance="root"
            >
              <Icon
                name="search"
                width={16}
                height={16}
                data-cms-node="components.layout.Header.23"
                data-cms-instance="root"
              />
              <input
                id="site-search"
                autoFocus
                type="search"
                required
                maxLength={150}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copyText('components.layout.Header.10')}
                data-cms-node="components.layout.Header.24"
                data-cms-instance="root"
                data-cms-placeholder={'["copy","components.layout.Header.10"]'}
              />
              <button
                className="search-submit"
                type="submit"
                aria-label={copyText('components.layout.Header.11')}
                data-cms-node="components.layout.Header.26"
                data-cms-instance="root"
                data-cms-aria-label={'["copy","components.layout.Header.11"]'}
              >
                <Icon
                  name="arrow"
                  width={16}
                  height={16}
                  data-cms-node="components.layout.Header.25"
                  data-cms-instance="root"
                />
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
