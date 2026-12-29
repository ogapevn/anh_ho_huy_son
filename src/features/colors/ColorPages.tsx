import { editorInstance } from '../../content/editor-instance'
import { useCatalog } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { PaintColor } from '../../content/types'
import { usePreferences } from '../../app/preferences-context'
import {
  ActionLink,
  ColorDisclaimer,
  EmptyState,
  PageHeading,
  PaletteStrip,
  Picture,
  SectionTitle,
} from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { NotFound } from '../../pages/ContentPages'
import { filterColors, MAX_COMPARE, parseCompareCodes } from './logic'
import styles from './Colors.module.css'

export function ColorCard({ color }: { color: PaintColor }) {
  const copyText = useCopy()

  const { favorites, toggleFavorite, compare, toggleComparison, ready } = usePreferences()
  const saved = favorites.includes(color.code)
  return (
    <article
      className={styles.card}
      data-cms-node="features.colors.ColorPages.11"
      data-cms-instance="root"
    >
      <div
        className={styles.swatch}
        style={{ backgroundColor: color.hex }}
        data-cms-node="features.colors.ColorPages.3"
        data-cms-instance="root"
      >
        <Link
          to={`/bang-mau/${color.code}`}
          aria-label={copyText('features.colors.ColorPages.extra1').replaceAll(
            '{0}',
            String(color.name),
          )}
          data-cms-node="features.colors.ColorPages.89"
          data-cms-instance="root"
        />
        <button
          className={styles.favorite}
          type="button"
          aria-label={`${saved ? copyText('features.colors.ColorPages.2') : copyText('features.colors.ColorPages.1')} ${color.name}`}
          aria-pressed={saved}
          disabled={!ready}
          onClick={() => toggleFavorite(color.code)}
          data-cms-node="features.colors.ColorPages.2"
          data-cms-instance="root"
        >
          <Icon
            name="heart"
            width={18}
            height={18}
            fill={saved ? 'currentColor' : 'none'}
            data-cms-node="features.colors.ColorPages.1"
            data-cms-instance="root"
          />
        </button>
      </div>
      <div
        className={styles.cardCaption}
        data-cms-node="features.colors.ColorPages.10"
        data-cms-instance="root"
      >
        <div data-cms-node="features.colors.ColorPages.6" data-cms-instance="root">
          <h2 data-cms-node="features.colors.ColorPages.4" data-cms-instance="root">
            <Link
              to={`/bang-mau/${color.code}`}
              data-cms-node="features.colors.ColorPages.90"
              data-cms-instance="root"
            >
              {color.name}
            </Link>
          </h2>
          <span data-cms-node="features.colors.ColorPages.5" data-cms-instance="root">
            {color.code}
          </span>
        </div>
        <label
          className={styles.compareCheck}
          data-cms-node="features.colors.ColorPages.9"
          data-cms-instance="root"
        >
          <input
            type="checkbox"
            checked={compare.includes(color.code)}
            onChange={() => toggleComparison(color.code)}
            aria-label={copyText('features.colors.ColorPages.extra2').replaceAll(
              '{0}',
              String(color.name),
            )}
            data-cms-node="features.colors.ColorPages.7"
            data-cms-instance="root"
          />
          <span
            data-cms-node="features.colors.ColorPages.8"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.3"]]'}
          >
            {copyText('features.colors.ColorPages.3')}
          </span>
        </label>
      </div>
    </article>
  )
}

export function CompareTray() {
  const { findColor } = useCatalog()

  const copyText = useCopy()

  const { compare, toggleComparison, clearComparison } = usePreferences()
  if (!compare.length) return null
  return (
    <aside
      className={styles.compareTray}
      aria-label={copyText('features.colors.ColorPages.7')}
      data-cms-node="features.colors.ColorPages.19"
      data-cms-instance="root"
      data-cms-aria-label={'["copy","features.colors.ColorPages.7"]'}
    >
      <span
        data-cms-node="features.colors.ColorPages.13"
        data-cms-instance="root"
        data-cms-text={'[["copy","features.colors.ColorPages.4"]]'}
      >
        {copyText('features.colors.ColorPages.4')}{' '}
        <strong data-cms-node="features.colors.ColorPages.12" data-cms-instance="root">
          ({compare.length}/{MAX_COMPARE})
        </strong>
      </span>
      <div data-cms-node="features.colors.ColorPages.17" data-cms-instance="root">
        {compare.map((code) => (
          <button
            type="button"
            key={code}
            onClick={() => toggleComparison(code)}
            aria-label={copyText('features.colors.ColorPages.extra3').replaceAll(
              '{0}',
              String(findColor(code)?.name),
            )}
            data-cms-node="features.colors.ColorPages.16"
            data-cms-instance={editorInstance(code)}
          >
            <i
              style={{ backgroundColor: findColor(code)?.hex }}
              data-cms-node="features.colors.ColorPages.14"
              data-cms-instance={editorInstance(code)}
            />
            {findColor(code)?.name}
            <span
              data-cms-node="features.colors.ColorPages.15"
              data-cms-instance={editorInstance(code)}
            >
              ×
            </span>
          </button>
        ))}
      </div>
      <button
        className="text-button"
        type="button"
        onClick={clearComparison}
        data-cms-node="features.colors.ColorPages.18"
        data-cms-instance="root"
        data-cms-text={'[["copy","features.colors.ColorPages.5"]]'}
      >
        {copyText('features.colors.ColorPages.5')}
      </button>
      <ActionLink
        to={`/bang-mau/so-sanh?codes=${compare.join(',')}`}
        data-cms-node="features.colors.ColorPages.91"
        data-cms-instance="root"
        data-cms-text={'[["copy","features.colors.ColorPages.6"]]'}
      >
        {copyText('features.colors.ColorPages.6')}
      </ActionLink>
    </aside>
  )
}

export function ColorList() {
  const { colors, colorGroups, regions } = useCatalog()

  const copyText = useCopy()

  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const group = params.get('nhom') || ''
  const collection = params.get('vung') || ''
  const result = filterColors(colors, query, group, collection)
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <>
      <PageHeading
        title={copyText('features.colors.ColorPages.8')}
        eyebrow={copyText('features.colors.ColorPages.9')}
        description={copyText('features.colors.ColorPages.10')}
      />
      <section
        className="section container"
        data-cms-node="features.colors.ColorPages.40"
        data-cms-instance="root"
      >
        <div
          className={styles.filters}
          data-cms-node="features.colors.ColorPages.29"
          data-cms-instance="root"
        >
          <label
            className="field"
            data-cms-node="features.colors.ColorPages.23"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.11"]]'}
          >
            {copyText('features.colors.ColorPages.11')}
            <div
              className="input-with-icon"
              data-cms-node="features.colors.ColorPages.22"
              data-cms-instance="root"
            >
              <Icon
                name="search"
                width={18}
                data-cms-node="features.colors.ColorPages.20"
                data-cms-instance="root"
              />
              <input
                type="search"
                value={query}
                placeholder={copyText('features.colors.ColorPages.12')}
                onChange={(event) => setFilter('q', event.target.value)}
                maxLength={100}
                data-cms-node="features.colors.ColorPages.21"
                data-cms-instance="root"
                data-cms-placeholder={'["copy","features.colors.ColorPages.12"]'}
              />
            </div>
          </label>
          <div data-cms-node="features.colors.ColorPages.28" data-cms-instance="root">
            <p
              className="field-label"
              data-cms-node="features.colors.ColorPages.24"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.colors.ColorPages.13"]]'}
            >
              {copyText('features.colors.ColorPages.13')}
            </p>
            <div
              className="chips"
              data-cms-node="features.colors.ColorPages.27"
              data-cms-instance="root"
            >
              <button
                type="button"
                aria-pressed={!collection}
                onClick={() => setFilter('vung', '')}
                data-cms-node="features.colors.ColorPages.25"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.colors.ColorPages.14"]]'}
              >
                {copyText('features.colors.ColorPages.14')}
              </button>
              {regions.map((region) => (
                <button
                  type="button"
                  key={region.id}
                  aria-pressed={collection === region.id}
                  onClick={() => setFilter('vung', region.id)}
                  data-cms-node="features.colors.ColorPages.26"
                  data-cms-instance={editorInstance(region)}
                >
                  {region.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div
          className={styles.groupFilter}
          data-cms-node="features.colors.ColorPages.34"
          data-cms-instance="root"
        >
          <span
            className="field-label"
            data-cms-node="features.colors.ColorPages.30"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.15"]]'}
          >
            {copyText('features.colors.ColorPages.15')}
          </span>
          <div
            className="chips"
            data-cms-node="features.colors.ColorPages.33"
            data-cms-instance="root"
          >
            <button
              type="button"
              aria-pressed={!group}
              onClick={() => setFilter('nhom', '')}
              data-cms-node="features.colors.ColorPages.31"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.colors.ColorPages.16"]]'}
            >
              {copyText('features.colors.ColorPages.16')}
            </button>
            {colorGroups.map((item) => (
              <button
                type="button"
                key={item.value}
                aria-pressed={group === item.value}
                onClick={() => setFilter('nhom', item.value)}
                data-cms-node="features.colors.ColorPages.32"
                data-cms-instance={editorInstance(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div
          className={styles.resultCount}
          data-cms-node="features.colors.ColorPages.38"
          data-cms-instance="root"
        >
          <span
            role="status"
            data-cms-node="features.colors.ColorPages.35"
            data-cms-instance="root"
            data-cms-text={
              '[["copy","features.colors.ColorPages.17"],["copy","features.colors.ColorPages.18"]]'
            }
          >
            {copyText('features.colors.ColorPages.17')}
            {result.length}
            {copyText('features.colors.ColorPages.18')}
          </span>
          {(query || group || collection) && (
            <button
              className="text-button"
              type="button"
              onClick={() => setParams({})}
              data-cms-node="features.colors.ColorPages.36"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.colors.ColorPages.19"]]'}
            >
              {copyText('features.colors.ColorPages.19')}
            </button>
          )}
          <Link
            to={copyText('features.colors.ColorPages.extra4')}
            data-cms-node="features.colors.ColorPages.92"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.20"]]'}
            data-cms-link={'["copy","features.colors.ColorPages.extra4"]'}
          >
            <Icon
              name="heart"
              width={16}
              data-cms-node="features.colors.ColorPages.37"
              data-cms-instance="root"
            />
            {copyText('features.colors.ColorPages.20')}
          </Link>
        </div>
        {result.length ? (
          <div
            className={styles.grid}
            data-cms-node="features.colors.ColorPages.39"
            data-cms-instance="root"
          >
            {result.map((color) => (
              <ColorCard color={color} key={color.code} />
            ))}
          </div>
        ) : (
          <EmptyState title={copyText('features.colors.ColorPages.22')}>
            {copyText('features.colors.ColorPages.21')}
          </EmptyState>
        )}
        <ColorDisclaimer />
        <CompareTray />
      </section>
      <section
        className="section surface"
        data-cms-node="features.colors.ColorPages.42"
        data-cms-instance="root"
      >
        <div
          className="container"
          data-cms-node="features.colors.ColorPages.41"
          data-cms-instance="root"
        >
          <SectionTitle
            title={copyText('features.colors.ColorPages.23')}
            description={copyText('features.colors.ColorPages.24')}
            to={copyText('features.colors.ColorPages.extra5')}
            linkLabel={copyText('features.colors.ColorPages.25')}
          />
        </div>
      </section>
    </>
  )
}

export function ColorDetail() {
  const { colors, findColor, regions } = useCatalog()

  const copyText = useCopy()

  const { code } = useParams()
  const color = findColor(code || '')
  const { favorites, toggleFavorite, toggleComparison, compare, notify, ready } = usePreferences()
  if (!color) return <NotFound />
  const saved = favorites.includes(color.code)
  return (
    <>
      <PageHeading
        title={color.name}
        eyebrow={color.code}
        parent={{
          label: copyText('features.colors.ColorPages.26'),
          to: copyText('features.colors.ColorPages.extra6'),
        }}
        description={copyText('features.colors.ColorPages.extra7').replaceAll(
          '{0}',
          String(
            regions.find((region) => region.id === color.collection)?.name.toLocaleLowerCase('vi'),
          ),
        )}
      />
      <section
        className="section container"
        data-cms-node="features.colors.ColorPages.64"
        data-cms-instance="root"
      >
        <div
          className={styles.detailGrid}
          data-cms-node="features.colors.ColorPages.63"
          data-cms-instance="root"
        >
          <div
            className={styles.detailSwatch}
            style={{ backgroundColor: color.hex }}
            aria-label={copyText('features.colors.ColorPages.extra8').replaceAll(
              '{0}',
              String(color.name),
            )}
            data-cms-node="features.colors.ColorPages.43"
            data-cms-instance="root"
          />
          <div data-cms-node="features.colors.ColorPages.62" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="features.colors.ColorPages.44"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.colors.ColorPages.27"]]'}
            >
              {copyText('features.colors.ColorPages.27')}
            </p>
            <h2 data-cms-node="features.colors.ColorPages.45" data-cms-instance="root">
              {color.name}
            </h2>
            <p
              data-cms-node="features.colors.ColorPages.46"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.colors.ColorPages.28"]]'}
            >
              {copyText('features.colors.ColorPages.28')}
            </p>
            <dl
              className="details-list"
              data-cms-node="features.colors.ColorPages.56"
              data-cms-instance="root"
            >
              <div data-cms-node="features.colors.ColorPages.49" data-cms-instance="root">
                <dt
                  data-cms-node="features.colors.ColorPages.47"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.colors.ColorPages.29"]]'}
                >
                  {copyText('features.colors.ColorPages.29')}
                </dt>
                <dd data-cms-node="features.colors.ColorPages.48" data-cms-instance="root">
                  {color.code}
                </dd>
              </div>
              <div data-cms-node="features.colors.ColorPages.52" data-cms-instance="root">
                <dt
                  data-cms-node="features.colors.ColorPages.50"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.colors.ColorPages.30"]]'}
                >
                  {copyText('features.colors.ColorPages.30')}
                </dt>
                <dd data-cms-node="features.colors.ColorPages.51" data-cms-instance="root">
                  {color.hex}
                </dd>
              </div>
              <div data-cms-node="features.colors.ColorPages.55" data-cms-instance="root">
                <dt
                  data-cms-node="features.colors.ColorPages.53"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.colors.ColorPages.31"]]'}
                >
                  {copyText('features.colors.ColorPages.31')}
                </dt>
                <dd data-cms-node="features.colors.ColorPages.54" data-cms-instance="root">
                  {regions.find((region) => region.id === color.collection)?.name}
                </dd>
              </div>
            </dl>
            <div
              className="button-group"
              data-cms-node="features.colors.ColorPages.61"
              data-cms-instance="root"
            >
              <button
                className="button"
                type="button"
                aria-pressed={saved}
                disabled={!ready}
                onClick={() => toggleFavorite(color.code)}
                data-cms-node="features.colors.ColorPages.58"
                data-cms-instance="root"
              >
                <Icon
                  name="heart"
                  width={18}
                  data-cms-node="features.colors.ColorPages.57"
                  data-cms-instance="root"
                />
                {saved
                  ? copyText('features.colors.ColorPages.33')
                  : copyText('features.colors.ColorPages.32')}
              </button>
              <button
                className="button outline"
                type="button"
                aria-pressed={compare.includes(color.code)}
                onClick={() => toggleComparison(color.code)}
                data-cms-node="features.colors.ColorPages.59"
                data-cms-instance="root"
              >
                {compare.includes(color.code)
                  ? copyText('features.colors.ColorPages.35')
                  : copyText('features.colors.ColorPages.34')}
              </button>
              <button
                className="text-button"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(color.code)
                    notify(copyText('features.colors.ColorPages.37'))
                  } catch {
                    notify(copyText('features.colors.ColorPages.38'))
                  }
                }}
                data-cms-node="features.colors.ColorPages.60"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.colors.ColorPages.36"]]'}
              >
                {copyText('features.colors.ColorPages.36')}
              </button>
            </div>
            <ActionLink
              to={`/phoi-mau?mau=${color.code}`}
              variant="gold"
              data-cms-node="features.colors.ColorPages.93"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.colors.ColorPages.39"]]'}
            >
              {copyText('features.colors.ColorPages.39')}
            </ActionLink>
          </div>
        </div>
        <ColorDisclaimer />
        <CompareTray />
      </section>
      <section
        className="section surface"
        data-cms-node="features.colors.ColorPages.66"
        data-cms-instance="root"
      >
        <div
          className="container"
          data-cms-node="features.colors.ColorPages.65"
          data-cms-instance="root"
        >
          <SectionTitle title={copyText('features.colors.ColorPages.40')} />
          <PaletteStrip
            codes={colors
              .filter((item) => item.collection === color.collection && item.code !== color.code)
              .map((item) => item.code)}
          />
        </div>
      </section>
    </>
  )
}

export function CompareColors() {
  const { colors, findColor } = useCatalog()

  const copyText = useCopy()

  const [params, setParams] = useSearchParams()
  const { compare, notify } = usePreferences()
  const codes = params.has('codes') ? parseCompareCodes(params.get('codes'), colors) : compare
  const selected = codes.flatMap((code) => {
    const color = findColor(code)
    return color ? [color] : []
  })
  return (
    <>
      <PageHeading
        title={copyText('features.colors.ColorPages.41')}
        eyebrow={copyText('features.colors.ColorPages.42')}
        parent={{
          label: copyText('features.colors.ColorPages.43'),
          to: copyText('features.colors.ColorPages.extra9'),
        }}
        description={copyText('features.colors.ColorPages.44')}
      />
      <section
        className="section container"
        data-cms-node="features.colors.ColorPages.76"
        data-cms-instance="root"
      >
        {selected.length ? (
          <>
            <div
              className={styles.comparisonGrid}
              style={{
                gridTemplateColumns: `repeat(${Math.max(2, selected.length)}, minmax(0, 1fr))`,
              }}
              data-cms-node="features.colors.ColorPages.73"
              data-cms-instance="root"
            >
              {selected.map((color) => (
                <div
                  key={color.code}
                  data-cms-node="features.colors.ColorPages.72"
                  data-cms-instance={editorInstance(color)}
                >
                  <div
                    className={styles.comparisonSwatch}
                    style={{ backgroundColor: color.hex }}
                    data-cms-node="features.colors.ColorPages.67"
                    data-cms-instance={editorInstance(color)}
                  />
                  <button
                    type="button"
                    className={styles.removeComparison}
                    aria-label={copyText('features.colors.ColorPages.extra11').replaceAll(
                      '{0}',
                      String(color.name),
                    )}
                    onClick={() =>
                      setParams({ codes: codes.filter((code) => code !== color.code).join(',') })
                    }
                    data-cms-node="features.colors.ColorPages.68"
                    data-cms-instance={editorInstance(color)}
                  >
                    ×
                  </button>
                  <h2
                    data-cms-node="features.colors.ColorPages.69"
                    data-cms-instance={editorInstance(color)}
                  >
                    <Link
                      to={`/bang-mau/${color.code}`}
                      data-cms-node="features.colors.ColorPages.94"
                      data-cms-instance={editorInstance(color)}
                    >
                      {color.name}
                    </Link>
                  </h2>
                  <p
                    data-cms-node="features.colors.ColorPages.70"
                    data-cms-instance={editorInstance(color)}
                  >
                    {color.code}
                  </p>
                  <small
                    data-cms-node="features.colors.ColorPages.71"
                    data-cms-instance={editorInstance(color)}
                  >
                    {color.hex}
                  </small>
                </div>
              ))}
            </div>
            <ColorDisclaimer />
            <div
              className="button-group"
              data-cms-node="features.colors.ColorPages.75"
              data-cms-instance="root"
            >
              <ActionLink
                to={copyText('features.colors.ColorPages.extra12')}
                variant="outline"
                data-cms-node="features.colors.ColorPages.95"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.colors.ColorPages.47"]]'}
                data-cms-link={'["copy","features.colors.ColorPages.extra12"]'}
              >
                {copyText('features.colors.ColorPages.47')}
              </ActionLink>
              <button
                type="button"
                className="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `${window.location.origin}/bang-mau/so-sanh?codes=${codes.join(',')}`,
                    )
                    notify(copyText('features.colors.ColorPages.49'))
                  } catch {
                    notify(copyText('features.colors.ColorPages.50'))
                  }
                }}
                data-cms-node="features.colors.ColorPages.74"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.colors.ColorPages.48"]]'}
              >
                {copyText('features.colors.ColorPages.48')}
              </button>
            </div>
          </>
        ) : (
          <EmptyState
            title={copyText('features.colors.ColorPages.46')}
            to={copyText('features.colors.ColorPages.extra10')}
          >
            {copyText('features.colors.ColorPages.45')}
          </EmptyState>
        )}
      </section>
    </>
  )
}

export function SavedColors() {
  const { colors, findSpace } = useCatalog()

  const copyText = useCopy()

  const { favorites, schemes, removeScheme, ready } = usePreferences()
  const [tab, setTab] = useState('colors')
  return (
    <>
      <PageHeading
        title={copyText('features.colors.ColorPages.51')}
        eyebrow={copyText('features.colors.ColorPages.52')}
        description={copyText('features.colors.ColorPages.53')}
      />
      <section
        className="section container"
        data-cms-node="features.colors.ColorPages.88"
        data-cms-instance="root"
      >
        <div
          className="chips tabs"
          data-cms-node="features.colors.ColorPages.79"
          data-cms-instance="root"
        >
          <button
            type="button"
            aria-pressed={tab === 'colors'}
            onClick={() => setTab('colors')}
            data-cms-node="features.colors.ColorPages.77"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.54"]]'}
          >
            {copyText('features.colors.ColorPages.54')}
            {favorites.length})
          </button>
          <button
            type="button"
            aria-pressed={tab === 'schemes'}
            onClick={() => setTab('schemes')}
            data-cms-node="features.colors.ColorPages.78"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.55"]]'}
          >
            {copyText('features.colors.ColorPages.55')}
            {schemes.length})
          </button>
        </div>
        {!ready ? (
          <p
            role="status"
            data-cms-node="features.colors.ColorPages.87"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.colors.ColorPages.63"]]'}
          >
            {copyText('features.colors.ColorPages.63')}
          </p>
        ) : tab === 'colors' ? (
          favorites.length ? (
            <div
              className={styles.grid}
              data-cms-node="features.colors.ColorPages.86"
              data-cms-instance="root"
            >
              {colors
                .filter((color) => favorites.includes(color.code))
                .map((color) => (
                  <ColorCard key={color.code} color={color} />
                ))}
            </div>
          ) : (
            <EmptyState
              title={copyText('features.colors.ColorPages.62')}
              to={copyText('features.colors.ColorPages.extra14')}
            >
              {copyText('features.colors.ColorPages.61')}
            </EmptyState>
          )
        ) : schemes.length ? (
          <div
            className="grid-two"
            data-cms-node="features.colors.ColorPages.85"
            data-cms-instance="root"
          >
            {schemes.map((scheme) => (
              <article
                className="saved-scheme"
                key={scheme.id}
                data-cms-node="features.colors.ColorPages.84"
                data-cms-instance={editorInstance(scheme)}
              >
                <Link
                  to={`/phoi-mau/phuong-an/${scheme.id}`}
                  data-cms-node="features.colors.ColorPages.96"
                  data-cms-instance={editorInstance(scheme)}
                >
                  <Picture
                    name={findSpace(scheme.spaceId)?.image || 'visualizer-villa'}
                    alt={scheme.name}
                    data-cms-node="features.colors.ColorPages.80"
                    data-cms-instance={editorInstance(scheme)}
                  />
                </Link>
                <h2
                  data-cms-node="features.colors.ColorPages.81"
                  data-cms-instance={editorInstance(scheme)}
                >
                  <Link
                    to={`/phoi-mau/phuong-an/${scheme.id}`}
                    data-cms-node="features.colors.ColorPages.97"
                    data-cms-instance={editorInstance(scheme)}
                  >
                    {scheme.name}
                  </Link>
                </h2>
                <PaletteStrip codes={[...new Set(Object.values(scheme.colors))]} />
                <div
                  className="button-group"
                  data-cms-node="features.colors.ColorPages.83"
                  data-cms-instance={editorInstance(scheme)}
                >
                  <ActionLink
                    to={`/phoi-mau/phuong-an/${scheme.id}`}
                    data-cms-node="features.colors.ColorPages.98"
                    data-cms-instance={editorInstance(scheme)}
                    data-cms-text={'[["copy","features.colors.ColorPages.59"]]'}
                  >
                    {copyText('features.colors.ColorPages.59')}
                  </ActionLink>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => removeScheme(scheme.id)}
                    data-cms-node="features.colors.ColorPages.82"
                    data-cms-instance={editorInstance(scheme)}
                    data-cms-text={'[["copy","features.colors.ColorPages.60"]]'}
                  >
                    {copyText('features.colors.ColorPages.60')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title={copyText('features.colors.ColorPages.57')}
            to={copyText('features.colors.ColorPages.extra13')}
            action={copyText('features.colors.ColorPages.58')}
          >
            {copyText('features.colors.ColorPages.56')}
          </EmptyState>
        )}
        <CompareTray />
      </section>
    </>
  )
}
