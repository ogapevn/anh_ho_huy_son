export type HeroCategoryId = 'decorative' | 'stone' | 'sports'

interface HeroCategory {
  name: string
  buckets: readonly [HeroBucket, ...HeroBucket[]]
  slogan: string
  description: string
  background: string
  accent: string
  to: string
}

interface HeroBucket {
  image: string
  name: string
}

interface HeroSlide {
  id: string
  category: HeroCategoryId
  image: string
  title: string
  alt: string
  background: string
}

export const heroCategories: Record<HeroCategoryId, HeroCategory> = {
  decorative: {
    name: 'Sơn trang trí',
    buckets: [
      {
        image: 'minolux-bucket-786.webp',
        name: 'MINOLUX Super Glossy Pro — sơn phủ ngoại thất siêu bóng',
      },
      { image: 'minolux-bucket-825.webp', name: 'MINOLUX Satin Nano — sơn phủ bóng nội thất' },
      { image: 'minolux-bucket-827.webp', name: 'MINOLUX Glossy Nano — sơn phủ bán bóng nội thất' },
      {
        image: 'minolux-bucket-829.webp',
        name: 'MINOLUX Glossy Pro — sơn phủ bán bóng ngoại thất',
      },
      {
        image: 'minolux-bucket-822.webp',
        name: 'MINOLUX Sealer Pro — sơn lót kháng kiềm nội thất',
      },
      {
        image: 'minolux-bucket-621.webp',
        name: 'MINOLUX Sealer Nano — sơn lót kháng kiềm ngoại thất',
      },
      { image: 'minolux-bucket-832.webp', name: 'MINOLUX Waterproofing — sơn chống thấm màu' },
      { image: 'minolux-bucket-834.webp', name: 'MINOLUX Waterproofing — chất chống thấm đa năng' },
    ],
    slogan: 'Đẹp từng sắc màu.\nẤm từng không gian.',
    description: 'Sắc màu cho ngoại thất và từng góc sống trong nhà.',
    background: '#F5F1E9',
    accent: '#A73D2A',
    to: '/phoi-mau',
  },
  stone: {
    name: 'Sơn giả đá',
    buckets: [
      { image: 'minolux-bucket-808.webp', name: 'MINOLUX Stone — sơn giả đá hoa cương' },
      { image: 'minolux-bucket-811.webp', name: 'MINOLUX Stone — sơn giả đá vương miện' },
      { image: 'minolux-bucket-813.webp', name: 'MINOLUX Stone — sơn giả đá gốm' },
      { image: 'minolux-bucket-815.webp', name: 'MINOLUX Stone — sơn giả đá ngọc thạch' },
    ],
    slogan: 'Dấu ấn đá tự nhiên.\nNâng tầm nét kiến trúc.',
    description: 'Chiều sâu chất liệu trên từng đường nét công trình.',
    background: '#EAE7E1',
    accent: '#756552',
    to: '/san-pham/son-da',
  },
  sports: {
    name: 'Sơn thể thao',
    buckets: [
      {
        image: 'minolux-bucket-272.webp',
        name: 'MINOLUX Premium Color — sơn phủ màu sân thể thao',
      },
      { image: 'minolux-bucket-268.webp', name: 'MINOLUX Premium Bitum — chống thấm sân thể thao' },
    ],
    slogan: 'Sắc màu khơi hứng khởi.\nChuyển động chạm đam mê.',
    description: 'Không gian dành cho tennis, pickleball và bóng rổ.',
    background: '#EAF0E6',
    accent: '#436A4A',
    to: '/san-pham/son-the-thao',
  },
}

// Keep each product range together: 6 decorative → 3 stone → 3 sports, then loop.
export const heroSlides: readonly HeroSlide[] = [
  {
    id: 'decorative-exterior',
    category: 'decorative',
    image: 'visualizer-villa',
    title: 'Ngoại thất · Sắc màu đón nắng',
    alt: 'Ngoại thất nhà sân vườn với các mảng tường sơn kem trong nắng chiều',
    background: '#F9F3E2',
  },
  {
    id: 'decorative-bedroom',
    category: 'decorative',
    image: 'space-bedroom-clean',
    title: 'Phòng ngủ · Dịu êm từng khoảng nghỉ',
    alt: 'Phòng ngủ với tường sơn trắng kem, giường gỗ và ánh sáng tự nhiên',
    background: '#4E7449',
  },
  {
    id: 'decorative-kitchen',
    category: 'decorative',
    image: 'hero-kitchen.png',
    title: 'Phòng bếp · Ấm những phút quây quần',
    alt: 'Phòng bếp hiện đại với mảng tường sơn xanh dịu và nội thất gỗ sáng',
    background: '#E8EDDF',
  },
  {
    id: 'decorative-living',
    category: 'decorative',
    image: 'living',
    title: 'Phòng khách · Kết nối những yêu thương',
    alt: 'Phòng khách mở ra sân vườn với các mảng tường sơn xám xanh',
    background: '#F3E5D2',
  },
  {
    id: 'decorative-reading',
    category: 'decorative',
    image: 'reading',
    title: 'Góc đọc sách · Một khoảng riêng đầy sắc',
    alt: 'Góc đọc sách có tường sơn màu đất ấm bên ghế bành và kệ sách',
    background: '#EAC7AD',
  },
  {
    id: 'decorative-corridor',
    category: 'decorative',
    image: 'corridor',
    title: 'Hành lang · Ánh sáng chạm sắc màu',
    alt: 'Hành lang vòm với tường sơn trắng ngà và bóng nắng qua cửa chớp',
    background: '#F1EBDD',
  },
  {
    id: 'stone-villa',
    category: 'stone',
    image: 'stone-villa.png',
    title: 'Biệt thự · Dấu ấn trên từng bề mặt',
    alt: 'Biệt thự có mặt tiền và cột phủ sơn hiệu ứng đá hạt màu xám',
    background: '#DDD6CC',
  },
  {
    id: 'stone-lobby',
    category: 'stone',
    image: 'hero-stone-lobby.png',
    title: 'Sảnh đón · Chiều sâu của chất liệu',
    alt: 'Sảnh biệt thự với mảng tường và cột phủ sơn hiệu ứng đá hạt màu be xám',
    background: '#E7DFD0',
  },
  {
    id: 'stone-facade',
    category: 'stone',
    image: 'hero-stone-facade.png',
    title: 'Nhà phố · Đường nét mang bản sắc',
    alt: 'Mặt tiền nhà phố hiện đại với các mảng sơn hiệu ứng đá xám than',
    background: '#C9C8BF',
  },
  {
    id: 'sports-tennis',
    category: 'sports',
    image: 'hero-tennis.png',
    title: 'Tennis · Khơi nhịp từng đường bóng',
    alt: 'Sân tennis ngoài trời với bề mặt sơn đỏ đất, viền sân xanh và vạch trắng',
    background: '#DDE6D7',
  },
  {
    id: 'sports-pickleball',
    category: 'sports',
    image: 'sports-court.png',
    title: 'Pickleball · Kết nối cùng đam mê',
    alt: 'Sân pickleball có bề mặt sơn xanh lam và xanh lá với đường biên trắng',
    background: '#DBE9E6',
  },
  {
    id: 'sports-basketball',
    category: 'sports',
    image: 'sports',
    title: 'Bóng rổ · Bật lên nguồn năng lượng',
    alt: 'Sân bóng rổ với bề mặt sơn đỏ đất và xám xanh trong khu kiến trúc hiện đại',
    background: '#EDD6C5',
  },
]
