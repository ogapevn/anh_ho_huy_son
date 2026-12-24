import { branches, colors, imageUrl, products, regions, spaces, stories } from '../content/catalog'
import { site } from '../content/site'

export interface PageMetadata {
  title: string
  description: string
  noindex?: boolean
  image?: string
  notFound?: boolean
}
const staticPages: Record<string, PageMetadata> = {
  '/': {
    title: 'Sắc màu từ nơi chốn',
    description: site.description,
    image: imageUrl('stone-villa.png'),
  },
  '/vung-mien': {
    title: 'Câu chuyện vùng miền',
    description: 'Khám phá sắc màu và kiến trúc ven biển, đồng bằng, đô thị và vùng cao.',
  },
  '/cau-chuyen': {
    title: 'Cảm hứng & câu chuyện sắc màu',
    description: 'Câu chuyện nơi chốn, ánh sáng và những chất liệu thân thuộc.',
  },
  '/san-pham': {
    title: 'Khám phá chất liệu',
    description: 'Cảm hứng và ứng dụng cho sơn đá, sơn thể thao cùng MINOLUX.',
  },
  '/bang-mau': {
    title: 'Bảng màu kiến trúc',
    description: 'Khám phá, tìm kiếm và so sánh những sắc độ lấy cảm hứng từ nơi chốn.',
  },
  '/bang-mau/so-sanh': {
    title: 'So sánh sắc màu',
    description: 'Đặt những sắc độ bạn yêu thích cạnh nhau.',
    noindex: true,
  },
  '/mau-da-luu': {
    title: 'Bộ sưu tập đã lưu',
    description: 'Màu sắc và phương án phối màu lưu trên thiết bị của bạn.',
    noindex: true,
  },
  '/phoi-mau': {
    title: 'Mẫu nhà phối màu',
    description: 'Thử màu theo vùng trên những phối cảnh nội thất và ngoại thất.',
  },
  '/tinh-luong-son': {
    title: 'Tính lượng sơn',
    description: 'Ước tính vật tư từ diện tích, số lớp, định mức và quy cách đóng gói bạn nhập.',
  },
  '/chi-nhanh': {
    title: 'Hệ thống chi nhánh',
    description: 'Kết nối nơi chốn, vật liệu và những câu chuyện địa phương.',
  },
  '/bao-hanh': {
    title: 'Tra cứu bảo hành',
    description: 'Xác thực trước khi xem hồ sơ và yêu cầu hỗ trợ bảo hành.',
    noindex: true,
  },
  '/ve-minolux': {
    title: 'Về MINOLUX',
    description: 'Cảm hứng đến từ nơi chốn. Chất liệu được phát triển để thích nghi.',
  },
  '/lien-he': {
    title: 'Kết nối & tư vấn',
    description: 'Chia sẻ nhu cầu về sắc màu, chất liệu và không gian sống.',
  },
  '/chinh-sach-bao-mat': {
    title: 'Thông tin & quyền riêng tư',
    description: 'Thông tin về dữ liệu lưu cục bộ, biểu mẫu và hồ sơ bảo hành.',
  },
  '/tim-kiem': {
    title: 'Tìm kiếm',
    description: 'Tìm màu sắc, vật liệu và câu chuyện bạn quan tâm.',
    noindex: true,
  },
}

export function getMetadata(pathname: string): PageMetadata {
  const path = pathname.replace(/\/$/, '') || '/'
  if (staticPages[path]) return staticPages[path]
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
