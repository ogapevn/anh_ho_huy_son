# Banner sản phẩm trang chủ

Cập nhật ngày 29/12/2026. Thứ tự ảnh và slogan nhóm nằm trong `src/content/home-hero.ts`; thông điệp thương hiệu lấy từ `src/content/site.ts`.

Thông điệp chính: **Minolux - công nghệ sơn chuyên biệt cho từng vùng miền**.

| Nhóm             | Thứ tự không gian                                                | Slogan dưới thùng                                |
| ---------------- | ---------------------------------------------------------------- | ------------------------------------------------ |
| Trang trí, 6 ảnh | Ngoại thất, phòng ngủ, bếp, phòng khách, góc đọc sách, hành lang | Đẹp từng sắc màu. Ấm từng không gian.            |
| Giả đá, 3 ảnh    | Biệt thự, sảnh đón, mặt tiền nhà phố                             | Dấu ấn đá tự nhiên. Nâng tầm nét kiến trúc.      |
| Thể thao, 3 ảnh  | Tennis, pickleball, bóng rổ                                      | Sắc màu khơi hứng khởi. Chuyển động chạm đam mê. |

Banner chạy liên tục theo thứ tự trên, sau bóng rổ trở lại ngoại thất. Tiêu đề thương hiệu luôn hiển thị; liên kết đổi theo nhóm. Thùng ở giữa dùng 14 mẫu có ảnh thật từ MINOLUX: 8 trang trí, 4 giả đá, 2 thể thao. Mỗi lần đổi không gian sẽ đổi mẫu thùng cùng nhóm; vòng tiếp theo nối tiếp danh sách thùng thay vì bắt đầu lại, nhờ đó hiển thị đủ trong hai vòng ảnh. Đi lùi qua đầu/cuối vòng vẫn giữ đúng vị trí sản phẩm. Phần slogan, liên kết khám phá và ba nút chọn dòng sơn dưới thùng đã được bỏ khỏi giao diện theo yêu cầu. Các câu slogan trong bảng được giữ làm nội dung tham khảo.

Bố cục hiện tại tham khảo tinh thần [Outfit Carousel của MotionSites](https://motionsites.ai/preview/outfit-carousel): chủ thể chính ở giữa, các hình ảnh nhỏ hơn lùi sang hai bên để tạo chiều sâu. Thùng sơn nằm cố định ở tâm. Toàn bộ 12 ảnh kiến trúc nằm trong một dải cuộn liên tục trải hết chiều ngang màn hình; các ảnh ở xa thu nhỏ và nhạt dần, nhiều ảnh cùng xuất hiện ở hai bên. Dải trượt trong 900 ms, các ảnh đi qua phía sau thùng khi chuyển lượt. Khoảng trống ở giữa được tính theo kích thước thùng để ảnh không che sản phẩm. Nền lấy từ từng cảnh (`heroSlides[].background`), đổi cùng mỗi lượt ảnh thay vì chờ đổi nhóm sơn; màu chữ tự đổi trắng/tối theo độ sáng nền, thời gian chuyển màu 600 ms tham khảo banner KOVA. Màu nhấn còn lại lấy theo dòng sơn trong `home-hero.ts`. Tiêu đề thương hiệu đặt dưới vùng hiển thị sản phẩm. Dùng React, Swiper và CSS cùng thư viện ảnh MINOLUX hiện có.

Người dùng có thể kéo/vuốt cả trên thùng sơn. Bấm ảnh bên cạnh để chọn ảnh đó; bấm ảnh đang chọn hoặc thùng để mở trang tương ứng. Khi focus banner, phím trái/phải đổi ảnh, phím cách tạm dừng/phát. Nút tạm dừng chỉ hiện khi nhận focus bàn phím. Chế độ giảm chuyển động tắt tự chạy và các animation; đổi ảnh thủ công vẫn hoạt động. Khung dùng `overflow: clip` để focus ảnh xem trước ở mép màn hình không cuộn ngang banner. Giữ chiều cao ổn định giữa các nhóm trên desktop, tablet và mobile.

## Nguồn tài nguyên

### Thùng sơn chính thức đang dùng

Tải nguyên ảnh từ [website MINOLUX](https://minolux.com.vn/) ngày 29/12/2026. Danh mục API, trang sản phẩm, URL ảnh gốc, tên/alt tại nguồn và kích thước được lưu trong `docs/minolux-product-assets.json`. Script `node scripts/import-minolux-products.mjs` tải lại tài nguyên, cần mạng; build thông thường chỉ dùng file local, không gọi website ngoài.

| Nhóm      | File `minolux-bucket-{ID}.webp` | Mẫu                                           |
| --------- | ------------------------------- | --------------------------------------------- |
| Trang trí | 786                             | Super Glossy Pro                              |
| Trang trí | 825                             | Satin Nano                                    |
| Trang trí | 827                             | Glossy Nano                                   |
| Trang trí | 829                             | Glossy Pro                                    |
| Trang trí | 822                             | Sealer Pro                                    |
| Trang trí | 621                             | Sealer Nano                                   |
| Trang trí | 832                             | Waterproofing chống thấm màu                  |
| Trang trí | 834                             | Waterproofing đa năng                         |
| Giả đá    | 808, 811, 813, 815              | Stone: hoa cương, vương miện, gốm, ngọc thạch |
| Thể thao  | 272, 268                        | Premium Color, Premium Bitum                  |

Đã đối chiếu nhãn trên ảnh: trang Glossy Nano gắn nhầm ảnh 829 (Glossy Pro), nên dùng ảnh 827 trong thư viện; tiêu đề media 827 cũng ghi nhầm Satin Nano, nhưng nhãn trên thùng là Glossy Nano. Trang Premium Alkaline gắn ảnh 269 có nhãn Premium Color, nên **chưa đưa Alkaline vào banner** cho đến khi có ảnh đúng. Ảnh 269 được giữ để đối chiếu nguồn. Bốn mẫu Stone dùng cùng thiết kế nhãn chung do MINOLUX cung cấp; không tạo thêm nhãn để giả lập khác biệt.

Ảnh gốc có nền trắng, giữ nguyên file; CSS `mix-blend-mode: multiply` hòa nền trắng vào nền banner. Pipeline WebP tạo các kích thước responsive từ ảnh local, không chỉnh sửa chữ/nhãn sản phẩm.

### Hình minh họa trước đây và ảnh không gian

Người dùng đã đồng ý tự chọn đủ không gian và dùng hình minh họa tạm cho tài nguyên còn thiếu. Ba ảnh thùng AI dưới đây đã **ngừng dùng trong banner**, giữ lại làm lịch sử tài nguyên. Không bổ sung các tuyên bố về thông số kỹ thuật lên bao bì.

Các ảnh mới tạo bằng công cụ tích hợp **image_gen**, chế độ tạo ảnh, không dùng CLI. File gốc lưu trong `public/images/`; pipeline sẵn có tạo các kích thước WebP trong `public/images/optimized/` và cập nhật `src/content/image-manifest.json`. Ảnh thùng giữ kênh alpha để nền trong suốt.

| Tệp trong `public/images/`   | Nguồn                                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-bucket-decorative.png` | AI: minh họa thùng sơn trang trí, nền trong suốt                                                                                          |
| `hero-bucket-stone.png`      | AI: minh họa thùng sơn giả đá, nền trong suốt                                                                                             |
| `hero-bucket-sports.png`     | AI: minh họa thùng sơn thể thao, nền trong suốt                                                                                           |
| `hero-kitchen.png`           | AI: bếp với tường sơn xanh dịu                                                                                                            |
| `hero-stone-lobby.png`       | AI: sảnh với bề mặt sơn hiệu ứng đá                                                                                                       |
| `hero-stone-facade.png`      | AI: nhà phố với bề mặt sơn hiệu ứng đá                                                                                                    |
| `hero-tennis.png`            | Sao chép nguyên ảnh tennis từ bộ Stitch đi kèm: `wide_architectural_photograph_of_a_clean_outdoor_tennis_court_with_green_and/screen.png` |

Các ảnh còn lại được dùng lại từ thư viện dự án, không thay đổi file gốc: `visualizer-villa.jpg`, `space-bedroom-clean.jpg`, `living.jpg`, `reading.jpg`, `corridor.jpg`, `stone-villa.png`, `sports-court.png`, `sports.jpg`. Nguồn thư viện cũ được ghi trong `asset-manifest.json`.

## Prompt đã dùng

### Thùng trang trí

```text
Create a premium photorealistic paint bucket product concept for a Vietnamese MINOLUX paint brand website. ONE single closed 18-liter white cylindrical plastic architectural paint pail, white lid and subtle realistic handle, front three-quarter view camera at label height, centered fully in frame with generous transparent margin around entire bucket, isolated on true transparent background, soft studio light and soft contact shadow only. Clean understated professional packaging: large bold perfectly readable word MINOLUX in dark burgundy, below it smaller 'DECORATIVE', small line 'INTERIOR / EXTERIOR'. Crisp burgundy-red band around bottom third with an elegant minimal cream geometric house silhouette printed on the band. No technical claims, badges, certificates or extra products. This is a provisional packaging visualization, not an existing product photo. Beautiful realistic plastic material, accurate perspective, almost front-on, square composition, high resolution.
```

### Thùng giả đá

```text
Photorealistic isolated product concept for a MINOLUX Vietnamese architectural paint website. ONE single closed white cylindrical 18-liter plastic paint pail, white lid and real curved handle, front three-quarter almost front-on view at label height. True transparent background, centered fully in square frame with generous margin and gentle soft studio light, realistic material. Clean professional packaging: large exactly readable burgundy 'MINOLUX' logo text on upper white label, smaller text 'STONE EFFECT'. Lower third has warm charcoal-taupe band with subtle printed speckled granite finish and a minimal cream architectural column motif. No extra text, no certifications or technical claims, no other objects. Understated elegant provisional packaging mockup; harmonizes with a burgundy and cream paint brand. Whole bucket including lid and base visible. Soft contact shadow only.
```

### Thùng thể thao

```text
Photorealistic isolated product concept for a MINOLUX Vietnamese architectural paint website. ONE single closed white cylindrical 18-liter plastic paint pail, white lid and real curved handle, front three-quarter almost front-on view at label height. True transparent background, centered fully in square frame with generous margin, gentle soft studio light, realistic material. Clean professional packaging: large exactly readable burgundy 'MINOLUX' logo text on upper white label, smaller text 'SPORTS COURT'. Lower third has deep forest green band and an elegant minimal white geometric sports court line motif with a terracotta accent. No extra text, no certifications or technical claims, no other objects. Understated elegant provisional packaging mockup; harmonizes with a burgundy and cream paint brand. Whole bucket including lid and base visible. Soft contact shadow only.
```

### Phòng bếp

```text
Create a high-end realistic architectural interior photograph for a paint brand website hero. Contemporary Vietnamese minimalist kitchen, beautiful broad sage-green matte painted plaster wall occupying the upper central half, warm ivory adjoining painted walls, simple oak lower cabinets, pale stone island and one ceramic vase. Warm side daylight skims the smooth painted surfaces to show fine velvety finish; calm sophisticated lived-in architecture, perfectly coherent straight geometry. The paint finish and painted walls are the focal point, not appliances. Full architectural room view rather than macro surface. Editorial photography with natural shadows and tactile detail. Compose for portrait 4:5 crop, keep wall and island central, no people, no text, no logos, no watermark. High resolution.
```

### Sảnh giả đá

```text
High-end realistic architectural photograph for a Vietnamese decorative stone-effect paint website hero. Spacious modern villa entry lobby with broad warm greige SPECKLED GRANITE-EFFECT PAINT walls and square columns, seamless sprayed stone-effect coating with fine visible granular texture and NO masonry block joints, one dark wood entrance door, clean light floor, tiny understated bench. The wall coating covers 65 percent of composition, side daylight rakes across it to reveal finish. Beautiful coherent buildable architecture, elegant minimal furniture, warm refined editorial photograph. Emphasize stone-effect PAINT rather than polished marble slabs or actual stone cladding. Compose portrait 4:5, enough context to read as an architectural space, no people, no text, no logos, no watermarks. High resolution.
```

### Mặt tiền giả đá

```text
High-end realistic architectural photograph for a Vietnamese stone-effect paint website hero. Exterior of a beautiful contemporary two-storey tropical townhouse, broad charcoal-grey SPECKLED STONE-EFFECT PAINT facade panels around timber entry and a recessed balcony; seamless sprayed granite-effect coating with very fine visible granular texture, NO stone block joints, NO marble veins. Minimal plants at edges, warm soft morning sunlight skims the architectural painted surfaces. Paint finish is hero, facade occupies most of image, coherent buildable geometric architecture, quiet sophisticated editorial composition. Portrait 4:5 with house facade central and fully understandable, no people, no text, no logos, no watermark. High resolution.
```

## Kiểm tra

Kiểm thử E2E `homepage cycles twelve spaces with the matching paint bucket and no footer controls` duyệt hai vòng 12 ảnh, kiểm tra đủ 14 mẫu thùng/liên kết theo nhóm và không còn phần điều khiển dưới thùng, ảnh tải được, không tràn ngang và quay vòng hai chiều. Unit test `hero-sequence.test.ts` kiểm tra đủ mẫu và đi lùi/tiến qua ranh giới vòng. Ảnh giao diện lưu tại `docs/screenshots/home-hero-{decorative,stone,sports}-{desktop,tablet,mobile}.png` khi chạy kiểm thử này.

Kết quả ngày 29/12/2026: typecheck, lint, build 44 trang HTML, 42 unit/component test và 15 E2E liên quan cho bố cục sản phẩm trung tâm và tương tác carousel đều qua. E2E chạy Chrome desktop 1440×900, tablet 768×1024 và mobile 390×844; kiểm tra đủ 14 thùng trong hai vòng ảnh, kéo qua sản phẩm, nhấp ảnh xem trước, tạm dừng và đổi cài đặt giảm chuyển động giữa lúc trượt. Chiều cao banner được kiểm tra không đổi giữa 12 slide ở mỗi viewport.

Prettier qua cho toàn bộ file thay đổi. Kiểm tra định dạng toàn repo còn báo hai script có sẵn `scripts/capture-home-motion.mjs` và `scripts/compare-home-motion.mjs`; không sửa ngoài phạm vi banner.
