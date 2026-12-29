import { editorInstance } from '../content/editor-instance'
import { useCatalog, useSite } from '../content/content-context'
import { useCopy } from '../content/content-context'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { normalizeSearch } from '../services/storage'
import {
  ActionLink,
  EmptyState,
  PageHeading,
  PaletteStrip,
  Picture,
  SectionTitle,
  StoryCard,
} from '../components/content/Shared'
import { Icon } from '../components/ui/Icon'

export function RegionIndex() {
  const { regions } = useCatalog()

  const copyText = useCopy()

  return (
    <>
      <PageHeading
        title={copyText('pages.ContentPages.1')}
        eyebrow={copyText('pages.ContentPages.2')}
        description={copyText('pages.ContentPages.3')}
      />
      <section
        className="section container"
        data-cms-node="pages.ContentPages.7"
        data-cms-instance="root"
      >
        <div className="grid-three" data-cms-node="pages.ContentPages.6" data-cms-instance="root">
          {regions.map((region, index) => (
            <article
              className="story-card"
              key={region.id}
              data-cms-node="pages.ContentPages.5"
              data-cms-instance={editorInstance(region)}
            >
              <Link
                to={`/vung-mien/${region.slug}`}
                className="image-link"
                data-cms-node="pages.ContentPages.101"
                data-cms-instance={editorInstance(region)}
              >
                <Picture
                  name={region.image}
                  alt={region.name}
                  data-cms-node="pages.ContentPages.1"
                  data-cms-instance={editorInstance(region)}
                />
              </Link>
              <p
                className="eyebrow"
                data-cms-node="pages.ContentPages.2"
                data-cms-instance={editorInstance(region)}
                data-cms-text={'[["copy","pages.ContentPages.4"]]'}
              >
                {copyText('pages.ContentPages.4')}
                {index + 1}
              </p>
              <h2 data-cms-node="pages.ContentPages.3" data-cms-instance={editorInstance(region)}>
                <Link
                  to={`/vung-mien/${region.slug}`}
                  data-cms-node="pages.ContentPages.102"
                  data-cms-instance={editorInstance(region)}
                >
                  {region.name}
                </Link>
              </h2>
              <p data-cms-node="pages.ContentPages.4" data-cms-instance={editorInstance(region)}>
                {region.intro}
              </p>
              <ActionLink
                to={`/vung-mien/${region.slug}`}
                variant="outline"
                data-cms-node="pages.ContentPages.103"
                data-cms-instance={editorInstance(region)}
                data-cms-text={'[["copy","pages.ContentPages.5"]]'}
              >
                {copyText('pages.ContentPages.5')}
              </ActionLink>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export function RegionDetail() {
  const { regions, stories } = useCatalog()

  const copyText = useCopy()

  const { slug } = useParams()
  const region = regions.find((item) => item.slug === slug)
  if (!region) return <NotFound />
  return (
    <>
      <PageHeading
        title={region.title}
        eyebrow={region.name}
        parent={{
          label: copyText('pages.ContentPages.6'),
          to: copyText('pages.ContentPages.extra1'),
        }}
        description={region.intro}
      />
      <div className="container" data-cms-node="pages.ContentPages.9" data-cms-instance="root">
        <Picture
          className="wide-hero"
          name={region.image}
          alt={copyText('pages.ContentPages.extra2').replaceAll('{0}', String(region.name))}
          priority
          data-cms-node="pages.ContentPages.8"
          data-cms-instance="root"
        />
      </div>
      <section
        className="section container"
        data-cms-node="pages.ContentPages.15"
        data-cms-instance="root"
      >
        <div
          className="editorial-columns"
          data-cms-node="pages.ContentPages.14"
          data-cms-instance="root"
        >
          <div data-cms-node="pages.ContentPages.13" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="pages.ContentPages.10"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.7"]]'}
            >
              {copyText('pages.ContentPages.7')}
            </p>
            <h2
              data-cms-node="pages.ContentPages.11"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.8"]]'}
            >
              {copyText('pages.ContentPages.8')}
            </h2>
            <p
              data-cms-node="pages.ContentPages.12"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.9"]]'}
            >
              {copyText('pages.ContentPages.9')}
            </p>
          </div>
          <PaletteStrip codes={region.colorCodes} />
        </div>
      </section>
      <section
        className="section surface"
        data-cms-node="pages.ContentPages.25"
        data-cms-instance="root"
      >
        <div
          className="container editorial-columns"
          data-cms-node="pages.ContentPages.24"
          data-cms-instance="root"
        >
          <div data-cms-node="pages.ContentPages.19" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="pages.ContentPages.16"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.10"]]'}
            >
              {copyText('pages.ContentPages.10')}
            </p>
            <h2
              data-cms-node="pages.ContentPages.17"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.11"]]'}
            >
              {copyText('pages.ContentPages.11')}
            </h2>
            <p data-cms-node="pages.ContentPages.18" data-cms-instance="root">
              {region.climate}
            </p>
          </div>
          <div data-cms-node="pages.ContentPages.23" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="pages.ContentPages.20"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.12"]]'}
            >
              {copyText('pages.ContentPages.12')}
            </p>
            <h2
              data-cms-node="pages.ContentPages.21"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.13"]]'}
            >
              {copyText('pages.ContentPages.13')}
            </h2>
            <p data-cms-node="pages.ContentPages.22" data-cms-instance="root">
              {region.approach}
            </p>
            <ActionLink
              to={copyText('pages.ContentPages.extra3')}
              variant="outline"
              data-cms-node="pages.ContentPages.104"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.14"]]'}
              data-cms-link={'["copy","pages.ContentPages.extra3"]'}
            >
              {copyText('pages.ContentPages.14')}
            </ActionLink>
          </div>
        </div>
      </section>
      <section
        className="section container"
        data-cms-node="pages.ContentPages.27"
        data-cms-instance="root"
      >
        <SectionTitle
          eyebrow={copyText('pages.ContentPages.15')}
          title={copyText('pages.ContentPages.16')}
        />
        <div className="grid-three" data-cms-node="pages.ContentPages.26" data-cms-instance="root">
          {stories
            .filter((story) => story.region === region.id)
            .map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
        </div>
      </section>
    </>
  )
}

export function StoryIndex() {
  const { stories } = useCatalog()

  const copyText = useCopy()

  return (
    <>
      <PageHeading
        title={copyText('pages.ContentPages.17')}
        eyebrow={copyText('pages.ContentPages.18')}
        description={copyText('pages.ContentPages.19')}
      />
      <section
        className="section container"
        data-cms-node="pages.ContentPages.29"
        data-cms-instance="root"
      >
        <div className="grid-two" data-cms-node="pages.ContentPages.28" data-cms-instance="root">
          {stories.map((story) => (
            <StoryCard key={story.slug} story={story} />
          ))}
        </div>
      </section>
    </>
  )
}

export function StoryDetail() {
  const { stories } = useCatalog()

  const copyText = useCopy()

  const { slug } = useParams()
  const story = stories.find((item) => item.slug === slug)
  if (!story) return <NotFound />
  return (
    <>
      <PageHeading
        title={story.title}
        eyebrow={story.category}
        parent={{
          label: copyText('pages.ContentPages.20'),
          to: copyText('pages.ContentPages.extra4'),
        }}
        description={story.subtitle}
      />
      <div className="container" data-cms-node="pages.ContentPages.31" data-cms-instance="root">
        <Picture
          className="wide-hero"
          name={story.image}
          alt={story.title}
          priority
          data-cms-node="pages.ContentPages.30"
          data-cms-instance="root"
        />
      </div>
      <article
        className="section article"
        data-cms-node="pages.ContentPages.40"
        data-cms-instance="root"
      >
        <p
          className="eyebrow"
          data-cms-node="pages.ContentPages.32"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.21"]]'}
        >
          {copyText('pages.ContentPages.21')}
        </p>
        {story.paragraphs.map((paragraph, index) => (
          <div
            key={paragraph.title}
            data-cms-node="pages.ContentPages.36"
            data-cms-instance={editorInstance(paragraph)}
          >
            <h2 data-cms-node="pages.ContentPages.33" data-cms-instance={editorInstance(paragraph)}>
              {paragraph.title}
            </h2>
            <p data-cms-node="pages.ContentPages.34" data-cms-instance={editorInstance(paragraph)}>
              {paragraph.body}
            </p>
            {index === 0 && (
              <Picture
                className="article-picture"
                name={story.secondaryImage}
                alt={story.subtitle}
                data-cms-node="pages.ContentPages.35"
                data-cms-instance={editorInstance(paragraph)}
              />
            )}
          </div>
        ))}
        <h2
          data-cms-node="pages.ContentPages.37"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.22"]]'}
        >
          {copyText('pages.ContentPages.22')}
        </h2>
        <PaletteStrip codes={story.colorCodes} />
        <div
          className="article-actions"
          data-cms-node="pages.ContentPages.39"
          data-cms-instance="root"
        >
          <ActionLink
            to={copyText('pages.ContentPages.extra5')}
            data-cms-node="pages.ContentPages.105"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.ContentPages.23"]]'}
            data-cms-link={'["copy","pages.ContentPages.extra5"]'}
          >
            {copyText('pages.ContentPages.23')}
          </ActionLink>
          <button
            className="button outline"
            type="button"
            onClick={() => window.print()}
            data-cms-node="pages.ContentPages.38"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.ContentPages.24"]]'}
          >
            {copyText('pages.ContentPages.24')}
          </button>
        </div>
      </article>
      <section
        className="section surface"
        data-cms-node="pages.ContentPages.43"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.ContentPages.42" data-cms-instance="root">
          <SectionTitle title={copyText('pages.ContentPages.25')} />
          <div
            className="grid-three"
            data-cms-node="pages.ContentPages.41"
            data-cms-instance="root"
          >
            {stories
              .filter((item) => item.slug !== story.slug)
              .slice(0, 3)
              .map((item) => (
                <StoryCard story={item} key={item.slug} />
              ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function ProductIndex() {
  const { products } = useCatalog()

  const copyText = useCopy()

  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const filtered = products.filter((product) =>
    normalizeSearch(`${product.title} ${product.description}`).includes(normalizeSearch(query)),
  )
  return (
    <>
      <PageHeading
        title={copyText('pages.ContentPages.26')}
        eyebrow={copyText('pages.ContentPages.27')}
        description={copyText('pages.ContentPages.28')}
      />
      <section
        className="section container"
        data-cms-node="pages.ContentPages.56"
        data-cms-instance="root"
      >
        <div
          className="filter-toolbar"
          data-cms-node="pages.ContentPages.47"
          data-cms-instance="root"
        >
          <label
            data-cms-node="pages.ContentPages.45"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.ContentPages.29"]]'}
          >
            {copyText('pages.ContentPages.29')}
            <input
              type="search"
              placeholder={copyText('pages.ContentPages.30')}
              value={query}
              onChange={(event) =>
                setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })
              }
              data-cms-node="pages.ContentPages.44"
              data-cms-instance="root"
              data-cms-placeholder={'["copy","pages.ContentPages.30"]'}
            />
          </label>
          <span
            className="muted"
            data-cms-node="pages.ContentPages.46"
            data-cms-instance="root"
            data-cms-text={'[["copy","pages.ContentPages.31"]]'}
          >
            {filtered.length}
            {copyText('pages.ContentPages.31')}
          </span>
        </div>
        {filtered.length ? (
          <div className="grid-two" data-cms-node="pages.ContentPages.55" data-cms-instance="root">
            {filtered.map((product) => (
              <article
                className="product-card"
                key={product.slug}
                data-cms-node="pages.ContentPages.54"
                data-cms-instance={editorInstance(product)}
              >
                <Link
                  className="image-link"
                  to={`/san-pham/${product.slug}`}
                  data-cms-node="pages.ContentPages.106"
                  data-cms-instance={editorInstance(product)}
                >
                  <Picture
                    name={product.image}
                    alt={product.title}
                    data-cms-node="pages.ContentPages.48"
                    data-cms-instance={editorInstance(product)}
                  />
                </Link>
                <div
                  data-cms-node="pages.ContentPages.53"
                  data-cms-instance={editorInstance(product)}
                >
                  <p
                    className="eyebrow"
                    data-cms-node="pages.ContentPages.49"
                    data-cms-instance={editorInstance(product)}
                  >
                    {product.category}
                  </p>
                  <h2
                    data-cms-node="pages.ContentPages.50"
                    data-cms-instance={editorInstance(product)}
                  >
                    {product.title}
                  </h2>
                  <h3
                    data-cms-node="pages.ContentPages.51"
                    data-cms-instance={editorInstance(product)}
                  >
                    {product.subtitle}
                  </h3>
                  <p
                    data-cms-node="pages.ContentPages.52"
                    data-cms-instance={editorInstance(product)}
                  >
                    {product.description}
                  </p>
                  <ActionLink
                    to={`/san-pham/${product.slug}`}
                    data-cms-node="pages.ContentPages.107"
                    data-cms-instance={editorInstance(product)}
                    data-cms-text={'[["copy","pages.ContentPages.34"]]'}
                  >
                    {copyText('pages.ContentPages.34')}
                  </ActionLink>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title={copyText('pages.ContentPages.33')}>
            {copyText('pages.ContentPages.32')}
          </EmptyState>
        )}
      </section>
    </>
  )
}

export function ProductDetail() {
  const { products } = useCatalog()

  const copyText = useCopy()

  const { slug } = useParams()
  const product = products.find((item) => item.slug === slug)
  if (!product) return <NotFound />
  return (
    <>
      <PageHeading
        title={product.subtitle}
        eyebrow={product.title}
        parent={{
          label: copyText('pages.ContentPages.35'),
          to: copyText('pages.ContentPages.extra6'),
        }}
        description={product.description}
      />
      <div className="container" data-cms-node="pages.ContentPages.58" data-cms-instance="root">
        <Picture
          name={product.image}
          className="wide-hero"
          alt={product.title}
          priority
          data-cms-node="pages.ContentPages.57"
          data-cms-instance="root"
        />
      </div>
      <section
        className="section container"
        data-cms-node="pages.ContentPages.69"
        data-cms-instance="root"
      >
        <div
          className="editorial-columns"
          data-cms-node="pages.ContentPages.67"
          data-cms-instance="root"
        >
          <div data-cms-node="pages.ContentPages.65" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="pages.ContentPages.59"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.36"]]'}
            >
              {copyText('pages.ContentPages.36')}
            </p>
            <h2
              data-cms-node="pages.ContentPages.60"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.37"]]'}
            >
              {copyText('pages.ContentPages.37')}
            </h2>
            <p data-cms-node="pages.ContentPages.61" data-cms-instance="root">
              {product.description}
            </p>
            <ul
              className="feature-list"
              data-cms-node="pages.ContentPages.64"
              data-cms-instance="root"
            >
              {product.applications.map((item) => (
                <li
                  key={item}
                  data-cms-node="pages.ContentPages.63"
                  data-cms-instance={editorInstance(item)}
                >
                  <Icon
                    name="check"
                    width={17}
                    data-cms-node="pages.ContentPages.62"
                    data-cms-instance={editorInstance(item)}
                  />
                  {item}
                </li>
              ))}
            </ul>
            <ActionLink
              to={`/lien-he?chu-de=${encodeURIComponent(product.title)}`}
              data-cms-node="pages.ContentPages.108"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.ContentPages.38"]]'}
            >
              {copyText('pages.ContentPages.38')}
            </ActionLink>
          </div>
          <Picture
            className="detail-texture"
            name={product.texture}
            alt={copyText('pages.ContentPages.extra7').replaceAll(
              '{0}',
              String(product.title.toLocaleLowerCase('vi')),
            )}
            data-cms-node="pages.ContentPages.66"
            data-cms-instance="root"
          />
        </div>
        <div
          className="notice-box"
          data-cms-node="pages.ContentPages.68"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.39"]]'}
        >
          {copyText('pages.ContentPages.39')}
        </div>
      </section>
      <section
        className="section surface"
        data-cms-node="pages.ContentPages.71"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.ContentPages.70" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.ContentPages.40')}
            title={
              slug === 'son-da'
                ? copyText('pages.ContentPages.42')
                : copyText('pages.ContentPages.41')
            }
          />
          <PaletteStrip codes={product.colorCodes} />
        </div>
      </section>
      <section
        className="section container"
        data-cms-node="pages.ContentPages.72"
        data-cms-instance="root"
      >
        <SectionTitle
          title={copyText('pages.ContentPages.43')}
          description={copyText('pages.ContentPages.44')}
          to={copyText('pages.ContentPages.extra8')}
          linkLabel={copyText('pages.ContentPages.45')}
        />
      </section>
    </>
  )
}

export function About() {
  const copyText = useCopy()

  return (
    <>
      <PageHeading
        title={copyText('pages.ContentPages.46')}
        eyebrow={copyText('pages.ContentPages.47')}
        description={copyText('pages.ContentPages.48')}
      />
      <div className="container" data-cms-node="pages.ContentPages.74" data-cms-instance="root">
        <Picture
          className="wide-hero"
          name={copyText('pages.ContentPages.49')}
          alt={copyText('pages.ContentPages.50')}
          priority
          data-cms-node="pages.ContentPages.73"
          data-cms-instance="root"
          data-cms-image={'["copy","pages.ContentPages.49"]'}
          data-cms-alt={'["copy","pages.ContentPages.50"]'}
        />
      </div>
      <section
        className="section article"
        data-cms-node="pages.ContentPages.81"
        data-cms-instance="root"
      >
        <p
          className="eyebrow"
          data-cms-node="pages.ContentPages.75"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.51"]]'}
        >
          {copyText('pages.ContentPages.51')}
        </p>
        <h2
          data-cms-node="pages.ContentPages.76"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.52"]]'}
        >
          {copyText('pages.ContentPages.52')}
        </h2>
        <p
          data-cms-node="pages.ContentPages.77"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.53"]]'}
        >
          {copyText('pages.ContentPages.53')}
        </p>
        <p
          data-cms-node="pages.ContentPages.78"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.54"]]'}
        >
          {copyText('pages.ContentPages.54')}
        </p>
        <h2
          data-cms-node="pages.ContentPages.79"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.55"]]'}
        >
          {copyText('pages.ContentPages.55')}
        </h2>
        <p
          data-cms-node="pages.ContentPages.80"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.56"]]'}
        >
          {copyText('pages.ContentPages.56')}
        </p>
        <ActionLink
          to={copyText('pages.ContentPages.extra9')}
          data-cms-node="pages.ContentPages.109"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.57"]]'}
          data-cms-link={'["copy","pages.ContentPages.extra9"]'}
        >
          {copyText('pages.ContentPages.57')}
        </ActionLink>
      </section>
    </>
  )
}

export function Search() {
  const { colors, products, regions, stories } = useCatalog()

  const copyText = useCopy()

  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const normalized = normalizeSearch(query)
  const items = [
    ...colors.map((item) => ({
      title: `${item.name} — ${item.code}`,
      text: copyText('pages.ContentPages.58'),
      to: `/bang-mau/${item.code}`,
    })),
    ...stories.map((item) => ({
      title: item.title,
      text: item.subtitle,
      to: `/cau-chuyen/${item.slug}`,
    })),
    ...products.map((item) => ({
      title: item.title,
      text: item.description,
      to: `/san-pham/${item.slug}`,
    })),
    ...regions.map((item) => ({
      title: item.name,
      text: item.title,
      to: `/vung-mien/${item.slug}`,
    })),
    {
      title: copyText('pages.ContentPages.59'),
      text: copyText('pages.ContentPages.60'),
      to: copyText('pages.ContentPages.extra10'),
    },
    {
      title: copyText('pages.ContentPages.61'),
      text: copyText('pages.ContentPages.62'),
      to: copyText('pages.ContentPages.extra11'),
    },
  ].filter(
    (item) => normalized && normalizeSearch(`${item.title} ${item.text}`).includes(normalized),
  )
  return (
    <>
      <PageHeading
        title={copyText('pages.ContentPages.63')}
        eyebrow={copyText('pages.ContentPages.64')}
      />
      <section
        className="section container narrow"
        data-cms-node="pages.ContentPages.90"
        data-cms-instance="root"
      >
        <label
          className="field"
          data-cms-node="pages.ContentPages.83"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.65"]]'}
        >
          {copyText('pages.ContentPages.65')}
          <input
            type="search"
            value={query}
            onChange={(event) => setParams({ q: event.target.value }, { replace: true })}
            placeholder={copyText('pages.ContentPages.66')}
            maxLength={150}
            data-cms-node="pages.ContentPages.82"
            data-cms-instance="root"
            data-cms-placeholder={'["copy","pages.ContentPages.66"]'}
          />
        </label>
        <p
          className="muted"
          data-cms-node="pages.ContentPages.84"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.67"]]'}
        >
          {items.length}
          {copyText('pages.ContentPages.67')}
          {query ? ` cho “${query}”` : ''}
        </p>
        {items.length ? (
          <div
            className="search-results"
            data-cms-node="pages.ContentPages.89"
            data-cms-instance="root"
          >
            {items.map((item) => (
              <Link
                to={item.to}
                key={item.to}
                data-cms-node="pages.ContentPages.110"
                data-cms-instance={editorInstance(item)}
              >
                <div data-cms-node="pages.ContentPages.87" data-cms-instance={editorInstance(item)}>
                  <h2
                    data-cms-node="pages.ContentPages.85"
                    data-cms-instance={editorInstance(item)}
                  >
                    {item.title}
                  </h2>
                  <p data-cms-node="pages.ContentPages.86" data-cms-instance={editorInstance(item)}>
                    {item.text}
                  </p>
                </div>
                <Icon
                  name="arrow"
                  data-cms-node="pages.ContentPages.88"
                  data-cms-instance={editorInstance(item)}
                />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title={query ? copyText('pages.ContentPages.70') : copyText('pages.ContentPages.69')}
          >
            {copyText('pages.ContentPages.68')}
          </EmptyState>
        )}
      </section>
    </>
  )
}

export function Privacy() {
  const site = useSite()

  const copyText = useCopy()

  return (
    <>
      <PageHeading
        title={copyText('pages.ContentPages.71')}
        eyebrow={copyText('pages.ContentPages.72')}
      />
      <article
        className="section article"
        data-cms-node="pages.ContentPages.99"
        data-cms-instance="root"
      >
        <h2
          data-cms-node="pages.ContentPages.91"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.73"]]'}
        >
          {copyText('pages.ContentPages.73')}
        </h2>
        <p
          data-cms-node="pages.ContentPages.92"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.74"]]'}
        >
          {copyText('pages.ContentPages.74')}
        </p>
        <h2
          data-cms-node="pages.ContentPages.93"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.75"]]'}
        >
          {copyText('pages.ContentPages.75')}
        </h2>
        <p data-cms-node="pages.ContentPages.94" data-cms-instance="root">
          {site.apiUrl ? copyText('pages.ContentPages.77') : copyText('pages.ContentPages.76')}
        </p>
        <h2
          data-cms-node="pages.ContentPages.95"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.78"]]'}
        >
          {copyText('pages.ContentPages.78')}
        </h2>
        <p
          data-cms-node="pages.ContentPages.96"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.79"]]'}
        >
          {copyText('pages.ContentPages.79')}
        </p>
        <h2
          data-cms-node="pages.ContentPages.97"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.80"]]'}
        >
          {copyText('pages.ContentPages.80')}
        </h2>
        <p
          data-cms-node="pages.ContentPages.98"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.81"]]'}
        >
          {copyText('pages.ContentPages.81')}
        </p>
        <ActionLink
          to={copyText('pages.ContentPages.extra12')}
          data-cms-node="pages.ContentPages.111"
          data-cms-instance="root"
          data-cms-text={'[["copy","pages.ContentPages.82"]]'}
          data-cms-link={'["copy","pages.ContentPages.extra12"]'}
        >
          {copyText('pages.ContentPages.82')}
        </ActionLink>
      </article>
    </>
  )
}

export function NotFound() {
  const copyText = useCopy()

  return (
    <section
      className="section container"
      data-cms-node="pages.ContentPages.100"
      data-cms-instance="root"
    >
      <EmptyState
        title={copyText('pages.ContentPages.84')}
        to={copyText('pages.ContentPages.extra13')}
        action={copyText('pages.ContentPages.85')}
      >
        {copyText('pages.ContentPages.83')}
      </EmptyState>
    </section>
  )
}
