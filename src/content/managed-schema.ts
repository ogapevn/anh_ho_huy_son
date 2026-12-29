import { z } from 'zod'
import copyFields from './copy-fields.json' with { type: 'json' }
import editableNodes from './editable-nodes.json' with { type: 'json' }

const text = z.string().max(20_000)
const label = z.string().min(1).max(300)
const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/)
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,99}$/)
const hex = z.string().regex(/^#[\da-fA-F]{6}$/)
const appearanceKey = z
  .string()
  .max(2500)
  .refine(
    (value) =>
      value.split('/').every((part) => {
        if (part.startsWith('@')) {
          try {
            return /^\/(?:[\w-]+(?:\/[\w-]+)*)?$/.test(decodeURIComponent(part.slice(1)))
          } catch {
            return false
          }
        }
        const [node, instance, ...rest] = part.split('~')
        return (
          !rest.length &&
          Object.hasOwn(editableNodes, node) &&
          !!instance &&
          /^[\w%:.,-]+$/.test(instance)
        )
      }),
    'Đối tượng chỉnh sửa không hợp lệ.',
  )
const appearance = z.record(
  appearanceKey,
  z.strictObject({
    color: hex.optional(),
    backgroundColor: hex.optional(),
    fontSize: z.number().min(8).max(160).optional(),
    fontWeight: z.enum(['300', '400', '500', '600', '700', '800']).optional(),
    textAlign: z.enum(['left', 'center', 'right']).optional(),
    paddingTop: z.number().min(0).max(240).optional(),
    paddingBottom: z.number().min(0).max(240).optional(),
    marginTop: z.number().min(0).max(240).optional(),
    marginBottom: z.number().min(0).max(240).optional(),
    borderRadius: z.number().min(0).max(160).optional(),
    opacity: z.number().min(0).max(1).optional(),
    widthPercent: z.number().min(5).max(100).optional(),
    hidden: z.boolean().optional(),
  }),
)
const image = z.string().regex(/^[\w-]+(?:\.(?:png|jpe?g|webp))?$/)
export const safeLink = z
  .string()
  .max(2000)
  .refine((value) => {
    if (/^\/(?!\/)/.test(value))
      return (
        !value.includes('\\') &&
        ![...value].some((char) => char.charCodeAt(0) < 33) &&
        !value.split('/').includes('..')
      )
    try {
      const url = new URL(value)
      return url.protocol === 'https:' && !url.username && !url.password
    } catch {
      return false
    }
  }, 'Dùng đường dẫn nội bộ hoặc liên kết HTTPS hợp lệ.')
const regionId = z.enum(['coastal', 'urban', 'highland'])
const categoryId = z.enum(['decorative', 'stone', 'sports'])
const group = z.enum([
  'white-cream',
  'green',
  'orange-earth',
  'blue',
  'grey-neutral',
  'yellow',
  'red-pink',
])
const codes = z.array(id).max(100)
const navChild = z.strictObject({ label, to: safeLink })
const navigation = z
  .array(z.strictObject({ label, to: safeLink, children: z.array(navChild).max(30).optional() }))
  .min(1)
  .max(30)
const color = z.strictObject({ code: id, name: label, hex, group, collection: regionId })
const region = z.strictObject({
  id: regionId,
  slug,
  name: label,
  title: label,
  image,
  intro: text,
  climate: text,
  approach: text,
  colorCodes: codes,
})
const story = z.strictObject({
  slug,
  title: label,
  subtitle: text,
  image,
  secondaryImage: image,
  category: label,
  region: regionId,
  paragraphs: z.array(z.strictObject({ title: label, body: text })).max(100),
  colorCodes: codes,
})
const product = z.strictObject({
  slug,
  title: label,
  subtitle: text,
  image,
  texture: image,
  category: label,
  description: text,
  applications: z.array(label).max(100),
  colorCodes: codes,
})
const branch = z.strictObject({
  slug,
  name: label,
  province: label,
  area: regionId,
  image,
  description: text,
  demonstration: z.boolean(),
  address: text.optional(),
  phone: z
    .string()
    .regex(/^[+\d ()-]{0,40}$/)
    .optional(),
  hours: text.optional(),
})
const zone = z.strictObject({
  id,
  name: label,
  initialColor: id,
  path: z
    .string()
    .min(1)
    .max(50_000)
    .regex(/^[MmLlHhVvCcSsQqTtAaZz\d\s.,+eE-]+$/),
})
const space = z.strictObject({
  id: slug,
  name: label,
  category: z.enum(['exterior', 'interior']),
  image,
  width: z.number().int().min(1).max(20_000),
  height: z.number().int().min(1).max(20_000),
  zones: z.array(zone).min(1).max(50),
})
const bucket = z.strictObject({ image, name: label })
const category = z.strictObject({
  name: label,
  buckets: z.array(bucket).min(1).max(100),
  slogan: text,
  description: text,
  background: hex,
  accent: hex,
  to: safeLink,
})
const slide = z.strictObject({
  id: slug,
  category: categoryId,
  image,
  title: label,
  alt: text,
  background: hex,
})
const positive = z.number().positive().max(1_000_000)
const calculator = z.strictObject({
  mode: z.enum(['direct', 'floor']),
  area: positive,
  floors: z.number().int().min(1).max(100),
  wallFactor: positive,
  openings: z.number().min(0).max(1_000_000),
  ceiling: z.boolean(),
  coats: z.number().int().min(1).max(10),
  coverage: positive,
  primerCoverage: positive,
  wastePercent: z.number().min(0).max(100),
  packageLiters: positive,
  putty: z.boolean(),
  puttyRate: positive,
  bagKg: positive,
})
const dimension = z.number().int().min(50).max(800)
export const contentSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    appearance,
    site: z.strictObject({
      name: label,
      tagline: label,
      description: text,
      contactEmail: z.union([z.literal(''), z.email()]).optional(),
      contactPhone: z
        .string()
        .regex(/^[+\d ()-]{0,40}$/)
        .optional(),
      contactAddress: text.optional(),
      navigation,
    }),
    catalog: z.strictObject({
      colors: z.array(color).min(1).max(2000),
      colorGroups: z
        .array(z.strictObject({ value: group, label }))
        .min(1)
        .max(20),
      regions: z.array(region).min(1).max(3),
      stories: z.array(story).min(1).max(500),
      products: z.array(product).max(500),
      branches: z.array(branch).max(500),
      spaces: z.array(space).min(1).max(100),
    }),
    hero: z.strictObject({
      categories: z.strictObject({ decorative: category, stone: category, sports: category }),
      slides: z.array(slide).min(12).max(60),
    }),
    copy: z.record(
      z.string().regex(/^[\w.-]+$/),
      text.refine(
        (value) => !/^\s*(?:javascript|data|vbscript):/i.test(value),
        'Nội dung không được chứa URL thực thi.',
      ),
    ),
    seo: z.record(
      z.string().regex(/^\/(?:[\w-]+(?:\/[\w-]+)*)?$/),
      z.strictObject({
        title: label,
        description: text,
        image: image.optional(),
        noindex: z.boolean().optional(),
      }),
    ),
    settings: z.strictObject({
      calculator,
      banner: z.strictObject({
        delay: z.number().int().min(3000).max(60_000),
        duration: z.number().int().min(0).max(2000),
      }),
      theme: z.strictObject({
        productDesktop: dimension,
        productTablet: dimension,
        productMobile: dimension,
        sceneDesktop: dimension,
        sceneTablet: dimension,
        sceneMobile: dimension,
      }),
    }),
    media: z.record(
      z.string().regex(/^[\w-]+\.(?:png|jpe?g|webp)$/),
      z.strictObject({
        width: z.number().int().min(1).max(20_000),
        height: z.number().int().min(1).max(20_000),
        alt: text,
      }),
    ),
  })
  .superRefine((data, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: 'custom', path, message })
    const unique = (
      items: readonly Record<string, unknown>[],
      key: string,
      path: (string | number)[],
    ) => {
      const seen = new Set<unknown>()
      items.forEach((item, i) => {
        if (seen.has(item[key])) issue([...path, i, key], 'Mã hoặc đường dẫn bị trùng.')
        seen.add(item[key])
      })
    }
    for (const [key, items] of Object.entries(data.catalog))
      unique(
        items,
        key === 'colors'
          ? 'code'
          : key === 'spaces' || key === 'regions'
            ? 'id'
            : key === 'colorGroups'
              ? 'value'
              : 'slug',
        ['catalog', key],
      )
    unique(data.hero.slides, 'id', ['hero', 'slides'])
    const knownColors = new Set(data.catalog.colors.map((c) => c.code))
    const knownRegions = new Set(data.catalog.regions.map((r) => r.id))
    const checkImage = (name: string, path: (string | number)[]) => {
      const file = name.includes('.') ? name : `${name}.jpg`
      if (!Object.hasOwn(data.media, file)) issue(path, 'Ảnh chưa có trong thư viện.')
    }
    for (const key of ['regions', 'stories', 'products', 'branches', 'spaces'] as const)
      data.catalog[key].forEach((item, i) => {
        checkImage(item.image, ['catalog', key, i, 'image'])
        if ('colorCodes' in item)
          item.colorCodes.forEach((code, j) => {
            if (!knownColors.has(code))
              issue(['catalog', key, i, 'colorCodes', j], 'Mã màu không tồn tại.')
          })
        if ('secondaryImage' in item)
          checkImage(item.secondaryImage, ['catalog', key, i, 'secondaryImage'])
        if ('texture' in item) checkImage(item.texture, ['catalog', key, i, 'texture'])
        const linked = 'region' in item ? item.region : 'area' in item ? item.area : undefined
        if (linked && !knownRegions.has(linked))
          issue(['catalog', key, i], 'Vùng miền không tồn tại.')
      })
    data.catalog.colors.forEach((color, i) => {
      if (!knownRegions.has(color.collection))
        issue(['catalog', 'colors', i, 'collection'], 'Vùng miền không tồn tại.')
    })
    data.catalog.spaces.forEach((space, i) => {
      unique(space.zones, 'id', ['catalog', 'spaces', i, 'zones'])
      space.zones.forEach((zone, j) => {
        if (!knownColors.has(zone.initialColor))
          issue(['catalog', 'spaces', i, 'zones', j, 'initialColor'], 'Mã màu không tồn tại.')
      })
      const file = space.image.includes('.') ? space.image : `${space.image}.jpg`
      const dimensions = data.media[file]
      if (dimensions && (dimensions.width !== space.width || dimensions.height !== space.height))
        issue(['catalog', 'spaces', i, 'image'], 'Kích thước ảnh phải khớp với mặt nạ tô màu.')
    })
    data.hero.slides.forEach((slide, i) => checkImage(slide.image, ['hero', 'slides', i, 'image']))
    for (const [key, cat] of Object.entries(data.hero.categories))
      cat.buckets.forEach((bucket, i) =>
        checkImage(bucket.image, ['hero', 'categories', key, 'buckets', i, 'image']),
      )
    for (const [path, meta] of Object.entries(data.seo))
      if (meta.image) checkImage(meta.image, ['seo', path, 'image'])
    const publicRoutes = new Set([
      '/',
      '/vung-mien',
      '/cau-chuyen',
      '/san-pham',
      '/bang-mau',
      '/bang-mau/so-sanh',
      '/mau-da-luu',
      '/phoi-mau',
      '/tinh-luong-son',
      '/chi-nhanh',
      '/bao-hanh',
      '/ve-minolux',
      '/lien-he',
      '/chinh-sach-bao-mat',
      '/tim-kiem',
      ...data.catalog.regions.map((item) => `/vung-mien/${item.slug}`),
      ...data.catalog.stories.map((item) => `/cau-chuyen/${item.slug}`),
      ...data.catalog.products.map((item) => `/san-pham/${item.slug}`),
      ...data.catalog.colors.map((item) => `/bang-mau/${item.code}`),
      ...data.catalog.branches.map((item) => `/chi-nhanh/${item.slug}`),
      ...data.catalog.spaces.map((item) => `/phoi-mau/khong-gian/${item.id}`),
    ])
    for (const path of Object.keys(data.seo))
      if (!publicRoutes.has(path))
        issue(
          ['seo', path],
          'Chỉ cấu hình SEO cho trang công khai đang tồn tại. Tạo nội dung trước khi thêm SEO.',
        )
    for (const [key, kind] of Object.entries(copyFields)) {
      const value = data.copy[key]
      if (value === undefined) {
        issue(['copy', key], 'Trường nội dung bắt buộc không được xóa.')
        continue
      }
      if (kind === 'image') checkImage(value, ['copy', key])
      if (kind === 'link' && !safeLink.safeParse(value).success)
        issue(['copy', key], 'Liên kết không hợp lệ.')
      if (kind === 'video' && !safeLink.safeParse(value).success)
        issue(['copy', key], 'Đường dẫn video không hợp lệ.')
    }
    if (
      data.settings.calculator.mode === 'direct' &&
      data.settings.calculator.openings >= data.settings.calculator.area
    )
      issue(['settings', 'calculator', 'openings'], 'Diện tích cửa phải nhỏ hơn diện tích tường.')
  })
export type ManagedContent = z.infer<typeof contentSchema>
export const managedSections = [
  'site',
  'catalog',
  'hero',
  'copy',
  'seo',
  'settings',
  'media',
  'appearance',
] as const
export const contentVersionFile = 'src/content/managed/version.json'
export const contentFiles = Object.fromEntries(
  managedSections.map((key) => [key, `src/content/managed/${key}.json`]),
) as Record<(typeof managedSections)[number], string>
export function parseContentFiles(files: Record<string, unknown>): ManagedContent {
  z.strictObject({ schemaVersion: z.literal(1), editorVersion: z.literal(1) }).parse(
    files[contentVersionFile],
  )
  return contentSchema.parse({
    schemaVersion: 1,
    ...Object.fromEntries(managedSections.map((key) => [key, files[contentFiles[key]]])),
  })
}
