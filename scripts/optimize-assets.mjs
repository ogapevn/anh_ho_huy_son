import sharp from 'sharp'
import { readdir, mkdir, writeFile, stat } from 'node:fs/promises'
import { basename, extname } from 'node:path'

await mkdir('public/images/optimized', { recursive: true })
const manifest = {}
let originalBytes = 0
let optimizedBytes = 0
for (const file of (await readdir('public/images')).sort()) {
  if (!/\.(png|jpe?g|webp)$/i.test(file)) continue
  const input = `public/images/${file}`
  const source = sharp(input)
  const { width, height } = await source.metadata()
  if (!width || !height) throw new Error(`Cannot read image dimensions: ${file}`)
  const name = basename(file, extname(file))
  const variants = [
    ...new Set([320, 480, 640, 1280, width].filter((value) => value <= width)),
  ].sort((a, b) => a - b)
  const sources = []
  for (const size of variants) {
    const output = `/images/optimized/${name}-${size}.webp`
    await sharp(input)
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(`public${output}`)
    sources.push({ size, path: output })
  }
  const defaultSource = sources.find((item) => item.size >= Math.min(640, width)) || sources.at(-1)
  if (!defaultSource) throw new Error(`No image variant created: ${file}`)
  manifest[file] = {
    src: defaultSource.path,
    srcSet: sources.map((item) => `${item.path} ${item.size}w`).join(', '),
    width,
    height,
  }
  originalBytes += (await stat(input)).size
  optimizedBytes += (await stat(`public${sources.at(-1).path}`)).size
}
await writeFile('src/content/image-manifest.json', JSON.stringify(manifest, null, 2) + '\n')
await writeFile(
  'docs/image-optimization.json',
  JSON.stringify(
    {
      images: Object.keys(manifest).length,
      originalBytes,
      fullSizeWebpBytes: optimizedBytes,
      reductionPercent: Math.round((1 - optimizedBytes / originalBytes) * 100),
    },
    null,
    2,
  ) + '\n',
)
console.log(
  `Optimized ${Object.keys(manifest).length} images: ${(originalBytes / 1024 / 1024).toFixed(2)} MB → ${(optimizedBytes / 1024 / 1024).toFixed(2)} MB (full-size WebP).`,
)
