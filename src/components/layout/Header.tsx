import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { navigation, site } from '../../content/site'
import { usePreferences } from '../../app/preferences-context'
import { Icon } from '../ui/Icon'
import { Modal } from '../ui/Modal'
import { SlidePanel } from '../ui/SlidePanel'
import styles from './Layout.module.css'

export function Logo() {
  return (
    <Link className={styles.logo} to="/" aria-label={`${site.name} — Trang chủ`}>
      <strong>{site.name}</strong>
      <span>SƠN & SẮC MÀU KIẾN TRÚC</span>
    </Link>
  )
}

export function Header() {
  const location = useLocation()
  return <HeaderControls key={location.key} />
}

function HeaderControls() {
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string[]>([])
  const navigate = useNavigate()
  const { favorites } = usePreferences()
  return (
    <>
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Logo />
          <nav className={styles.desktopNav} aria-label="Điều hướng chính">
            {navigation.map((item) => (
              <div className={styles.navGroup} key={item.to}>
                <NavLink to={item.to}>{item.label}</NavLink>
                {item.children && (
                  <div className={styles.submenu}>
                    {item.children.map((child) => (
                      <Link key={child.to} to={child.to}>
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className={styles.actions}>
            <span className={styles.language}>VN</span>
            <button
              className="icon-button"
              type="button"
              aria-label="Tìm kiếm"
              onClick={() => setSearch(true)}
            >
              <Icon name="search" />
            </button>
            <Link
              className={`icon-button ${styles.favorites}`}
              to="/mau-da-luu"
              aria-label={`Màu đã lưu (${favorites.length})`}
            >
              <Icon name="heart" />
              {favorites.length > 0 && <span>{favorites.length}</span>}
            </Link>
            <button
              type="button"
              className={`icon-button ${styles.menuToggle}`}
              aria-label="Mở menu"
              onClick={() => setMenu(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Modal
          title="Khám phá MINOLUX"
          variant="navigation"
          heading={<Logo />}
          onClose={() => setMenu(false)}
        >
          <nav className={styles.mobileNav} aria-label="Điều hướng di động">
            {navigation.map((item) => (
              <div key={item.to}>
                <div className={styles.mobileNavRow}>
                  <NavLink to={item.to}>{item.label}</NavLink>
                  {item.children && (
                    <button
                      type="button"
                      aria-label={`Mở mục ${item.label}`}
                      aria-expanded={expanded.includes(item.to)}
                      aria-controls={`mobile-${item.to.slice(1)}`}
                      onClick={() =>
                        setExpanded((items) =>
                          items.includes(item.to)
                            ? items.filter((value) => value !== item.to)
                            : [...items, item.to],
                        )
                      }
                    >
                      <Icon name="chevron" width={14} height={14} />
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
                      <Link key={child.to} to={child.to}>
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
        <Modal title="Bạn đang tìm kiếm điều gì?" variant="search" onClose={() => setSearch(false)}>
          <form
            className="search-form"
            onSubmit={(event) => {
              event.preventDefault()
              navigate(`/tim-kiem?q=${encodeURIComponent(query.trim())}`)
            }}
          >
            <label className="sr-only" htmlFor="site-search">
              Tìm kiếm nội dung
            </label>
            <div className="search-input-wrapper">
              <Icon name="search" width={16} height={16} />
              <input
                id="site-search"
                autoFocus
                type="search"
                required
                maxLength={150}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nhập từ khoá tìm kiếm…"
              />
              <button className="search-submit" type="submit" aria-label="Tìm kiếm">
                <Icon name="arrow" width={16} height={16} />
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
