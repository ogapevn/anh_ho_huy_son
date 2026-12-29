import { defaultContent } from '../content/managed-content'
import type { ManagedContent } from '../content/managed-schema'
import { branches, colors, imageUrl, products, regions, spaces, stories } from '../content/catalog'

export interface PageMetadata {
  title: string
  description: string
  noindex?: boolean
  image?: string
  notFound?: boolean
}
const staticPages: Record<string, PageMetadata> = defaultContent.seo

export function getMetadata(
  pathname: string,
  content: ManagedContent = defaultContent,
): PageMetadata {
  const { colors, products, regions, spaces, stories, branches } = content.catalog
  const path = pathname.replace(/\/$/, '') || '/'
  if (path === '/admin' || path.startsWith('/admin/'))
    return { title: 'Quản trị nội dung', description: 'Quản trị website MINOLUX', noindex: true }
  if (content.seo[path]) {
    const meta = content.seo[path]
    return { ...meta, image: meta.image ? imageUrl(meta.image) : undefined }
  }
  for (const region of regions)
    if (path === `/vung-mien/${region.slug}`)
      return { title: region.title, description: region.intro }
  for (const story of stories)
    if (path === `/cau-chuyen/${story.slug}`)
      return { title: story.title, description: story.subtitle }
  for (const product of products)
    if (path === `/san-pham/${product.slug}`)
      return { title: product.title, description: product.description }
  for (const color of colors)
    if (path === `/bang-mau/${color.code}`)
      return {
        title: `${color.name} — ${color.code}`,
        description: `Khám phá sắc độ ${color.name} trong bảng màu MINOLUX.`,
      }
  for (const branch of branches)
    if (path === `/chi-nhanh/${branch.slug}`)
      return { title: branch.name, description: branch.description }
  for (const space of spaces)
    if (path === `/phoi-mau/khong-gian/${space.id}`)
      return {
        title: `Phối màu ${space.name}`,
        description: 'Áp dụng sắc độ theo từng vùng kiến trúc.',
      }
  if (path.startsWith('/bao-hanh/phieu/') || path.startsWith('/phoi-mau/phuong-an/'))
    return {
      title: 'Hồ sơ của bạn',
      description: 'Thông tin riêng tư trên phiên truy cập của bạn.',
      noindex: true,
    }
  return {
    title: 'Không tìm thấy trang',
    description: 'Đường dẫn không còn tồn tại. Khám phá câu chuyện từ trang chủ MINOLUX.',
    noindex: true,
    notFound: true,
  }
}

export const prerenderRoutes = [
  ...Object.keys(staticPages),
  ...regions.map((item) => `/vung-mien/${item.slug}`),
  ...stories.map((item) => `/cau-chuyen/${item.slug}`),
  ...products.map((item) => `/san-pham/${item.slug}`),
  ...colors.map((item) => `/bang-mau/${item.code}`),
  ...branches.map((item) => `/chi-nhanh/${item.slug}`),
  ...spaces.map((item) => `/phoi-mau/khong-gian/${item.id}`),
]
