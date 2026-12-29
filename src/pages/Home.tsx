import { editorInstance } from '../content/editor-instance'
import { useCatalog } from '../content/content-context'
import { useCopy } from '../content/content-context'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ActionLink,
  PaletteStrip,
  Picture,
  SectionTitle,
  StoryCard,
} from '../components/content/Shared'
import { Icon } from '../components/ui/Icon'
import type { IconName } from '../components/ui/Icon'
import styles from './Home.module.css'
import { Reveal } from '../components/ui/Reveal'
import { HomeMotion } from '../features/home/HomeMotion'
import { HeroCarousel } from '../features/home/HeroCarousel'
import { MotionCarousel } from '../features/home/MotionCarousel'
import { BackgroundVideo } from '../features/home/BackgroundVideo'

export default function Home() {
  return (
    <HomeMotion>
      <HomeContent />
    </HomeMotion>
  )
}

function HomeContent() {
  const { products, regions, stories } = useCatalog()

  const copyText = useCopy()

  const utilities: { title: string; text: string; to: string; icon: IconName; image: string }[] = [
    {
      title: copyText('pages.Home.1'),
      text: copyText('pages.Home.2'),
      to: '/tinh-luong-son',
      icon: 'calculator',
      image: copyText('pages.Home.utilityImage1'),
    },
    {
      title: copyText('pages.Home.3'),
      text: copyText('pages.Home.4'),
      to: '/bang-mau',
      icon: 'palette',
      image: copyText('pages.Home.utilityImage2'),
    },
    {
      title: copyText('pages.Home.5'),
      text: copyText('pages.Home.6'),
      to: '/phoi-mau',
      icon: 'home',
      image: copyText('pages.Home.utilityImage3'),
    },
  ]

  const [activeRegion, setActiveRegion] = useState(regions[0].id)
  return (
    <>
      <HeroCarousel />

      <section
        className={styles.introduction}
        data-cms-node="pages.Home.13"
        data-cms-instance="root"
      >
        <BackgroundVideo className={styles.backgroundVideo} />
        <div
          className={`container ${styles.introGrid}`}
          data-cms-node="pages.Home.12"
          data-cms-instance="root"
        >
          <Reveal className={styles.introImage} direction="right">
            <Picture
              name={copyText('pages.Home.7')}
              alt={copyText('pages.Home.8')}
              data-cms-node="pages.Home.1"
              data-cms-instance="root"
              data-cms-image={'["copy","pages.Home.7"]'}
              data-cms-alt={'["copy","pages.Home.8"]'}
            />
            <span
              data-cms-node="pages.Home.2"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Home.9"]]'}
            >
              {copyText('pages.Home.9')}
            </span>
          </Reveal>
          <div
            className={styles.introContent}
            data-cms-node="pages.Home.11"
            data-cms-instance="root"
          >
            <p
              className="eyebrow"
              data-cms-node="pages.Home.3"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Home.10"]]'}
            >
              {copyText('pages.Home.10')}
            </p>
            <Reveal>
              <h2
                data-cms-node="pages.Home.5"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.11"],["copy","pages.Home.12"]]'}
              >
                {copyText('pages.Home.11')}
                <br data-cms-node="pages.Home.4" data-cms-instance="root" />
                {copyText('pages.Home.12')}
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p
                data-cms-node="pages.Home.6"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.13"]]'}
              >
                {copyText('pages.Home.13')}
              </p>
              <p
                data-cms-node="pages.Home.7"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.14"]]'}
              >
                {copyText('pages.Home.14')}
              </p>
              <ActionLink
                to={copyText('pages.Home.extra1')}
                variant="gold"
                data-cms-node="pages.Home.73"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.15"]]'}
                data-cms-link={'["copy","pages.Home.extra1"]'}
              >
                {copyText('pages.Home.15')}
              </ActionLink>
            </Reveal>
            <div
              className={styles.introChapters}
              data-cms-node="pages.Home.10"
              data-cms-instance="root"
            >
              {regions.map((region, index) => (
                <Reveal delay={index * 100} key={region.id}>
                  <Link
                    to={`/vung-mien/${region.slug}`}
                    data-cms-node="pages.Home.74"
                    data-cms-instance={editorInstance(region)}
                  >
                    <strong data-cms-node="pages.Home.8" data-cms-instance={editorInstance(region)}>
                      0{index + 1}
                    </strong>
                    <span data-cms-node="pages.Home.9" data-cms-instance={editorInstance(region)}>
                      {region.name}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className={`section ${styles.featuredStory}`}
        data-cms-node="pages.Home.22"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.Home.21" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.Home.16')}
            title={copyText('pages.Home.17')}
            description={copyText('pages.Home.18')}
            to={copyText('pages.Home.extra2')}
            linkLabel={copyText('pages.Home.19')}
          />
          <div className={styles.storyGrid} data-cms-node="pages.Home.20" data-cms-instance="root">
            <Reveal className={styles.forestImage} direction="right">
              <Link
                to={copyText('pages.Home.extra3')}
                data-cms-node="pages.Home.75"
                data-cms-instance="root"
                data-cms-link={'["copy","pages.Home.extra3"]'}
              >
                <Picture
                  name={copyText('pages.Home.20')}
                  alt={copyText('pages.Home.21')}
                  data-cms-node="pages.Home.14"
                  data-cms-instance="root"
                  data-cms-image={'["copy","pages.Home.20"]'}
                  data-cms-alt={'["copy","pages.Home.21"]'}
                />
              </Link>
            </Reveal>
            <Reveal direction="left">
              <Picture
                name={copyText('pages.Home.22')}
                alt={copyText('pages.Home.23')}
                data-cms-node="pages.Home.15"
                data-cms-instance="root"
                data-cms-image={'["copy","pages.Home.22"]'}
                data-cms-alt={'["copy","pages.Home.23"]'}
              />
              <p
                className="eyebrow"
                data-cms-node="pages.Home.16"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.24"]]'}
              >
                {copyText('pages.Home.24')}
              </p>
              <h3
                data-cms-node="pages.Home.18"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.25"],["copy","pages.Home.26"]]'}
              >
                {copyText('pages.Home.25')}
                <br data-cms-node="pages.Home.17" data-cms-instance="root" />
                {copyText('pages.Home.26')}
              </h3>
              <p
                data-cms-node="pages.Home.19"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Home.27"]]'}
              >
                {copyText('pages.Home.27')}
              </p>
              <PaletteStrip codes={stories[0].colorCodes} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section" data-cms-node="pages.Home.35" data-cms-instance="root">
        <div className="container" data-cms-node="pages.Home.34" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.Home.28')}
            title={copyText('pages.Home.29')}
            to={copyText('pages.Home.extra4')}
            linkLabel={copyText('pages.Home.30')}
          />
          <Reveal delay={200}>
            <div
              className={styles.livingCarousel}
              data-cms-node="pages.Home.33"
              data-cms-instance="root"
            >
              <MotionCarousel
                variant="spaces"
                label={copyText('pages.Home.31')}
                items={[
                  {
                    id: 'phong-khach',
                    content: (
                      <Link
                        className={styles.spaceMotionCard}
                        to={copyText('pages.Home.extra5')}
                        data-cms-node="pages.Home.76"
                        data-cms-instance="root"
                        data-cms-link={'["copy","pages.Home.extra5"]'}
                      >
                        <Picture
                          name={copyText('pages.Home.32')}
                          alt={copyText('pages.Home.33')}
                          data-cms-node="pages.Home.23"
                          data-cms-instance="root"
                          data-cms-image={'["copy","pages.Home.32"]'}
                          data-cms-alt={'["copy","pages.Home.33"]'}
                        />
                        <div data-cms-node="pages.Home.27" data-cms-instance="root">
                          <span
                            className="eyebrow"
                            data-cms-node="pages.Home.24"
                            data-cms-instance="root"
                            data-cms-text={'[["copy","pages.Home.34"]]'}
                          >
                            {copyText('pages.Home.34')}
                          </span>
                          <h3
                            data-cms-node="pages.Home.25"
                            data-cms-instance="root"
                            data-cms-text={'[["copy","pages.Home.35"]]'}
                          >
                            {copyText('pages.Home.35')}
                          </h3>
                          <Icon
                            name="arrow"
                            data-cms-node="pages.Home.26"
                            data-cms-instance="root"
                          />
                        </div>
                      </Link>
                    ),
                  },
                  {
                    id: 'goc-doc-sach',
                    content: (
                      <Link
                        className={`${styles.spaceMotionCard} ${styles.staggeredSpace}`}
                        to={copyText('pages.Home.extra6')}
                        data-cms-node="pages.Home.77"
                        data-cms-instance="root"
                        data-cms-link={'["copy","pages.Home.extra6"]'}
                      >
                        <Picture
                          name={copyText('pages.Home.36')}
                          alt={copyText('pages.Home.37')}
                          data-cms-node="pages.Home.28"
                          data-cms-instance="root"
                          data-cms-image={'["copy","pages.Home.36"]'}
                          data-cms-alt={'["copy","pages.Home.37"]'}
                        />
                        <div data-cms-node="pages.Home.32" data-cms-instance="root">
                          <span
                            className="eyebrow"
                            data-cms-node="pages.Home.29"
                            data-cms-instance="root"
                            data-cms-text={'[["copy","pages.Home.38"]]'}
                          >
                            {copyText('pages.Home.38')}
                          </span>
                          <h3
                            data-cms-node="pages.Home.30"
                            data-cms-instance="root"
                            data-cms-text={'[["copy","pages.Home.39"]]'}
                          >
                            {copyText('pages.Home.39')}
                          </h3>
                          <Icon
                            name="arrow"
                            data-cms-node="pages.Home.31"
                            data-cms-instance="root"
                          />
                        </div>
                      </Link>
                    ),
                  },
                ]}
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className={styles.regionalSection}
        data-cms-node="pages.Home.44"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.Home.43" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.Home.40')}
            title={copyText('pages.Home.41')}
            description={copyText('pages.Home.42')}
            to={copyText('pages.Home.extra7')}
          />
          <Reveal className={styles.regionList} direction="left">
            {regions.map((region, index) => (
              <Link
                to={`/vung-mien/${region.slug}`}
                key={region.id}
                data-region-active={activeRegion === region.id}
                onMouseEnter={() => setActiveRegion(region.id)}
                onFocus={() => setActiveRegion(region.id)}
                data-cms-node="pages.Home.78"
                data-cms-instance={editorInstance(region)}
              >
                <span
                  className={styles.regionNumber}
                  data-cms-node="pages.Home.36"
                  data-cms-instance={editorInstance(region)}
                >
                  0{index + 1}
                </span>
                <div data-cms-node="pages.Home.39" data-cms-instance={editorInstance(region)}>
                  <h3 data-cms-node="pages.Home.37" data-cms-instance={editorInstance(region)}>
                    {region.name}
                  </h3>
                  <p data-cms-node="pages.Home.38" data-cms-instance={editorInstance(region)}>
                    {region.title}
                  </p>
                </div>
                <Picture
                  name={region.image}
                  alt={copyText('pages.Home.extra8').replaceAll(
                    '{0}',
                    String(region.name.toLocaleLowerCase('vi')),
                  )}
                  data-cms-node="pages.Home.40"
                  data-cms-instance={editorInstance(region)}
                />
                <span
                  className={styles.regionArrow}
                  data-cms-node="pages.Home.42"
                  data-cms-instance={editorInstance(region)}
                >
                  <Icon
                    name="arrow"
                    data-cms-node="pages.Home.41"
                    data-cms-instance={editorInstance(region)}
                  />
                </span>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <section
        className={`section ${styles.materialSection}`}
        data-cms-node="pages.Home.54"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.Home.53" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.Home.43')}
            title={copyText('pages.Home.44')}
            description={copyText('pages.Home.45')}
            to={copyText('pages.Home.extra9')}
            linkLabel={copyText('pages.Home.46')}
          />
          <Reveal delay={200}>
            <MotionCarousel
              variant="products"
              label={copyText('pages.Home.47')}
              items={products.map((product) => ({
                id: product.slug,
                content: (
                  <Link
                    className={styles.productCard}
                    key={product.slug}
                    to={`/san-pham/${product.slug}`}
                    data-cms-node="pages.Home.79"
                    data-cms-instance={editorInstance(product)}
                  >
                    <div
                      className={styles.productImage}
                      data-cms-node="pages.Home.47"
                      data-cms-instance={editorInstance(product)}
                    >
                      <Picture
                        name={product.image}
                        alt={product.subtitle}
                        data-cms-node="pages.Home.45"
                        data-cms-instance={editorInstance(product)}
                      />
                      <span
                        data-cms-node="pages.Home.46"
                        data-cms-instance={editorInstance(product)}
                      >
                        {product.category}
                      </span>
                    </div>
                    <div data-cms-node="pages.Home.52" data-cms-instance={editorInstance(product)}>
                      <p
                        className="eyebrow"
                        data-cms-node="pages.Home.48"
                        data-cms-instance={editorInstance(product)}
                      >
                        {product.title}
                      </p>
                      <h3 data-cms-node="pages.Home.49" data-cms-instance={editorInstance(product)}>
                        {product.subtitle}
                      </h3>
                      <span
                        className={styles.explore}
                        data-cms-node="pages.Home.51"
                        data-cms-instance={editorInstance(product)}
                        data-cms-text={'[["copy","pages.Home.48"]]'}
                      >
                        {copyText('pages.Home.48')}
                        <Icon
                          name="arrow"
                          width={18}
                          data-cms-node="pages.Home.50"
                          data-cms-instance={editorInstance(product)}
                        />
                      </span>
                    </div>
                  </Link>
                ),
              }))}
            />
          </Reveal>
        </div>
      </section>

      <section
        className={`section ${styles.utilities}`}
        data-cms-node="pages.Home.63"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.Home.62" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.Home.49')}
            title={copyText('pages.Home.50')}
            description={copyText('pages.Home.51')}
          />
          <Reveal className={styles.utilityGrid} direction="left">
            {utilities.map((utility) => (
              <Link
                to={utility.to}
                key={utility.to}
                data-cms-node="pages.Home.80"
                data-cms-instance={editorInstance(utility)}
              >
                <Picture
                  name={utility.image}
                  alt={utility.title}
                  data-cms-node="pages.Home.55"
                  data-cms-instance={editorInstance(utility)}
                />
                <div data-cms-node="pages.Home.61" data-cms-instance={editorInstance(utility)}>
                  <Icon
                    name={utility.icon}
                    width={30}
                    height={30}
                    data-cms-node="pages.Home.56"
                    data-cms-instance={editorInstance(utility)}
                  />
                  <h3 data-cms-node="pages.Home.57" data-cms-instance={editorInstance(utility)}>
                    {utility.title}
                  </h3>
                  <p data-cms-node="pages.Home.58" data-cms-instance={editorInstance(utility)}>
                    {utility.text}
                  </p>
                  <span
                    className={styles.explore}
                    data-cms-node="pages.Home.60"
                    data-cms-instance={editorInstance(utility)}
                    data-cms-text={'[["copy","pages.Home.52"]]'}
                  >
                    {copyText('pages.Home.52')}
                    <Icon
                      name="arrow"
                      width={18}
                      data-cms-node="pages.Home.59"
                      data-cms-instance={editorInstance(utility)}
                    />
                  </span>
                </div>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section" data-cms-node="pages.Home.65" data-cms-instance="root">
        <div className="container" data-cms-node="pages.Home.64" data-cms-instance="root">
          <SectionTitle
            eyebrow={copyText('pages.Home.53')}
            title={copyText('pages.Home.54')}
            to={copyText('pages.Home.extra10')}
            linkLabel={copyText('pages.Home.55')}
          />
          <Reveal>
            <MotionCarousel
              variant="stories"
              label={copyText('pages.Home.56')}
              items={stories.slice(1).map((story) => ({
                id: story.slug,
                content: <StoryCard story={story} animated={false} />,
              }))}
            />
          </Reveal>
        </div>
      </section>
      <section
        className={styles.branchCallout}
        data-cms-node="pages.Home.72"
        data-cms-instance="root"
      >
        <div className="container" data-cms-node="pages.Home.71" data-cms-instance="root">
          <div data-cms-node="pages.Home.69" data-cms-instance="root">
            <p
              className="eyebrow"
              data-cms-node="pages.Home.66"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Home.57"]]'}
            >
              {copyText('pages.Home.57')}
            </p>
            <h2
              data-cms-node="pages.Home.67"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Home.58"]]'}
            >
              {copyText('pages.Home.58')}
            </h2>
            <p
              data-cms-node="pages.Home.68"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Home.59"]]'}
            >
              {copyText('pages.Home.59')}
            </p>
            <ActionLink
              to={copyText('pages.Home.extra11')}
              variant="gold"
              data-cms-node="pages.Home.81"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Home.60"]]'}
              data-cms-link={'["copy","pages.Home.extra11"]'}
            >
              {copyText('pages.Home.60')}
            </ActionLink>
          </div>
          <Picture
            name={copyText('pages.Home.61')}
            alt={copyText('pages.Home.62')}
            data-cms-node="pages.Home.70"
            data-cms-instance="root"
            data-cms-image={'["copy","pages.Home.61"]'}
            data-cms-alt={'["copy","pages.Home.62"]'}
          />
        </div>
      </section>
    </>
  )
}
