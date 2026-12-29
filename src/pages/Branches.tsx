import { editorInstance } from '../content/editor-instance'
import { useCatalog, useSite } from '../content/content-context'
import { useCopy } from '../content/content-context'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useBranches } from '../features/branches/useBranches'
import { normalizeSearch } from '../services/storage'
import {
  ActionLink,
  EmptyState,
  PageHeading,
  Picture,
  SectionTitle,
} from '../components/content/Shared'
import { Icon } from '../components/ui/Icon'
import { NotFound } from './ContentPages'

export function Branches() {
  const site = useSite()

  const copyText = useCopy()

  const catalog = useBranches()
  const branches = catalog.data
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState('branches')
  const query = params.get('q') || ''
  const province = params.get('tinh') || ''
  const filtered = branches.filter(
    (branch) =>
      (!province || branch.province === province) &&
      normalizeSearch(`${branch.name} ${branch.province}`).includes(normalizeSearch(query)),
  )
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <>
      <PageHeading
        title={copyText('pages.Branches.1')}
        eyebrow={copyText('pages.Branches.2')}
        description={copyText('pages.Branches.3')}
      />
      <section
        className="section container"
        data-cms-node="pages.Branches.29"
        data-cms-instance="root"
      >
        <div className="chips tabs" data-cms-node="pages.Branches.3" data-cms-instance="root">
          <button
            type="button"
            aria-pressed={tab === 'branches'}
            onClick={() => setTab('branches')}
            data-cms-node="pages.Branches.1"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.Branches.4"]]'}
          >
            {copyText('pages.Branches.4')}
          </button>
          <button
            type="button"
            aria-pressed={tab === 'warranty'}
            onClick={() => setTab('warranty')}
            data-cms-node="pages.Branches.2"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.Branches.5"]]'}
          >
            {copyText('pages.Branches.5')}
          </button>
        </div>
        {tab === 'warranty' ? (
          <div className="panel" data-cms-node="pages.Branches.28" data-cms-instance="root">
            <Icon
              name="shield"
              width={40}
              height={40}
              data-cms-node="pages.Branches.25"
              data-cms-instance="root"
            />
            <h2
              data-cms-node="pages.Branches.26"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.20"]]'}
            >
              {copyText('pages.Branches.20')}
            </h2>
            <p
              data-cms-node="pages.Branches.27"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.21"]]'}
            >
              {copyText('pages.Branches.21')}
            </p>
            <ActionLink
              to={copyText('pages.Branches.extra1')}
              data-cms-node="pages.Branches.61"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.22"]]'}
              data-cms-link={'["copy","pages.Branches.extra1"]'}
            >
              {copyText('pages.Branches.22')}
            </ActionLink>
          </div>
        ) : (
          <>
            {!site.apiUrl && (
              <div
                className="notice-box"
                data-cms-node="pages.Branches.4"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.6"]]'}
              >
                {copyText('pages.Branches.6')}
              </div>
            )}
            <div
              className="filter-toolbar"
              data-cms-node="pages.Branches.12"
              data-cms-instance="root"
            >
              <label
                className="field"
                data-cms-node="pages.Branches.6"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.7"]]'}
              >
                {copyText('pages.Branches.7')}
                <input
                  type="search"
                  value={query}
                  placeholder={copyText('pages.Branches.8')}
                  onChange={(event) => update('q', event.target.value)}
                  data-cms-node="pages.Branches.5"
                  data-cms-instance="root"
                  data-cms-placeholder={'["copy","pages.Branches.8"]'}
                />
              </label>
              <label
                className="field"
                data-cms-node="pages.Branches.10"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.9"]]'}
              >
                {copyText('pages.Branches.9')}
                <select
                  value={province}
                  onChange={(event) => update('tinh', event.target.value)}
                  data-cms-node="pages.Branches.9"
                  data-cms-instance="root"
                >
                  <option
                    value=""
                    data-cms-node="pages.Branches.7"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","pages.Branches.10"]]'}
                  >
                    {copyText('pages.Branches.10')}
                  </option>
                  {[...new Set(branches.map((branch) => branch.province))].map((item) => (
                    <option
                      key={item}
                      data-cms-node="pages.Branches.8"
                      data-cms-instance={editorInstance(item)}
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              {(province || query) && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setParams({})}
                  data-cms-node="pages.Branches.11"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","pages.Branches.11"]]'}
                >
                  {copyText('pages.Branches.11')}
                </button>
              )}
            </div>
            <p
              className="muted"
              role="status"
              data-cms-node="pages.Branches.13"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.12"]]'}
            >
              {filtered.length}
              {copyText('pages.Branches.12')}
            </p>
            {catalog.loading ? (
              <p
                role="status"
                data-cms-node="pages.Branches.24"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.19"]]'}
              >
                {copyText('pages.Branches.19')}
              </p>
            ) : catalog.error ? (
              <div
                className="notice-box"
                role="alert"
                data-cms-node="pages.Branches.23"
                data-cms-instance="root"
              >
                <p data-cms-node="pages.Branches.21" data-cms-instance="root">
                  {catalog.error}
                </p>
                <button
                  className="button outline"
                  type="button"
                  onClick={catalog.retry}
                  data-cms-node="pages.Branches.22"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","pages.Branches.18"]]'}
                >
                  {copyText('pages.Branches.18')}
                </button>
              </div>
            ) : filtered.length ? (
              <div
                className="branch-grid"
                data-cms-node="pages.Branches.20"
                data-cms-instance="root"
              >
                {filtered.map((branch) => (
                  <article
                    key={branch.slug}
                    className="branch-card"
                    data-cms-node="pages.Branches.19"
                    data-cms-instance={editorInstance(branch)}
                  >
                    <Link
                      to={`/chi-nhanh/${branch.slug}`}
                      data-cms-node="pages.Branches.58"
                      data-cms-instance={editorInstance(branch)}
                    >
                      <Picture
                        name={branch.image}
                        alt={copyText('pages.Branches.15')}
                        data-cms-node="pages.Branches.14"
                        data-cms-instance={editorInstance(branch)}
                        data-cms-alt={'["copy","pages.Branches.15"]'}
                      />
                    </Link>
                    <div
                      data-cms-node="pages.Branches.18"
                      data-cms-instance={editorInstance(branch)}
                    >
                      <p
                        className="eyebrow"
                        data-cms-node="pages.Branches.15"
                        data-cms-instance={editorInstance(branch)}
                      >
                        {branch.province}
                        {branch.demonstration ? copyText('pages.Branches.16') : ''}
                      </p>
                      <h2
                        data-cms-node="pages.Branches.16"
                        data-cms-instance={editorInstance(branch)}
                      >
                        <Link
                          to={`/chi-nhanh/${branch.slug}`}
                          data-cms-node="pages.Branches.59"
                          data-cms-instance={editorInstance(branch)}
                        >
                          {branch.name}
                        </Link>
                      </h2>
                      <p
                        data-cms-node="pages.Branches.17"
                        data-cms-instance={editorInstance(branch)}
                      >
                        {branch.description}
                      </p>
                      <ActionLink
                        to={`/chi-nhanh/${branch.slug}`}
                        variant="outline"
                        data-cms-node="pages.Branches.60"
                        data-cms-instance={editorInstance(branch)}
                        data-cms-text={'[["copy","pages.Branches.17"]]'}
                      >
                        {copyText('pages.Branches.17')}
                      </ActionLink>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title={copyText('pages.Branches.14')}>
                {copyText('pages.Branches.13')}
              </EmptyState>
            )}
          </>
        )}
      </section>
    </>
  )
}

export function BranchDetail() {
  const { regions } = useCatalog()

  const copyText = useCopy()

  const { slug } = useParams()
  const catalog = useBranches(slug)
  if (catalog.loading)
    return (
      <>
        <PageHeading title={copyText('pages.Branches.23')} />
        <section
          className="section container"
          data-cms-node="pages.Branches.31"
          data-cms-instance="root"
        >
          <p
            role="status"
            data-cms-node="pages.Branches.30"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.Branches.24"]]'}
          >
            {copyText('pages.Branches.24')}
          </p>
        </section>
      </>
    )
  if (catalog.error && catalog.status !== 404)
    return (
      <>
        <PageHeading title={copyText('pages.Branches.25')} />
        <section
          className="section container"
          data-cms-node="pages.Branches.35"
          data-cms-instance="root"
        >
          <div
            className="notice-box"
            role="alert"
            data-cms-node="pages.Branches.34"
            data-cms-instance="root"
          >
            <p data-cms-node="pages.Branches.32" data-cms-instance="root">
              {catalog.error}
            </p>
            <button
              type="button"
              className="button outline"
              onClick={catalog.retry}
              data-cms-node="pages.Branches.33"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.26"]]'}
            >
              {copyText('pages.Branches.26')}
            </button>
          </div>
        </section>
      </>
    )
  const branch = catalog.data.find((item) => item.slug === slug)
  if (!branch) return <NotFound />
  const region = regions.find((item) => item.id === branch.area)!
  return (
    <>
      <PageHeading
        title={copyText('pages.Branches.extra2').replaceAll('{0}', String(branch.name))}
        eyebrow={branch.province}
        parent={{ label: copyText('pages.Branches.27'), to: copyText('pages.Branches.extra3') }}
        description={branch.description}
      />
      <div className="container" data-cms-node="pages.Branches.37" data-cms-instance="root">
        <Picture
          className="wide-hero"
          name={branch.image}
          alt={copyText('pages.Branches.28')}
          priority
          data-cms-node="pages.Branches.36"
          data-cms-instance="root"
          data-cms-alt={'["copy","pages.Branches.28"]'}
        />
      </div>
      <section
        className="section container"
        data-cms-node="pages.Branches.54"
        data-cms-instance="root"
      >
        <div
          className="editorial-columns"
          data-cms-node="pages.Branches.53"
          data-cms-instance="root"
        >
          <div data-cms-node="pages.Branches.42" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="pages.Branches.38"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.29"]]'}
            >
              {copyText('pages.Branches.29')}
            </p>
            <h2 data-cms-node="pages.Branches.39" data-cms-instance="root">
              {region.title}
            </h2>
            <p data-cms-node="pages.Branches.40" data-cms-instance="root">
              {region.climate}
            </p>
            <p data-cms-node="pages.Branches.41" data-cms-instance="root">
              {region.approach}
            </p>
            <ActionLink
              to={`/vung-mien/${region.slug}`}
              variant="outline"
              data-cms-node="pages.Branches.62"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.30"]]'}
            >
              {copyText('pages.Branches.30')}
            </ActionLink>
          </div>
          <aside className="panel" data-cms-node="pages.Branches.52" data-cms-instance="root">
            <Icon
              name="pin"
              width={36}
              height={36}
              className="text-primary"
              data-cms-node="pages.Branches.43"
              data-cms-instance="root"
            />
            <h2
              data-cms-node="pages.Branches.44"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.31"]]'}
            >
              {copyText('pages.Branches.31')}
            </h2>
            {branch.demonstration && (
              <p
                className="notice-box"
                data-cms-node="pages.Branches.45"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.32"]]'}
              >
                {copyText('pages.Branches.32')}
              </p>
            )}
            {branch.address && (
              <p data-cms-node="pages.Branches.46" data-cms-instance="root">
                {branch.address}
              </p>
            )}
            {branch.phone && (
              <p data-cms-node="pages.Branches.48" data-cms-instance="root">
                <a
                  className="text-button"
                  href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}
                  data-cms-node="pages.Branches.47"
                  data-cms-instance="root"
                >
                  {branch.phone}
                </a>
              </p>
            )}
            {branch.hours && (
              <p
                data-cms-node="pages.Branches.49"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.33"]]'}
              >
                {copyText('pages.Branches.33')}
                {branch.hours}
              </p>
            )}
            <div
              className="button-group"
              data-cms-node="pages.Branches.51"
              data-cms-instance="root"
            >
              <ActionLink
                to={`/lien-he?chu-de=${encodeURIComponent(copyText('pages.Branches.extra4').replaceAll('{0}', String(branch.name)))}`}
                data-cms-node="pages.Branches.63"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Branches.34"]]'}
              >
                {copyText('pages.Branches.34')}
              </ActionLink>
              <a
                className="text-button"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address || `${branch.name} ${branch.province}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                data-cms-node="pages.Branches.50"
                data-cms-instance="root"
              >
                {branch.address ? copyText('pages.Branches.36') : copyText('pages.Branches.35')}
              </a>
            </div>
          </aside>
        </div>
      </section>
      <section
        className="section surface"
        data-cms-node="pages.Branches.57"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.Branches.56" data-cms-instance="root">
          <SectionTitle title={copyText('pages.Branches.37')} />
          <div className="grid-three" data-cms-node="pages.Branches.55" data-cms-instance="root">
            <ActionLink
              to={copyText('pages.Branches.extra5')}
              variant="outline"
              data-cms-node="pages.Branches.64"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.38"]]'}
              data-cms-link={'["copy","pages.Branches.extra5"]'}
            >
              {copyText('pages.Branches.38')}
            </ActionLink>
            <ActionLink
              to={copyText('pages.Branches.extra6')}
              variant="outline"
              data-cms-node="pages.Branches.65"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.39"]]'}
              data-cms-link={'["copy","pages.Branches.extra6"]'}
            >
              {copyText('pages.Branches.39')}
            </ActionLink>
            <ActionLink
              to={copyText('pages.Branches.extra7')}
              variant="outline"
              data-cms-node="pages.Branches.66"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Branches.40"]]'}
              data-cms-link={'["copy","pages.Branches.extra7"]'}
            >
              {copyText('pages.Branches.40')}
            </ActionLink>
          </div>
        </div>
      </section>
    </>
  )
}
