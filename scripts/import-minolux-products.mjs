import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const origin = 'https://minolux.com.vn'
const catalogUrl = `${origin}/wp-json/wc/store/v1/products?per_page=100`
const mediaUrl = `${origin}/wp-json/wp/v2/media?per_page=100&search=thung&_fields=id,title,alt_text,source_url`
const supplementaryIds = [827, 813, 815]
const categories = new Map([
  ['son-trang-tri', 'decorative'],
  ['son-gia-da', 'stone'],
  ['son-the-thao', 'sports'],
])

async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`Download failed: ${response.status} ${url}`)
  return response
}

function trustedUrl(value, pathPrefix) {
  const url = new URL(value)
  if (url.origin !== origin || !url.pathname.startsWith(pathPrefix) || url.username || url.password)
    throw new Error(`Unexpected source URL: ${value}`)
  return url.href
}

const catalog = await (await request(catalogUrl)).json()
if (!Array.isArray(catalog) || catalog.length > 100) throw new Error('Invalid product catalog')
const products = catalog.filter(
  (product) =>
    Number.isInteger(product.id) &&
    typeof product.name === 'string' &&
    Array.isArray(product.categories) &&
    Array.isArray(product.images) &&
    product.images.length &&
    product.categories.some((category) => categories.has(category.slug)),
)
const assets = new Map()
const media = await (await request(mediaUrl)).json()
if (!Array.isArray(media)) throw new Error('Invalid media catalog')
const supplementary = supplementaryIds.map((id) => {
  const image = media.find((item) => item.id === id)
  if (!image) throw new Error(`Missing supplementary image: ${id}`)
  return { id, src: image.source_url, name: image.title?.rendered, alt: image.alt_text }
})
await mkdir('public/images', { recursive: true })
for (const image of [...products.map((product) => product.images[0]), ...supplementary]) {
  if (!Number.isInteger(image.id) || image.id <= 0) throw new Error('Invalid product image ID')
  if (assets.has(image.id)) continue
  const sourceUrl = trustedUrl(image.src, '/wp-content/uploads/')
  const response = await request(sourceUrl)
  if (!/^image\/(png|jpe?g|webp)(?:;|$)/i.test(response.headers.get('content-type') || ''))
    throw new Error(`Unexpected image response: ${sourceUrl}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.length > 10 * 1024 * 1024) throw new Error(`Image is too large: ${sourceUrl}`)
  const metadata = await sharp(bytes).metadata()
  const extension = { png: 'png', jpeg: 'jpg', webp: 'webp' }[metadata.format]
  if (!extension || !metadata.width || !metadata.height)
    throw new Error(`Invalid image: ${sourceUrl}`)
  const file = `minolux-bucket-${image.id}.${extension}`
  await writeFile(`public/images/${file}`, bytes)
  assets.set(image.id, {
    imageId: image.id,
    file,
    sourceUrl,
    sourceName: String(image.name || ''),
    sourceAlt: String(image.alt || ''),
    width: metadata.width,
    height: metadata.height,
    hasAlpha: Boolean(metadata.hasAlpha),
  })
  console.log(`Saved ${file} (${metadata.width}×${metadata.height})`)
}

const inventory = products.map((product) => ({
  productId: product.id,
  name: product.name,
  category: categories.get(
    product.categories.find((category) => categories.has(category.slug)).slug,
  ),
  sourcePage: trustedUrl(product.permalink, '/'),
  image: assets.get(product.images[0].id),
}))
await writeFile(
  'docs/minolux-product-assets.json',
  JSON.stringify(
    {
      fetchedAt: new Date().toISOString(),
      source: catalogUrl,
      products: inventory,
      supplementarySource: mediaUrl,
      supplementaryImages: supplementary.map((image) => assets.get(image.id)),
    },
    null,
    2,
  ) + '\n',
)
console.log(`Imported ${assets.size} distinct images for ${inventory.length} product listings.`)
