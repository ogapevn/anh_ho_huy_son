import { editorInstance } from '../../content/editor-instance'
import { useCatalog } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { useReducer, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { SavedScheme, SpaceTemplate } from '../../content/types'
import { usePreferences } from '../../app/preferences-context'
import {
  ActionLink,
  ColorDisclaimer,
  EmptyState,
  PageHeading,
  Picture,
} from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { NotFound } from '../../pages/ContentPages'
import { downloadFile } from '../../services/storage'
import { initialHistory, paintReducer } from './history'
import styles from './Visualizer.module.css'
import { SelectPalette } from './SelectPalette'

export function SpaceLibrary() {
  const { findColor, spaces } = useCatalog()

  const copyText = useCopy()

  const [params, setParams] = useSearchParams()
  const category = params.get('loai') || ''
  const color = findColor(params.get('mau') || '')
  const filtered = spaces.filter((space) => !category || space.category === category)
  const updateCategory = (value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set('loai', value)
    else next.delete('loai')
    setParams(next, { replace: true })
  }
  return (
    <>
      <PageHeading
        title={copyText('features.visualizer.Visualizer.1')}
        eyebrow={copyText('features.visualizer.Visualizer.2')}
        description={copyText('features.visualizer.Visualizer.3')}
      />
      <section
        className="section container"
        data-cms-node="features.visualizer.Visualizer.13"
        data-cms-instance="root"
      >
        <div
          className="section-heading"
          data-cms-node="features.visualizer.Visualizer.5"
          data-cms-instance="root"
        >
          <div
            className="chips"
            data-cms-node="features.visualizer.Visualizer.4"
            data-cms-instance="root"
          >
            <button
              type="button"
              aria-pressed={!category}
              onClick={() => updateCategory('')}
              data-cms-node="features.visualizer.Visualizer.1"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.4"]]'}
            >
              {copyText('features.visualizer.Visualizer.4')}
            </button>
            <button
              type="button"
              aria-pressed={category === 'exterior'}
              onClick={() => updateCategory('exterior')}
              data-cms-node="features.visualizer.Visualizer.2"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.5"]]'}
            >
              {copyText('features.visualizer.Visualizer.5')}
            </button>
            <button
              type="button"
              aria-pressed={category === 'interior'}
              onClick={() => updateCategory('interior')}
              data-cms-node="features.visualizer.Visualizer.3"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.6"]]'}
            >
              {copyText('features.visualizer.Visualizer.6')}
            </button>
          </div>
          <Link
            to={copyText('features.visualizer.Visualizer.extra1')}
            className="text-button"
            data-cms-node="features.visualizer.Visualizer.78"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.visualizer.Visualizer.7"]]'}
            data-cms-link={'["copy","features.visualizer.Visualizer.extra1"]'}
          >
            {copyText('features.visualizer.Visualizer.7')}
          </Link>
        </div>
        {color && (
          <p
            className="notice-box"
            data-cms-node="features.visualizer.Visualizer.7"
            data-cms-instance="root"
            data-cms-text={
              '[["copy","features.visualizer.Visualizer.8"],["copy","features.visualizer.Visualizer.9"]]'
            }
          >
            {copyText('features.visualizer.Visualizer.8')}{' '}
            <strong data-cms-node="features.visualizer.Visualizer.6" data-cms-instance="root">
              {color.name} — {color.code}
            </strong>
            {copyText('features.visualizer.Visualizer.9')}
          </p>
        )}
        {filtered.length ? (
          <div
            className="grid-two"
            data-cms-node="features.visualizer.Visualizer.12"
            data-cms-instance="root"
          >
            {filtered.map((space) => (
              <article
                className="space-card"
                key={space.id}
                data-cms-node="features.visualizer.Visualizer.11"
                data-cms-instance={editorInstance(space)}
              >
                <Link
                  to={`/phoi-mau/khong-gian/${space.id}?buoc=chon-mau${color ? `&mau=${color.code}` : ''}`}
                  className="image-link"
                  data-cms-node="features.visualizer.Visualizer.79"
                  data-cms-instance={editorInstance(space)}
                >
                  <Picture
                    name={space.image}
                    alt={space.name}
                    data-cms-node="features.visualizer.Visualizer.8"
                    data-cms-instance={editorInstance(space)}
                  />
                </Link>
                <p
                  className="eyebrow"
                  data-cms-node="features.visualizer.Visualizer.9"
                  data-cms-instance={editorInstance(space)}
                  data-cms-text={'[["copy","features.visualizer.Visualizer.14"]]'}
                >
                  {space.category === 'exterior'
                    ? copyText('features.visualizer.Visualizer.13')
                    : copyText('features.visualizer.Visualizer.12')}{' '}
                  · {space.zones.length} {copyText('features.visualizer.Visualizer.14')}
                </p>
                <h2
                  data-cms-node="features.visualizer.Visualizer.10"
                  data-cms-instance={editorInstance(space)}
                >
                  {space.name}
                </h2>
                <ActionLink
                  to={`/phoi-mau/khong-gian/${space.id}?buoc=chon-mau${color ? `&mau=${color.code}` : ''}`}
                  variant="outline"
                  data-cms-node="features.visualizer.Visualizer.80"
                  data-cms-instance={editorInstance(space)}
                  data-cms-text={'[["copy","features.visualizer.Visualizer.15"]]'}
                >
                  {copyText('features.visualizer.Visualizer.15')}
                </ActionLink>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title={copyText('features.visualizer.Visualizer.11')}>
            {copyText('features.visualizer.Visualizer.10')}
          </EmptyState>
        )}
        <ColorDisclaimer />
      </section>
    </>
  )
}

export function VisualizerRoute() {
  const { findColor, findSpace } = useCatalog()

  const { id } = useParams()
  const [params] = useSearchParams()
  const space = findSpace(id || '')
  if (!space) return <NotFound />
  if (params.get('buoc') === 'chon-mau') return <SelectPalette key={space.id} space={space} />
  const paletteCodes = [
    ...new Set(
      (params.get('bang-mau') || '').split(',').filter((code) => Boolean(findColor(code))),
    ),
  ].slice(0, 6)
  return (
    <Editor
      key={`${space.id}-${paletteCodes.join(',')}`}
      space={space}
      initialCode={params.get('mau') || undefined}
      paletteCodes={paletteCodes}
    />
  )
}

export function SavedSchemeRoute() {
  const { findSpace } = useCatalog()

  const copyText = useCopy()

  const { id } = useParams()
  const { schemes, ready } = usePreferences()
  if (!ready)
    return (
      <section
        className="section container"
        data-cms-node="features.visualizer.Visualizer.15"
        data-cms-instance="root"
      >
        <p
          role="status"
          data-cms-node="features.visualizer.Visualizer.14"
          data-cms-instance="root"
          data-cms-text={'[["copy","features.visualizer.Visualizer.16"]]'}
        >
          {copyText('features.visualizer.Visualizer.16')}
        </p>
      </section>
    )
  const scheme = schemes.find((item) => item.id === id)
  const space = scheme && findSpace(scheme.spaceId)
  if (!scheme || !space)
    return (
      <section
        className="section container"
        data-cms-node="features.visualizer.Visualizer.16"
        data-cms-instance="root"
      >
        <EmptyState
          title={copyText('features.visualizer.Visualizer.18')}
          to={copyText('features.visualizer.Visualizer.extra2')}
          action={copyText('features.visualizer.Visualizer.19')}
        >
          {copyText('features.visualizer.Visualizer.17')}
        </EmptyState>
      </section>
    )
  return <Editor key={scheme.id} space={space} saved={scheme} />
}

function Editor({
  space,
  saved,
  initialCode,
  paletteCodes = [],
}: {
  space: SpaceTemplate
  saved?: SavedScheme
  initialCode?: string
  paletteCodes?: string[]
}) {
  const { colors, findColor, imageUrl } = useCatalog()

  const copyText = useCopy()

  const defaults = Object.fromEntries(space.zones.map((zone) => [zone.id, zone.initialColor]))
  const startColors = saved?.colors || {
    ...Object.fromEntries(
      space.zones.map((zone, index) => [
        zone.id,
        paletteCodes[index % paletteCodes.length] || zone.initialColor,
      ]),
    ),
    ...(initialCode && findColor(initialCode) ? { [space.zones[0].id]: initialCode } : {}),
  }
  const [history, dispatch] = useReducer(paintReducer, startColors, initialHistory)
  const [zone, setZone] = useState(space.zones[0].id)
  const [compare, setCompare] = useState(false)
  const [reveal, setReveal] = useState(50)
  const [zoom, setZoom] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState(saved?.name || space.name)
  const [exporting, setExporting] = useState(false)
  const [showAll, setShowAll] = useState(!paletteCodes.length)
  const { saveScheme, favorites, notify, ready } = usePreferences()
  const navigate = useNavigate()
  const imageRef = useRef<HTMLImageElement>(null)
  const palette = colors
    .filter((color) => showAll || paletteCodes.includes(color.code))
    .sort((a, b) => Number(favorites.includes(b.code)) - Number(favorites.includes(a.code)))
  const selectedZone = space.zones.find((item) => item.id === zone)!
  const stage = (large = false) => (
    <div
      className={styles.stage}
      style={{ aspectRatio: `${space.width}/${space.height}` }}
      data-cms-node="features.visualizer.Visualizer.26"
      data-cms-instance="root"
    >
      <img
        ref={large ? undefined : imageRef}
        src={imageUrl(space.image)}
        alt={space.name}
        width={space.width}
        height={space.height}
        data-cms-node="features.visualizer.Visualizer.17"
        data-cms-instance="root"
      />
      <svg
        className={styles.overlay}
        viewBox={`0 0 ${space.width} ${space.height}`}
        role="group"
        aria-label={copyText('features.visualizer.Visualizer.20')}
        style={compare ? { clipPath: `inset(0 ${100 - reveal}% 0 0)` } : undefined}
        data-cms-node="features.visualizer.Visualizer.21"
        data-cms-instance="root"
        data-cms-aria-label={'["copy","features.visualizer.Visualizer.20"]'}
      >
        {space.zones.map((item) => (
          <g
            key={item.id}
            data-cms-node="features.visualizer.Visualizer.20"
            data-cms-instance={editorInstance(item)}
          >
            <path
              d={item.path}
              fill={findColor(history.present[item.id])?.hex}
              fillRule="evenodd"
              style={{ mixBlendMode: 'multiply', opacity: 0.74 }}
              role="button"
              tabIndex={0}
              aria-label={copyText('features.visualizer.Visualizer.extra3').replaceAll(
                '{0}',
                String(item.name),
              )}
              aria-pressed={zone === item.id}
              onClick={() => setZone(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setZone(item.id)
                }
              }}
              data-cms-node="features.visualizer.Visualizer.18"
              data-cms-instance={editorInstance(item)}
            />
            <path
              d={item.path}
              className={styles.zoneOutline}
              fill="none"
              stroke={zone === item.id ? '#d21921' : 'transparent'}
              strokeWidth="1.5"
              strokeDasharray="4 3"
              pointerEvents="none"
              data-cms-node="features.visualizer.Visualizer.19"
              data-cms-instance={editorInstance(item)}
            />
          </g>
        ))}
      </svg>
      {compare && (
        <>
          <span
            className={styles.beforeLabel}
            data-cms-node="features.visualizer.Visualizer.22"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.visualizer.Visualizer.21"]]'}
          >
            {copyText('features.visualizer.Visualizer.21')}
          </span>
          <span
            className={styles.afterLabel}
            data-cms-node="features.visualizer.Visualizer.23"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.visualizer.Visualizer.22"]]'}
          >
            {copyText('features.visualizer.Visualizer.22')}
          </span>
          <span
            className={styles.splitLine}
            style={{ left: `${reveal}%` }}
            data-cms-node="features.visualizer.Visualizer.25"
            data-cms-instance="root"
          >
            <span data-cms-node="features.visualizer.Visualizer.24" data-cms-instance="root">
              ↔
            </span>
          </span>
        </>
      )}
    </div>
  )
  const exportImage = async () => {
    setExporting(true)
    try {
      const image = imageRef.current
      if (!image || !image.complete || !image.naturalWidth)
        throw new Error(copyText('features.visualizer.Visualizer.23'))
      const canvas = document.createElement('canvas')
      canvas.width = space.width
      canvas.height = space.height
      const context = canvas.getContext('2d')
      if (!context) throw new Error(copyText('features.visualizer.Visualizer.24'))
      context.drawImage(image, 0, 0, space.width, space.height)
      context.globalCompositeOperation = 'multiply'
      context.globalAlpha = 0.74
      for (const item of space.zones) {
        context.fillStyle = findColor(history.present[item.id])?.hex || '#ffffff'
        context.fill(new Path2D(item.path), 'evenodd')
      }
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) =>
            value
              ? resolve(value)
              : reject(new Error(copyText('features.visualizer.Visualizer.25'))),
          'image/png',
        ),
      )
      downloadFile(`minolux-${space.id}.png`, blob)
      notify(copyText('features.visualizer.Visualizer.26'))
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : copyText('features.visualizer.Visualizer.27'))
    } finally {
      setExporting(false)
    }
  }
  return (
    <>
      <PageHeading
        title={saved ? saved.name : copyText('features.visualizer.Visualizer.28')}
        eyebrow={copyText('features.visualizer.Visualizer.29')}
        parent={{
          label: copyText('features.visualizer.Visualizer.30'),
          to: copyText('features.visualizer.Visualizer.extra4'),
        }}
        description={copyText('features.visualizer.Visualizer.31')}
      />
      <section
        className="section container"
        data-cms-node="features.visualizer.Visualizer.72"
        data-cms-instance="root"
      >
        <ol
          className={styles.steps}
          data-cms-node="features.visualizer.Visualizer.30"
          data-cms-instance="root"
        >
          <li data-cms-node="features.visualizer.Visualizer.27" data-cms-instance="root">
            <Link
              to={copyText('features.visualizer.Visualizer.extra5')}
              data-cms-node="features.visualizer.Visualizer.81"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.32"]]'}
              data-cms-link={'["copy","features.visualizer.Visualizer.extra5"]'}
            >
              {copyText('features.visualizer.Visualizer.32')}
            </Link>
          </li>
          <li data-cms-node="features.visualizer.Visualizer.28" data-cms-instance="root">
            <Link
              to={`/phoi-mau/khong-gian/${space.id}?buoc=chon-mau&bang-mau=${Object.values(history.present).join(',')}`}
              data-cms-node="features.visualizer.Visualizer.82"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.33"]]'}
            >
              {copyText('features.visualizer.Visualizer.33')}
            </Link>
          </li>
          <li
            aria-current="step"
            data-cms-node="features.visualizer.Visualizer.29"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.visualizer.Visualizer.34"]]'}
          >
            {copyText('features.visualizer.Visualizer.34')}
          </li>
        </ol>
        <div
          className={styles.editor}
          data-cms-node="features.visualizer.Visualizer.71"
          data-cms-instance="root"
        >
          <div data-cms-node="features.visualizer.Visualizer.51" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="features.visualizer.Visualizer.31"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.35"]]'}
            >
              {space.name}
              {copyText('features.visualizer.Visualizer.35')}
              {selectedZone.name}
            </p>
            <div
              className={styles.toolbar}
              data-cms-node="features.visualizer.Visualizer.37"
              data-cms-instance="root"
            >
              <button
                type="button"
                disabled={!history.past.length}
                onClick={() => dispatch({ type: 'undo' })}
                data-cms-node="features.visualizer.Visualizer.32"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.36"]]'}
              >
                {copyText('features.visualizer.Visualizer.36')}
              </button>
              <button
                type="button"
                disabled={!history.future.length}
                onClick={() => dispatch({ type: 'redo' })}
                data-cms-node="features.visualizer.Visualizer.33"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.37"]]'}
              >
                {copyText('features.visualizer.Visualizer.37')}
              </button>
              <button
                type="button"
                aria-pressed={compare}
                onClick={() => setCompare(!compare)}
                data-cms-node="features.visualizer.Visualizer.34"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.38"]]'}
              >
                {copyText('features.visualizer.Visualizer.38')}
              </button>
              <button
                type="button"
                onClick={() => setZoom(true)}
                data-cms-node="features.visualizer.Visualizer.35"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.39"]]'}
              >
                {copyText('features.visualizer.Visualizer.39')}
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'reset', colors: defaults })}
                data-cms-node="features.visualizer.Visualizer.36"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.40"]]'}
              >
                {copyText('features.visualizer.Visualizer.40')}
              </button>
            </div>
            {stage()}
            {compare && (
              <label
                className={styles.rangeLabel}
                data-cms-node="features.visualizer.Visualizer.39"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.41"]]'}
              >
                {copyText('features.visualizer.Visualizer.41')}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={reveal}
                  onChange={(event) => setReveal(Number(event.target.value))}
                  data-cms-node="features.visualizer.Visualizer.38"
                  data-cms-instance="root"
                />
              </label>
            )}
            <ColorDisclaimer />
            <div
              className={styles.assignments}
              data-cms-node="features.visualizer.Visualizer.46"
              data-cms-instance="root"
            >
              <h3
                data-cms-node="features.visualizer.Visualizer.40"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.visualizer.Visualizer.42"]]'}
              >
                {copyText('features.visualizer.Visualizer.42')}
              </h3>
              {space.zones.map((item) => (
                <div
                  key={item.id}
                  data-cms-node="features.visualizer.Visualizer.45"
                  data-cms-instance={editorInstance(item)}
                >
                  <span
                    data-cms-node="features.visualizer.Visualizer.41"
                    data-cms-instance={editorInstance(item)}
                  >
                    {item.name}
                  </span>
                  <strong
                    data-cms-node="features.visualizer.Visualizer.44"
                    data-cms-instance={editorInstance(item)}
                  >
                    <i
                      style={{ backgroundColor: findColor(history.present[item.id])?.hex }}
                      data-cms-node="features.visualizer.Visualizer.42"
                      data-cms-instance={editorInstance(item)}
                    />
                    {findColor(history.present[item.id])?.name}
                    <small
                      data-cms-node="features.visualizer.Visualizer.43"
                      data-cms-instance={editorInstance(item)}
                    >
                      {history.present[item.id]}
                    </small>
                  </strong>
                </div>
              ))}
            </div>
            <div
              className="button-group"
              data-cms-node="features.visualizer.Visualizer.50"
              data-cms-instance="root"
            >
              <button
                type="button"
                className="button outline"
                onClick={() => void exportImage()}
                disabled={exporting}
                data-cms-node="features.visualizer.Visualizer.48"
                data-cms-instance="root"
              >
                <Icon
                  name="download"
                  width={18}
                  data-cms-node="features.visualizer.Visualizer.47"
                  data-cms-instance="root"
                />
                {exporting
                  ? copyText('features.visualizer.Visualizer.44')
                  : copyText('features.visualizer.Visualizer.43')}
              </button>
              {saved && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() =>
                    downloadFile(
                      `${saved.id}.json`,
                      JSON.stringify({ ...saved, colors: history.present }, null, 2),
                    )
                  }
                  data-cms-node="features.visualizer.Visualizer.49"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.visualizer.Visualizer.45"]]'}
                >
                  {copyText('features.visualizer.Visualizer.45')}
                </button>
              )}
            </div>
          </div>
          <aside
            className={styles.panel}
            data-cms-node="features.visualizer.Visualizer.70"
            data-cms-instance="root"
          >
            <h2
              data-cms-node="features.visualizer.Visualizer.52"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.46"]]'}
            >
              {copyText('features.visualizer.Visualizer.46')}
            </h2>
            <div
              className={styles.zones}
              data-cms-node="features.visualizer.Visualizer.58"
              data-cms-instance="root"
            >
              {space.zones.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={zone === item.id}
                  onClick={() => setZone(item.id)}
                  data-cms-node="features.visualizer.Visualizer.57"
                  data-cms-instance={editorInstance(item)}
                >
                  <i
                    style={{ backgroundColor: findColor(history.present[item.id])?.hex }}
                    data-cms-node="features.visualizer.Visualizer.53"
                    data-cms-instance={editorInstance(item)}
                  />
                  <span
                    data-cms-node="features.visualizer.Visualizer.55"
                    data-cms-instance={editorInstance(item)}
                  >
                    {item.name}
                    <small
                      data-cms-node="features.visualizer.Visualizer.54"
                      data-cms-instance={editorInstance(item)}
                    >
                      {findColor(history.present[item.id])?.name}
                    </small>
                  </span>
                  {zone === item.id && (
                    <Icon
                      name="check"
                      width={18}
                      data-cms-node="features.visualizer.Visualizer.56"
                      data-cms-instance={editorInstance(item)}
                    />
                  )}
                </button>
              ))}
            </div>
            <h3
              data-cms-node="features.visualizer.Visualizer.59"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.47"]]'}
            >
              {copyText('features.visualizer.Visualizer.47')}
            </h3>
            {paletteCodes.length > 0 && (
              <button
                className="text-button"
                type="button"
                onClick={() => setShowAll(!showAll)}
                data-cms-node="features.visualizer.Visualizer.60"
                data-cms-instance="root"
              >
                {showAll
                  ? copyText('features.visualizer.Visualizer.49')
                  : copyText('features.visualizer.Visualizer.48')}
              </button>
            )}
            <p
              className="fine-print"
              data-cms-node="features.visualizer.Visualizer.62"
              data-cms-instance="root"
              data-cms-text={
                '[["copy","features.visualizer.Visualizer.50"],["copy","features.visualizer.Visualizer.51"]]'
              }
            >
              {copyText('features.visualizer.Visualizer.50')}{' '}
              <strong data-cms-node="features.visualizer.Visualizer.61" data-cms-instance="root">
                {selectedZone.name.toLocaleLowerCase('vi')}
              </strong>
              {copyText('features.visualizer.Visualizer.51')}
            </p>
            <div
              className={styles.palette}
              data-cms-node="features.visualizer.Visualizer.68"
              data-cms-instance="root"
            >
              {palette.map((color) => (
                <button
                  type="button"
                  key={color.code}
                  aria-label={copyText('features.visualizer.Visualizer.extra6').replaceAll(
                    '{0}',
                    String(color.name),
                  )}
                  aria-pressed={history.present[zone] === color.code}
                  onClick={() => dispatch({ type: 'paint', zone, color: color.code })}
                  data-cms-node="features.visualizer.Visualizer.67"
                  data-cms-instance={editorInstance(color)}
                >
                  <span
                    style={{ backgroundColor: color.hex }}
                    data-cms-node="features.visualizer.Visualizer.64"
                    data-cms-instance={editorInstance(color)}
                  >
                    {history.present[zone] === color.code && (
                      <Icon
                        name="check"
                        width={18}
                        data-cms-node="features.visualizer.Visualizer.63"
                        data-cms-instance={editorInstance(color)}
                      />
                    )}
                  </span>
                  <strong
                    data-cms-node="features.visualizer.Visualizer.65"
                    data-cms-instance={editorInstance(color)}
                  >
                    {color.name}
                  </strong>
                  <small
                    data-cms-node="features.visualizer.Visualizer.66"
                    data-cms-instance={editorInstance(color)}
                  >
                    {color.code}
                  </small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button"
              disabled={!ready}
              onClick={() => setSaving(true)}
              data-cms-node="features.visualizer.Visualizer.69"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.52"]]'}
            >
              {copyText('features.visualizer.Visualizer.52')}
            </button>
            <ActionLink
              to={copyText('features.visualizer.Visualizer.extra7')}
              variant="outline"
              data-cms-node="features.visualizer.Visualizer.83"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.53"]]'}
              data-cms-link={'["copy","features.visualizer.Visualizer.extra7"]'}
            >
              {copyText('features.visualizer.Visualizer.53')}
            </ActionLink>
          </aside>
        </div>
      </section>
      {zoom && (
        <Modal title={space.name} onClose={() => setZoom(false)}>
          {stage(true)}
          <ColorDisclaimer />
        </Modal>
      )}
      {saving && (
        <Modal
          title={copyText('features.visualizer.Visualizer.57')}
          onClose={() => setSaving(false)}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = name.trim()
              if (!trimmed) return
              const scheme: SavedScheme = {
                id: saved?.id || `scheme-${crypto.randomUUID()}`,
                name: trimmed,
                spaceId: space.id,
                colors: { ...history.present },
                createdAt: saved?.createdAt || new Date().toISOString(),
              }
              saveScheme(scheme)
              setSaving(false)
              navigate(`/phoi-mau/phuong-an/${scheme.id}`)
            }}
            data-cms-node="features.visualizer.Visualizer.77"
            data-cms-instance="root"
          >
            <label
              className="field"
              data-cms-node="features.visualizer.Visualizer.74"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.54"]]'}
            >
              {copyText('features.visualizer.Visualizer.54')}
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
                data-cms-node="features.visualizer.Visualizer.73"
                data-cms-instance="root"
              />
            </label>
            <p
              className="fine-print"
              data-cms-node="features.visualizer.Visualizer.75"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.55"]]'}
            >
              {copyText('features.visualizer.Visualizer.55')}
            </p>
            <button
              type="submit"
              className="button"
              data-cms-node="features.visualizer.Visualizer.76"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.visualizer.Visualizer.56"]]'}
            >
              {copyText('features.visualizer.Visualizer.56')}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
