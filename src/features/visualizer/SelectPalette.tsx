import { editorInstance } from '../../content/editor-instance'
import { useCatalog } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { SpaceTemplate } from '../../content/types'
import { usePreferences } from '../../app/preferences-context'
import { ColorDisclaimer, PageHeading, Picture } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { normalizeSearch } from '../../services/storage'
import styles from './Visualizer.module.css'

export function SelectPalette({ space }: { space: SpaceTemplate }) {
  const { colors, findColor } = useCatalog()

  const copyText = useCopy()

  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { favorites } = usePreferences()
  const [selected, setSelected] = useState(() => {
    const initial = params.get('bang-mau')?.split(',') || [
      params.get('mau') || '',
      ...space.zones.map((zone) => zone.initialColor),
    ]
    return [...new Set(initial.filter((code) => Boolean(findColor(code))))].slice(0, 6)
  })
  const [query, setQuery] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const [error, setError] = useState('')
  const visible = colors.filter(
    (color) =>
      (!onlySaved || favorites.includes(color.code)) &&
      normalizeSearch(`${color.name} ${color.code}`).includes(normalizeSearch(query)),
  )
  return (
    <>
      <PageHeading
        title={copyText('features.visualizer.SelectPalette.1')}
        eyebrow={copyText('features.visualizer.SelectPalette.2')}
        parent={{
          label: copyText('features.visualizer.SelectPalette.3'),
          to: copyText('features.visualizer.SelectPalette.extra1'),
        }}
        description={copyText('features.visualizer.SelectPalette.4')}
      />
      <section
        className="section container"
        data-cms-node="features.visualizer.SelectPalette.31"
        data-cms-instance="root"
      >
        <ol
          className={styles.steps}
          data-cms-node="features.visualizer.SelectPalette.4"
          data-cms-instance="root"
        >
          <li data-cms-node="features.visualizer.SelectPalette.1" data-cms-instance="root">
            <Link
              to={copyText('features.visualizer.SelectPalette.extra2')}
              data-cms-node="features.visualizer.SelectPalette.32"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.SelectPalette.5"]]'}
              data-cms-link={'["copy","features.visualizer.SelectPalette.extra2"]'}
            >
              {copyText('features.visualizer.SelectPalette.5')}
            </Link>
          </li>
          <li
            aria-current="step"
            data-cms-node="features.visualizer.SelectPalette.2"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.visualizer.SelectPalette.6"]]'}
          >
            {copyText('features.visualizer.SelectPalette.6')}
          </li>
          <li
            data-cms-node="features.visualizer.SelectPalette.3"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.visualizer.SelectPalette.7"]]'}
          >
            {copyText('features.visualizer.SelectPalette.7')}
          </li>
        </ol>
        <div
          className="editorial-columns"
          data-cms-node="features.visualizer.SelectPalette.30"
          data-cms-instance="root"
        >
          <aside data-cms-node="features.visualizer.SelectPalette.16" data-cms-instance="root">
            <Picture
              name={space.image}
              alt={space.name}
              priority
              data-cms-node="features.visualizer.SelectPalette.5"
              data-cms-instance="root"
            />
            <h2 data-cms-node="features.visualizer.SelectPalette.6" data-cms-instance="root">
              {space.name}
            </h2>
            <p
              className="fine-print"
              data-cms-node="features.visualizer.SelectPalette.7"
              data-cms-instance="root"
              data-cms-text={
                '[["copy","features.visualizer.SelectPalette.8"],["copy","features.visualizer.SelectPalette.9"]]'
              }
            >
              {copyText('features.visualizer.SelectPalette.8')}
              {space.zones.length}
              {copyText('features.visualizer.SelectPalette.9')}
            </p>
            <div
              className="palette-strip"
              data-cms-node="features.visualizer.SelectPalette.11"
              data-cms-instance="root"
            >
              {selected.map((code) => {
                const color = findColor(code)!
                return (
                  <button
                    className={styles.selectedColor}
                    type="button"
                    key={code}
                    onClick={() =>
                      setSelected((current) => current.filter((item) => item !== code))
                    }
                    aria-label={copyText('features.visualizer.SelectPalette.extra3').replaceAll(
                      '{0}',
                      String(color.name),
                    )}
                    data-cms-node="features.visualizer.SelectPalette.10"
                    data-cms-instance={editorInstance(code)}
                  >
                    <span
                      style={{ backgroundColor: color.hex }}
                      data-cms-node="features.visualizer.SelectPalette.8"
                      data-cms-instance={editorInstance(code)}
                    />
                    <small
                      data-cms-node="features.visualizer.SelectPalette.9"
                      data-cms-instance={editorInstance(code)}
                    >
                      {color.code} ×
                    </small>
                  </button>
                )
              })}
            </div>
            <p
              className="fine-print"
              role="status"
              data-cms-node="features.visualizer.SelectPalette.12"
              data-cms-instance="root"
              data-cms-text={
                '[["copy","features.visualizer.SelectPalette.10"],["copy","features.visualizer.SelectPalette.11"]]'
              }
            >
              {copyText('features.visualizer.SelectPalette.10')}
              {selected.length}
              {copyText('features.visualizer.SelectPalette.11')}
            </p>
            {error && (
              <p
                className="error-message"
                role="alert"
                data-cms-node="features.visualizer.SelectPalette.13"
                data-cms-instance="root"
              >
                {error}
              </p>
            )}
            <button
              className="button"
              type="button"
              disabled={!selected.length}
              onClick={() =>
                navigate(
                  `/phoi-mau/khong-gian/${space.id}?bang-mau=${selected.join(',')}&mau=${selected[0]}`,
                )
              }
              data-cms-node="features.visualizer.SelectPalette.15"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.SelectPalette.12"]]'}
            >
              {copyText('features.visualizer.SelectPalette.12')}
              <Icon
                name="arrow"
                width={18}
                data-cms-node="features.visualizer.SelectPalette.14"
                data-cms-instance="root"
              />
            </button>
          </aside>
          <div data-cms-node="features.visualizer.SelectPalette.29" data-cms-instance="root">
            <label
              className="field"
              data-cms-node="features.visualizer.SelectPalette.18"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.SelectPalette.13"]]'}
            >
              {copyText('features.visualizer.SelectPalette.13')}
              <input
                type="search"
                placeholder={copyText('features.visualizer.SelectPalette.14')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                data-cms-node="features.visualizer.SelectPalette.17"
                data-cms-instance="root"
                data-cms-placeholder={'["copy","features.visualizer.SelectPalette.14"]'}
              />
            </label>
            <div
              className="chips tabs"
              data-cms-node="features.visualizer.SelectPalette.21"
              data-cms-instance="root"
            >
              <button
                type="button"
                aria-pressed={!onlySaved}
                onClick={() => setOnlySaved(false)}
                data-cms-node="features.visualizer.SelectPalette.19"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.SelectPalette.15"]]'}
              >
                {copyText('features.visualizer.SelectPalette.15')}
              </button>
              <button
                type="button"
                aria-pressed={onlySaved}
                onClick={() => setOnlySaved(true)}
                data-cms-node="features.visualizer.SelectPalette.20"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.SelectPalette.16"]]'}
              >
                {copyText('features.visualizer.SelectPalette.16')}
                {favorites.length})
              </button>
            </div>
            <div
              className={styles.selectionGrid}
              data-cms-node="features.visualizer.SelectPalette.27"
              data-cms-instance="root"
            >
              {visible.map((color) => (
                <button
                  type="button"
                  key={color.code}
                  aria-pressed={selected.includes(color.code)}
                  aria-label={copyText('features.visualizer.SelectPalette.extra4').replaceAll(
                    '{0}',
                    String(color.name),
                  )}
                  onClick={() => {
                    setError('')
                    if (selected.includes(color.code))
                      setSelected((current) => current.filter((code) => code !== color.code))
                    else if (selected.length < 6) setSelected((current) => [...current, color.code])
                    else setError(copyText('features.visualizer.SelectPalette.17'))
                  }}
                  data-cms-node="features.visualizer.SelectPalette.26"
                  data-cms-instance={editorInstance(color)}
                >
                  <span
                    style={{ backgroundColor: color.hex }}
                    data-cms-node="features.visualizer.SelectPalette.23"
                    data-cms-instance={editorInstance(color)}
                  >
                    {selected.includes(color.code) && (
                      <Icon
                        name="check"
                        width={20}
                        data-cms-node="features.visualizer.SelectPalette.22"
                        data-cms-instance={editorInstance(color)}
                      />
                    )}
                  </span>
                  <strong
                    data-cms-node="features.visualizer.SelectPalette.24"
                    data-cms-instance={editorInstance(color)}
                  >
                    {color.name}
                  </strong>
                  <small
                    data-cms-node="features.visualizer.SelectPalette.25"
                    data-cms-instance={editorInstance(color)}
                  >
                    {color.code}
                  </small>
                </button>
              ))}
            </div>
            {!visible.length && (
              <p
                className="notice-box"
                data-cms-node="features.visualizer.SelectPalette.28"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.SelectPalette.18"]]'}
              >
                {copyText('features.visualizer.SelectPalette.18')}
              </p>
            )}
          </div>
        </div>
        <ColorDisclaimer />
      </section>
    </>
  )
}
