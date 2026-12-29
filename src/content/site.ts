export const site = {
  name: 'MINOLUX',
  tagline: 'Công nghệ sơn chuyên biệt cho từng vùng miền',
  description:
    'Minolux - công nghệ sơn chuyên biệt cho từng vùng miền. Khám phá sơn trang trí, sơn giả đá và sơn thể thao cho không gian của bạn.',
  origin: import.meta.env.VITE_SITE_URL?.replace(/\/$/, '') || '',
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || '',
  contactPhone: import.meta.env.VITE_CONTACT_PHONE || '',
  contactAddress: import.meta.env.VITE_CONTACT_ADDRESS || '',
  apiUrl: import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '',
}

export const navigation = [
  { label: 'Về MINOLUX', to: '/ve-minolux' },
  {
    label: 'Sản phẩm',
    to: '/san-pham',
    children: [
      { label: 'Sơn đá', to: '/san-pham/son-da' },
      { label: 'Sơn thể thao', to: '/san-pham/son-the-thao' },
    ],
  },
  {
    label: 'Câu chuyện vùng miền',
    to: '/vung-mien',
    children: [
      { label: 'Ven biển', to: '/vung-mien/ven-bien' },
      { label: 'Đồng bằng & đô thị', to: '/vung-mien/dong-bang-do-thi' },
      { label: 'Vùng cao', to: '/vung-mien/vung-cao' },
      { label: 'Cảm hứng sắc màu', to: '/cau-chuyen' },
    ],
  },
  {
    label: 'Màu sơn',
    to: '/bang-mau',
    children: [
      { label: 'Bảng màu', to: '/bang-mau' },
      { label: 'Màu đã lưu', to: '/mau-da-luu' },
      { label: 'Mẫu nhà phối màu', to: '/phoi-mau' },
      { label: 'Tính lượng sơn', to: '/tinh-luong-son' },
    ],
  },
  { label: 'Chi nhánh', to: '/chi-nhanh' },
  { label: 'Bảo hành', to: '/bao-hanh' },
  { label: 'Liên hệ', to: '/lien-he' },
]
