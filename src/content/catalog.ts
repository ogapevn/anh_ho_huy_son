import type {
  Branch,
  ColorGroup,
  PaintColor,
  PaintProduct,
  Region,
  SpaceTemplate,
  Story,
} from './types'
import imageManifest from './image-manifest.json' with { type: 'json' }

// Source: desktop swatchesData in the supplied Stitch color-list template.
// These are design reference colors, not a certified physical product catalogue.
export const colors: PaintColor[] = [
  {
    name: 'Kem Vôi Cổ',
    code: 'MLX-101',
    hex: '#F2ECE1',
    group: 'white-cream',
    collection: 'urban',
  },
  {
    name: 'Rêu Đá Vùng Cao',
    code: 'MLX-402',
    hex: '#59634E',
    group: 'green',
    collection: 'highland',
  },
  {
    name: 'Đất Nung Hội An',
    code: 'MLX-305',
    hex: '#AE725C',
    group: 'orange-earth',
    collection: 'coastal',
  },
  {
    name: 'Xanh Lam Biển Sớm',
    code: 'MLX-508',
    hex: '#6B828E',
    group: 'blue',
    collection: 'coastal',
  },
  {
    name: 'Xám Đá Cuội',
    code: 'MLX-701',
    hex: '#A3A399',
    group: 'grey-neutral',
    collection: 'highland',
  },
  {
    name: 'Vàng Cát Nắng',
    code: 'MLX-204',
    hex: '#D6BC8B',
    group: 'yellow',
    collection: 'coastal',
  },
  { name: 'Hồng Đất Sét', code: 'MLX-602', hex: '#C28B7E', group: 'red-pink', collection: 'urban' },
  {
    name: 'Trắng Sương Mai',
    code: 'MLX-104',
    hex: '#F8F6F0',
    group: 'white-cream',
    collection: 'highland',
  },
  { name: 'Xanh Lá Tre Non', code: 'MLX-409', hex: '#8B9678', group: 'green', collection: 'urban' },
  { name: 'Lam Chàm Cổ', code: 'MLX-512', hex: '#3E515B', group: 'blue', collection: 'highland' },
  {
    name: 'Nâu Đất Phù Sa',
    code: 'MLX-311',
    hex: '#8C654E',
    group: 'orange-earth',
    collection: 'urban',
  },
  {
    name: 'Xám Tro Bếp',
    code: 'MLX-708',
    hex: '#66685E',
    group: 'grey-neutral',
    collection: 'highland',
  },
]

export const colorGroups: { value: ColorGroup; label: string }[] = [
  { value: 'white-cream', label: 'Trắng – Kem' },
  { value: 'yellow', label: 'Vàng' },
  { value: 'orange-earth', label: 'Cam – Đất' },
  { value: 'red-pink', label: 'Đỏ – Hồng' },
  { value: 'green', label: 'Xanh lá' },
  { value: 'blue', label: 'Xanh lam' },
  { value: 'grey-neutral', label: 'Xám – Trung tính' },
]

export const regions: Region[] = [
  {
    id: 'coastal',
    slug: 'ven-bien',
    name: 'Ven biển',
    title: 'Giữ sắc màu trước gió biển.',
    image: 'coast',
    intro:
      'Ở nơi đất liền gặp biển, sắc trắng của bọt sóng, màu cát ấm và xanh lam dịu mở ra một nhịp sống phóng khoáng.',
    climate:
      'Hơi muối, gió mạnh và nắng kéo dài đặt ra những yêu cầu riêng cho bề mặt ngoại thất. Sự thay đổi nhiệt độ và độ ẩm cần được cân nhắc từ khâu chuẩn bị nền.',
    approach:
      'Bắt đầu từ khảo sát độ ẩm, tình trạng nền và mức độ tiếp xúc hơi muối. Chọn hệ vật liệu phù hợp theo tư vấn kỹ thuật và đối chiếu mẫu màu tại công trình.',
    colorCodes: ['MLX-101', 'MLX-508', 'MLX-204', 'MLX-305'],
  },
  {
    id: 'urban',
    slug: 'dong-bang-do-thi',
    name: 'Đồng bằng & đô thị',
    title: 'Cùng ngôi nhà đi qua những mùa.',
    image: 'courtyard',
    intro:
      'Từ sân gạch đón mưa đến khoảng hiên ngập nắng, ngôi nhà đồng bằng lưu giữ ký ức trong từng sắc độ thân thuộc.',
    climate:
      'Những ngày nồm ẩm, mưa theo mùa và mật độ xây dựng làm thay đổi cách tường nhà đón sáng, thoát ẩm và tiếp xúc môi trường.',
    approach:
      'Tổ chức thông gió, xử lý nguồn ẩm và chuẩn bị nền là bước đầu tiên. Sắc kem ấm, đất nung và xanh tre kết nối vật liệu mới với ký ức nơi chốn.',
    colorCodes: ['MLX-101', 'MLX-602', 'MLX-409', 'MLX-311'],
  },
  {
    id: 'highland',
    slug: 'vung-cao',
    name: 'Vùng cao',
    title: 'Bền sắc giữa những tầng mây.',
    image: 'highland',
    intro:
      'Giữa đá, gỗ và những tầng sương, kiến trúc tìm cách ở lại nhẹ nhàng trong cảnh quan. Sắc rêu, xám đá và chàm nối ngôi nhà với núi rừng.',
    climate:
      'Sương mù, mưa kéo dài và chênh lệch nhiệt độ giữa ngày đêm ảnh hưởng tới độ ẩm của bề mặt và thời gian thi công.',
    approach:
      'Khảo sát hướng gió, độ ẩm nền và thời tiết trước thi công. Đối chiếu bảng màu dưới ánh sáng địa phương để giữ sự hài hòa với đá tự nhiên và gỗ.',
    colorCodes: ['MLX-402', 'MLX-701', 'MLX-512', 'MLX-104'],
  },
]

export const stories: Story[] = [
  {
    slug: 'mot-khoang-xanh-de-tho',
    title: 'Một khoảng xanh để thở',
    subtitle: 'Khi thiên nhiên trở thành một phần của không gian sống.',
    image: 'forest',
    secondaryImage: 'green-room',
    category: 'Cảm hứng sắc màu',
    region: 'highland',
    colorCodes: ['MLX-402', 'MLX-409', 'MLX-701', 'MLX-101'],
    paragraphs: [
      {
        title: 'Bốn sắc độ của sự tĩnh tại',
        body: 'Xanh không chỉ là màu của lá. Đó còn là lớp rêu trên đá, mặt nước dưới tán cây và ánh sáng dịu trên bức tường buổi sớm. Những sắc độ trầm giúp không gian tìm về nhịp điệu chậm rãi.',
      },
      {
        title: 'Góc thư giãn đón ánh sáng tự nhiên',
        body: 'Một khoảng cửa mở, chiếc ghế gỗ và bức tường xanh có thể tạo nên nơi nghỉ ngơi vừa đủ. Hãy quan sát màu ở nhiều thời điểm trong ngày trước khi lựa chọn sắc độ cho cả căn phòng.',
      },
      {
        title: 'Sắc màu đi cùng chất liệu bản địa',
        body: 'Kết hợp xanh rêu với gỗ mộc, vải thô và gốm tạo nên sự gần gũi. Những bề mặt có nhịp điệu khác nhau giúp màu sắc có chiều sâu mà vẫn giữ được cảm giác bình yên.',
      },
    ],
  },
  {
    slug: 'ngoi-nha-qua-mua-nom-am',
    title: 'Khi ngôi nhà đi qua những ngày nồm ẩm',
    subtitle: 'Thấu hiểu khí hậu, bắt đầu từ những bề mặt thân thuộc.',
    image: 'humid-house',
    secondaryImage: 'courtyard',
    category: 'Câu chuyện vùng miền',
    region: 'urban',
    colorCodes: ['MLX-101', 'MLX-311', 'MLX-409'],
    paragraphs: [
      {
        title: 'Nhịp sống chậm lại giữa làn hơi nước',
        body: 'Mùa nồm mang đến ánh sáng mềm và những thay đổi khó nhận thấy trên bề mặt. Sàn, tường và đồ gỗ đều cần được quan sát trong mối liên hệ với độ ẩm của không khí.',
      },
      {
        title: 'Cách kiến trúc thích ứng với mùa ẩm',
        body: 'Hiên sâu, lớp đệm và giải pháp thông gió là những kinh nghiệm đáng tham khảo. Khi sửa chữa, cần xác định nguyên nhân gây ẩm trước khi quyết định thay lớp hoàn thiện.',
      },
      {
        title: 'Bắt đầu từ điều kiện nền',
        body: 'Một lớp sơn đẹp bắt đầu từ bề mặt được chuẩn bị đúng. Kiểm tra nền cũ, nguồn thấm và hướng dẫn thi công của hệ sản phẩm là những bước không nên bỏ qua.',
      },
    ],
  },
  {
    slug: 'giu-sac-mau-truoc-gio-bien',
    title: 'Giữ sắc màu trước gió biển',
    subtitle: 'Từ cảnh quan duyên hải đến giải pháp cho bề mặt.',
    image: 'coast-terrace',
    secondaryImage: 'coast',
    category: 'Kiến trúc & nơi chốn',
    region: 'coastal',
    colorCodes: ['MLX-508', 'MLX-204', 'MLX-101'],
    paragraphs: [
      {
        title: 'Sắc độ từ bờ biển',
        body: 'Màu cát và đá thay đổi theo ánh nắng. Những sắc trung tính ấm kết hợp xanh lam gợi cảm giác thoáng đãng, đưa cảnh quan ven biển đến gần hơn với đời sống trong nhà.',
      },
      {
        title: 'Khi gió biển chạm vào bề mặt',
        body: 'Hơi muối và thời tiết tạo nên điều kiện sử dụng đặc thù. Khảo sát thực tế giúp nhận diện các vùng tiếp xúc trực tiếp và lựa chọn phương án chuẩn bị bề mặt phù hợp.',
      },
      {
        title: 'Để vẻ đẹp có thể ở lại lâu hơn',
        body: 'Đối chiếu mẫu thực, tuân thủ hệ thi công và bảo trì theo hướng dẫn của nhà sản xuất giúp việc lựa chọn màu gắn liền với điều kiện vận hành công trình.',
      },
    ],
  },
  {
    slug: 'goc-nho-mot-khoang-rieng',
    title: 'Góc nhỏ, một khoảng riêng',
    subtitle: 'Một sắc đất ấm cho những khoảnh khắc thuộc về mình.',
    image: 'reading',
    secondaryImage: 'terracotta',
    category: 'Không gian sống',
    region: 'urban',
    colorCodes: ['MLX-305', 'MLX-311', 'MLX-101'],
    paragraphs: [
      {
        title: 'Sự ấm áp của sắc đất',
        body: 'Đất nung gợi nhớ đến mái ngói, sân gạch và bàn tay người thợ. Trong một góc đọc sách, màu trầm ấm giúp ánh đèn và vân gỗ trở nên gần gũi.',
      },
      {
        title: 'Để ánh sáng kể tiếp câu chuyện',
        body: 'Quan sát mảng màu bên cửa sổ, dưới ánh đèn và trên các bề mặt lớn. Giữ lại khoảng thở bằng sắc kem và vật liệu tự nhiên để cân bằng không gian.',
      },
    ],
  },
]

export const products: PaintProduct[] = [
  {
    slug: 'son-da',
    title: 'Sơn đá',
    subtitle: 'Cảm hứng từ đá. Dấu ấn trên bề mặt.',
    image: 'stone-villa.png',
    texture: 'stone-texture.png',
    category: 'Vật liệu kiến trúc',
    description:
      'Sắc độ khoáng thạch và cấu trúc hạt gợi mở cách tiếp cận bề mặt từ vật liệu tự nhiên. Khám phá ứng dụng sơn đá trong các chi tiết và hình khối kiến trúc.',
    applications: ['Mặt đứng và hệ cột', 'Mảng tường trang trí', 'Chi tiết kiến trúc'],
    colorCodes: ['MLX-101', 'MLX-701', 'MLX-708', 'MLX-311'],
  },
  {
    slug: 'son-the-thao',
    title: 'Sơn thể thao',
    subtitle: 'Sắc màu của chuyển động.',
    image: 'sports-court.png',
    texture: 'sports',
    category: 'Bề mặt chuyên biệt',
    description:
      'Từ đường biên đến những mảng sân rộng, màu sắc tạo nhịp điệu cho không gian vận động. Khám phá cảm hứng cho sân tennis, pickleball và sân thể thao đa năng.',
    applications: ['Sân tennis', 'Sân pickleball', 'Không gian vận động đa năng'],
    colorCodes: ['MLX-409', 'MLX-508', 'MLX-305', 'MLX-104'],
  },
]

export const branches: Branch[] = [
  {
    slug: 'phuong-nam-sam-son',
    name: 'Phương Nam — Sầm Sơn',
    province: 'Thanh Hóa',
    area: 'coastal',
    image: 'coast',
    demonstration: true,
    description:
      'Hồ sơ chi nhánh minh họa từ thiết kế: kết nối câu chuyện khí hậu duyên hải với chất liệu và sắc màu cho công trình địa phương.',
  },
]

export const spaces: SpaceTemplate[] = [
  {
    id: 'biet-thu-san-vuon',
    name: 'Biệt thự sân vườn nhiệt đới',
    category: 'exterior',
    image: 'visualizer-villa',
    width: 512,
    height: 279,
    zones: [
      {
        id: 'main',
        name: 'Tường chính',
        initialColor: 'MLX-101',
        path: 'M166 36H238V105H166Z M290 36H345V95L318 122H166V108H290Z M101 107H164V121H101Z',
      },
      {
        id: 'accent',
        name: 'Tường hiên',
        initialColor: 'MLX-305',
        path: 'M401 126L475 100V258L401 233Z',
      },
      {
        id: 'column',
        name: 'Cột hiên',
        initialColor: 'MLX-701',
        path: 'M318 114L329 104V245L318 242Z',
      },
    ],
  },
  {
    id: 'phong-khach-mo',
    name: 'Phòng khách mở ra hiên nắng',
    category: 'interior',
    image: 'living',
    width: 512,
    height: 318,
    zones: [
      {
        id: 'main',
        name: 'Tường phía trên',
        initialColor: 'MLX-101',
        path: 'M0 0H103L294 52V105L267 98V80L0 32Z',
      },
      {
        id: 'accent',
        name: 'Mảng tường vườn',
        initialColor: 'MLX-402',
        path: 'M299 47L473 20V193L442 201V91L408 95V97L305 104V194L294 194V51Z',
      },
      {
        id: 'column',
        name: 'Trụ cửa',
        initialColor: 'MLX-701',
        path: 'M267 81L292 91V190L277 193V101L267 98Z',
      },
    ],
  },
  // Interior rings preserve windows and foreground details in SVG and PNG exports.
  {
    id: 'nha-vuon-mai-ngoi',
    name: 'Nhà vườn mái ngói — Đồng bằng',
    category: 'exterior',
    image: 'space-garden',
    width: 512,
    height: 286,
    zones: [
      {
        id: 'main',
        name: 'Tường đầu hồi',
        initialColor: 'MLX-101',
        path: 'M88 123L122 67L201 124V137H88Z M89 138H94V161H89Z M106 138H113V173H106Z M154 138H177V181H154Z',
      },
      {
        id: 'accent',
        name: 'Viền hiên',
        initialColor: 'MLX-701',
        path: 'M213 132L365 128V137H216Z',
      },
    ],
  },
  {
    id: 'biet-thu-ven-bien',
    name: 'Biệt thự ven biển',
    category: 'exterior',
    image: 'space-coastal',
    width: 512,
    height: 279,
    zones: [
      {
        id: 'main',
        name: 'Dải tường ban công',
        initialColor: 'MLX-101',
        path: 'M0 53L155 101V117L0 80Z M179 119H314V130H179Z M218 94H243V117H218Z',
      },
      {
        id: 'accent',
        name: 'Viền mái',
        initialColor: 'MLX-508',
        path: 'M178 76H313L306 84H187Z M0 0L115 0L145 31L135 39L114 18Z',
      },
    ],
  },
  {
    id: 'nha-pho-nang-gio',
    name: 'Nhà phố mặt tiền nắng gió',
    category: 'exterior',
    image: 'space-townhouse',
    width: 512,
    height: 286,
    zones: [
      {
        id: 'main',
        name: 'Khung mặt đứng',
        initialColor: 'MLX-701',
        path: 'M179 22H340V192H179Z M185 28H334V187H185Z M185 78H334V84H185Z M185 126H334V132H185Z M185 180H334V188H185Z',
      },
      {
        id: 'accent',
        name: 'Mảng tường tầng trệt',
        initialColor: 'MLX-101',
        path: 'M258 207H303V238L295 252H258Z M263 219H268V224H263Z M167 208H177V256H167Z',
      },
    ],
  },
  {
    id: 'phong-ngu-tinh-lang',
    name: 'Phòng ngủ tĩnh lặng — Vùng cao',
    category: 'interior',
    image: 'space-bedroom-clean',
    width: 512,
    height: 279,
    zones: [
      {
        id: 'main',
        name: 'Tường bên cửa sổ',
        initialColor: 'MLX-101',
        path: 'M129 15L153 0H353V144L330 151L309 153H254L248 161L225 160L201 157L190 165L178 175L160 177H129Z M280 66H310V106H280Z',
      },
      {
        id: 'accent',
        name: 'Tường đầu giường',
        initialColor: 'MLX-701',
        path: 'M356 0H512V272L498 266V207L493 192L465 184L455 181V119H366V143L356 146Z',
      },
    ],
  },
  {
    id: 'bep-va-phong-an',
    name: 'Bếp & phòng ăn kết nối sân trong',
    category: 'interior',
    image: 'space-dining',
    width: 512,
    height: 279,
    zones: [
      {
        id: 'main',
        name: 'Tường không gian chung',
        initialColor: 'MLX-101',
        path: 'M309 0H443V66L448 64V153H309Z M413 101L427 99L433 96L444 104L453 105L458 116L450 126L452 139L442 145L441 155H430L429 142L417 140L411 132L403 126L407 116L400 111Z',
      },
      {
        id: 'accent',
        name: 'Gờ cửa sân trong',
        initialColor: 'MLX-701',
        path: 'M159 70L171 77V173L159 168Z',
      },
    ],
  },
]

const imageMetadata: Record<
  string,
  { src: string; srcSet: string; width: number; height: number }
> = imageManifest
export function imageInfo(name: string) {
  const file = name.includes('.') ? name : `${name}.jpg`
  return imageMetadata[file] || { src: `/images/${file}`, srcSet: '', width: 512, height: 300 }
}
export const imageUrl = (name: string) => imageInfo(name).src
export const findColor = (code: string) => colors.find((color) => color.code === code)
export const findSpace = (id: string) => spaces.find((space) => space.id === id)
