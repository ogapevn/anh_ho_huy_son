# Kế hoạch website MINOLUX: giao diện tham chiếu KOVA, nội dung từ bộ Stitch

Ngày khảo sát và triển khai: 24/12/2026. Frontend đã được triển khai; xem [báo cáo bàn giao](delivery-report.md) để biết kết quả, kiểm thử và phần tích hợp còn phụ thuộc đầu vào. Các mô tả “hiện tại”, “chưa triển khai” bên dưới được giữ làm hồ sơ khảo sát trước khi viết mã.

## 1. Mục tiêu và cách hiểu yêu cầu

- Dùng KOVA làm chuẩn về hệ thống giao diện: header, menu, typography, màu, nút, card, chuyển động, khoảng cách và cách thích ứng màn hình.
- Dùng bộ `stitch_website_th_ng_hi_u_s_n 3` làm nguồn bố cục nội dung, hình ảnh phù hợp, câu chuyện vùng miền và các luồng tiện ích.
- Tạm dùng tên MINOLUX vì đây là thương hiệu trong mẫu. Tên chính thức, logo, thông tin doanh nghiệp được cấu hình riêng để thay thế tập trung.
- Ưu tiên làm đúng trang chủ desktop và mobile trước, sau đó tái sử dụng các thành phần cho toàn website.

**Điểm cần thống nhất về “giống 100%”:** bố cục toàn trang KOVA và bố cục mẫu Stitch khác nhau. Giữ bố cục Stitch, thay văn bản và hình ảnh sẽ làm ảnh chụp toàn trang khác KOVA. Kế hoạch này giả định giữ bố cục nội dung Stitch, tái hiện sát hệ thống giao diện và hành vi KOVA. Nếu yêu cầu là trùng từng pixel toàn trang KOVA, phải dùng cả bố cục KOVA; đây là thay đổi phạm vi cần giải quyết trước khi lập baseline hình ảnh.

Không chốt phần trăm giống khi chưa có bộ ảnh tham chiếu, viewport và danh sách khác biệt có chủ đích. Đầu ra đợt đầu phải là trang chủ có thể mở, kiểm tra và đối chiếu trực tiếp.

## 2. Kết quả khảo sát và giới hạn

### Dự án hiện tại

- React + Vite, mã JavaScript; `src/App.jsx` vẫn là trang khởi tạo.
- Chưa có router, mô hình dữ liệu nghiệp vụ, API hoặc bộ kiểm thử ứng dụng.
- Có 37 tệp `code.html`, 47 ảnh `screen.png` và hai tài liệu `DESIGN.md` trong thư mục mẫu. Đây là số tệp, không phải số trang độc lập cần triển khai.
- Nhiều màn là biến thể desktop/mobile hoặc các trạng thái của cùng chức năng; sẽ hợp nhất thành các page template responsive.
- Các mẫu có liên kết `#`, nội dung minh họa và một số vùng ảnh trống; cần lập danh sách thiếu trước khi viết trang.
- `npm run lint` và `npm run build` đã chạy thành công trên mã khởi tạo ngày khảo sát. Chưa có lệnh typecheck/test.
- Thư mục dự án hiện chưa thuộc Git repository; cần khởi tạo quản lý phiên bản trước khi bắt đầu thay đổi ứng dụng.

### KOVA

Đã tải và đọc HTML trang chủ, trang sản phẩm, trang bảng màu và CSS theme công khai. Công cụ trình duyệt không hoạt động trong phiên khảo sát, nên chưa xác nhận hình ảnh render, hover, animation hoặc hành vi mobile.

Các dấu hiệu đã xác nhận từ HTML/CSS:

- Màu nút chính `#d21921`, màu hover `#98171a`, chữ chính `#191919`.
- CSS khai báo Google Sans Flex cho nội dung và Beautique Display cho nhóm tiêu đề. Cần kiểm tra font thực sự tải, tệp font sẵn có và dấu tiếng Việt trước khi chốt typography.
- Header dùng `position: sticky`; CSS có các biến thể responsive cho header.
- Có slider ở banner, sản phẩm và nội dung; cần khảo sát tiếp trạng thái và thao tác thực tế.
- Có shadow và gradient; vì vậy quy tắc phẳng tuyệt đối trong `DESIGN.md` mẫu không được dùng làm chuẩn giao diện cho yêu cầu mới.
- Có nhiều media query quanh các ngưỡng 577, 769, 1025, 1281 và 1441 px. Phải kiểm tra ngưỡng chuyển bố cục thực tế trước khi chuẩn hóa breakpoint của ứng dụng.

Nguồn tham chiếu:

- [Trang chủ KOVA](https://kovapaint.com.vn/)
- [Danh sách sản phẩm](https://kovapaint.com.vn/san-pham/)
- [Bảng màu](https://kovapaint.com.vn/bang-mau/)
- [CSS giao diện khảo sát](https://kovapaint.com.vn/wp-content/themes/CanhCamTheme/styles/main.min.css?ver=1.2.8)

Việc KOVA có markup WordPress/WooCommerce không tạo yêu cầu đưa các nền tảng đó vào dự án React.

## 3. Quy tắc kết hợp hai nguồn thiết kế

| Hạng mục | Nguồn quyết định | Cách triển khai |
| --- | --- | --- |
| Header, menu, tìm kiếm, footer | KOVA | Đo và dựng lại thành component React; nhãn và thông tin dùng thương hiệu dự án |
| Font, màu UI, nút, card, khoảng cách trong component | KOVA | Đưa vào design token; ghi rõ thay thế nếu thiếu font/tài nguyên |
| Thứ tự khối trang chủ, nhịp kể chuyện | Stitch | Giữ mạch nơi chốn → khí hậu → sắc màu → vật liệu → tiện ích |
| Bố cục nội dung trang vùng miền và bài viết | Stitch | Giữ cấu trúc nội dung, áp dụng typography và thành phần theo KOVA |
| Màu sơn trong bảng màu | Dữ liệu MINOLUX | Không đổi mã màu sơn thành màu nhận diện đỏ của UI |
| Luồng tính sơn, phối màu, bảo hành | Stitch + yêu cầu nghiệp vụ | Triển khai trạng thái và xử lý thực; bổ sung lỗi, tải dữ liệu, kết quả rỗng |
| Ảnh công trình, nội dung, logo, thông tin doanh nghiệp | Bộ mẫu + tài nguyên chính thức của dự án | Lập manifest, thay ảnh thiếu; không đưa thông tin doanh nghiệp KOVA vào nội dung MINOLUX |
| Chuyển động và responsive | KOVA, điều chỉnh theo nội dung Stitch | Kiểm tra desktop, cảm ứng, bàn phím và giảm chuyển động |

## 4. Cấu trúc trang và tuyến đường đề xuất

| Nhóm | Tuyến đường | Nguồn nội dung |
| --- | --- | --- |
| Trang chủ | `/` | Bản trang chủ cập nhật và bản MINOLUX có nhóm tiện ích |
| Vùng miền | `/vung-mien`, `/vung-mien/:slug` | Ven biển; đồng bằng & đô thị; vùng cao |
| Câu chuyện | `/cau-chuyen`, `/cau-chuyen/:slug` | Khoảng xanh để thở; nồm ẩm; câu chuyện ven biển |
| Sản phẩm/chất liệu | `/san-pham`, `/san-pham/:slug` | Sơn đá, sơn thể thao; bổ sung danh mục từ dữ liệu thực |
| Bảng màu | `/bang-mau`, `/bang-mau/:code` | Danh sách, lọc và chi tiết màu |
| So sánh và màu lưu | `/bang-mau/so-sanh`, `/mau-da-luu` | Màn so sánh và lưu màu |
| Phối màu | `/phoi-mau`, `/phoi-mau/khong-gian/:id`, `/phoi-mau/phuong-an/:id` | Thư viện, chọn không gian, chọn màu, áp dụng vùng, xem trước/sau |
| Tính lượng sơn | `/tinh-luong-son` | Biểu mẫu và kết quả desktop/mobile |
| Chi nhánh | `/chi-nhanh`, `/chi-nhanh/:slug` | Danh sách, bộ lọc và chi nhánh riêng |
| Bảo hành | `/bao-hanh`, `/bao-hanh/phieu/:id` | Xác thực, danh sách, chi tiết và hỗ trợ |
| Thông tin | `/ve-minolux`, `/lien-he` | Biên soạn từ dữ liệu doanh nghiệp đã xác nhận |
| Trạng thái | Trang 404, lỗi tải, kết quả rỗng | Bổ sung cho hoạt động thực tế |

Các đường dẫn tĩnh như `so-sanh` phải được router phân biệt với mã màu động. Không tạo các trang tách biệt chỉ vì mẫu có cả desktop và mobile.

Mạch trang chủ dự kiến:

1. Header và banner với câu chuyện “Mỗi sắc màu, một cảm giác thuộc về”.
2. Nơi chốn và khí hậu Việt Nam: “Mỗi vùng đất có một nhịp sống”.
3. Câu chuyện sắc màu nổi bật: “Một khoảng xanh để thở”.
4. Không gian sống và các bảng màu gợi ý.
5. Ba chương vùng miền: ven biển, đồng bằng & đô thị, vùng cao.
6. Vật liệu: sơn đá, sơn thể thao và các sản phẩm có dữ liệu chính thức.
7. Công cụ: tính lượng sơn, bảng màu, phối màu nhà.
8. Chi nhánh, liên hệ và footer.

Thứ tự trên là bản kết hợp để triển khai thử; phải đối chiếu với một biến thể Stitch được chọn làm nguồn chính, tránh ghép tất cả biến thể vào một trang quá dài.

## 5. Kiến trúc kỹ thuật

Giữ React + Vite để tận dụng dự án hiện có. Chuyển phần ứng dụng sang TypeScript ngay khi xây nền vì mã hiện tại chỉ là starter; chưa có API ứng dụng cần bảo toàn. Không đưa toàn bộ HTML xuất từ Stitch hoặc JavaScript theme KOVA vào React.

```text
src/
  app/                 # Khởi tạo, router và các provider thực sự cần thiết
  components/
    layout/            # Header, navigation, footer, khung trang
    ui/                # Button, field, dialog, tabs, pagination
    content/           # Các khối ảnh/chữ, story card, product card
  features/
    colors/            # Tìm, lọc, so sánh, lưu màu
    visualizer/        # Vùng sơn, lịch sử thao tác, xuất ảnh
    calculator/        # Input, định mức, công thức và kết quả
    branches/          # Tìm kiếm và chi tiết chi nhánh
    warranty/          # Phiên xác thực, danh sách phiếu và hỗ trợ
  pages/               # Ghép component và feature theo route
  content/             # Nội dung có kiểu dữ liệu và tham chiếu tài nguyên
  services/            # API và lưu trữ trình duyệt
  styles/              # Token, reset, typography và style dùng chung
public/
  images/
  fonts/
```

- Dùng CSS variables và CSS Modules; không thêm Tailwind chỉ vì HTML mẫu dùng Tailwind CDN.
- React Router phục vụ routing; khóa phiên bản sau khi kiểm tra tương thích với dự án thực tế.
- Dữ liệu tĩnh có kiểu rõ ràng: `Story`, `Region`, `PaintProduct`, `PaintColor`, `SpaceTemplate`, `Branch`. Chỉ tạo abstraction API khi có dữ liệu cần lấy từ server.
- Các bộ lọc có thể chia sẻ được lưu ở query string; trạng thái tạm thời dùng state cục bộ.
- Màu yêu thích và bản phối lưu cục bộ có phiên bản dữ liệu, kiểm tra dữ liệu lỗi và xử lý hết dung lượng. Không lưu OTP hoặc hồ sơ bảo hành trong localStorage.
- Không cần Redux, animation framework hoặc component library lớn ở giai đoạn đầu. Chỉ thêm thư viện slider nếu chức năng thực tế vượt quá khả năng CSS/native và component nhỏ có thể bảo trì.
- Trang nội dung công khai cần HTML có nội dung tại build/prerender, metadata riêng từng route, sitemap và canonical. Chọn cách prerender sau thử nghiệm tương thích ngắn; không coi SPA chỉ đổi title sau khi tải là hoàn tất SEO.
- Trang bảo hành dùng dữ liệu động, không prerender dữ liệu cá nhân và không đưa vào sitemap.
- Nội dung nhiều người biên tập có thể chuyển sang CMS qua lớp truy cập dữ liệu; xây màn quản trị/CMS mới chưa nằm trong ước lượng frontend.

## 6. Các chức năng cần làm đúng

### Bảng màu

- Tìm theo tên/mã; lọc nhóm màu và vùng cảm hứng; hiển thị kết quả rỗng và xóa lọc.
- Xem chi tiết, lưu/bỏ lưu và so sánh tối đa bốn màu theo mẫu.
- Mã màu và tên là định danh hiển thị; không dùng màu sắc làm dấu hiệu trạng thái duy nhất.
- Màu render từ dữ liệu chính thức; cảnh báo sai lệch màn hình theo nội dung mẫu.

### Tính lượng sơn

- Tách công thức thành hàm thuần, độc lập UI; không dùng các số kết quả minh họa làm công thức.
- Công thức cơ bản với định mức `m²/lít/lớp`: lượng sơn = diện tích × số lớp ÷ định mức. Nếu định mức đã bao gồm cả hệ lớp thì không nhân số lớp lần nữa.
- Bột bả có đơn vị và định mức riêng; quy đổi bao/thùng theo quy cách thực tế và làm tròn lên khi xuất số lượng mua.
- Nếu suy ra diện tích tường từ diện tích sàn, phải hiển thị hệ số, nguồn và cho phép điều chỉnh; thiếu định mức được xác nhận thì chưa bật kết quả mang tính khuyến nghị sản phẩm.
- Kiểm tra số âm, số không, số không hữu hạn, phần thập phân và trường hợp định mức thiếu; ghi rõ phạm vi ước tính, trần, cửa và hao hụt.

### Phối màu

- Đợt đầu dùng các ảnh mẫu có vùng sơn được chuẩn bị trước bằng SVG mask hoặc ảnh mask, giữ bóng và kết cấu bề mặt.
- Hỗ trợ chọn vùng, đổi màu, hoàn tác/làm lại, đặt lại, xem trước/sau và lưu phương án.
- Thử nghiệm một phối cảnh ở đầu dự án để xác nhận chất lượng mask và khả năng xuất ảnh; tài nguyên phải phục vụ cùng origin hoặc có CORS phù hợp.
- Ảnh người dùng tải lên và tự động nhận diện tường là phạm vi bổ sung; không suy diễn chức năng này từ việc mẫu cho chọn một ảnh thư viện.

### Chi nhánh, liên hệ và bảo hành

- Tìm chi nhánh theo địa phương, xem địa chỉ/liên hệ/chỉ đường; danh sách vẫn dùng được khi bản đồ không tải.
- Form có validation ở client và server, trạng thái đang gửi, gửi lại và thông báo thất bại rõ ràng.
- Bảo hành thật cần API và dịch vụ OTP: giới hạn gửi/thử, mã hết hạn/dùng một lần, kiểm tra quyền truy cập mỗi phiếu tại server và phiên an toàn.
- Giấu danh sách phiếu đến khi xác thực thành công; không tải toàn bộ hồ sơ rồi chỉ che bằng giao diện.
- Phân biệt lỗi mạng, phiên hết hạn, không có phiếu và không được phép truy cập. Tải tài liệu phiếu cũng phải kiểm tra quyền.
- Khi API chưa sẵn sàng, chỉ làm bản demo được ghi rõ và dùng dữ liệu giả; không hiển thị thông báo gửi OTP hoặc tiếp nhận hỗ trợ thành công như dịch vụ thật.

## 7. Trình tự triển khai và đầu ra

Ước lượng sơ bộ cho một kỹ sư toàn thời gian, tài nguyên được cung cấp kịp thời: **24–32 ngày công cho frontend và tích hợp API đã có**. Đây là ước lượng trước khảo sát trực quan, chưa phải cam kết lịch.

| Đợt | Công việc | Đầu ra kiểm tra được | Ngày công |
| --- | --- | --- | --- |
| 1 | Chụp/đo KOVA và kiểm kê 37 mẫu; thống nhất phạm vi độ giống; thử một mask phối màu | Bộ ảnh tham chiếu, bảng đo, manifest tài nguyên, ma trận trang và trạng thái | 2–3 |
| 2 | TypeScript, router, token, layout, component nền và kiểm tra tự động | Header/footer và bộ UI chạy được ở các viewport mục tiêu | 2 |
| 3 | Trang chủ dùng nội dung Stitch và hệ giao diện KOVA | Trang chủ desktop/mobile, ảnh đối chiếu và danh sách sai khác | 3–4 |
| 4 | Vùng miền, câu chuyện, sản phẩm và chi nhánh | Các template dùng chung, dữ liệu mẫu có kiểu, đường dẫn đầy đủ | 4–5 |
| 5 | Bảng màu, so sánh/lưu, tính lượng sơn và phối màu | Các luồng thao tác hoàn chỉnh, kiểm thử nghiệp vụ | 6–8 |
| 6 | API chi nhánh/form/bảo hành đã có, prerender và SEO | Xử lý lỗi thực, phiên xác thực, HTML và metadata theo route | 4–6 |
| 7 | Đối chiếu giao diện, thiết bị thật, hiệu năng và sửa lỗi | Báo cáo nghiệm thu, bản build, hướng dẫn chạy và triển khai | 3–4 |

Nếu phải xây mới backend, cơ sở dữ liệu, quản lý hồ sơ và tích hợp nhà cung cấp OTP, dự trù thêm khoảng **10–20 ngày công** sau khi xác định nghiệp vụ. CMS/admin riêng, nhập dữ liệu lớn và phối màu từ ảnh tải lên được ước lượng riêng.

Không triển khai hàng loạt trang khi header, typography và trang chủ còn lệch chuẩn; hoàn thiện một lát cắt đại diện giúp tránh sửa cùng lỗi trên mọi trang. Có thể chuẩn bị nội dung và dữ liệu trong lúc tinh chỉnh giao diện.

## 8. Kiểm thử và tiêu chí nghiệm thu

### Đối chiếu hình ảnh

- Lưu snapshot tham chiếu có ngày chụp; khởi đầu ở viewport CSS 390×844, 768×1024 và 1440×900, DPR thống nhất.
- Chụp thêm quanh điểm chuyển menu/cột và kiểm tra tràn ở chiều rộng 360 px. Kích thước chính thức điều chỉnh theo lần khảo sát render đầu tiên.
- Cố định font đã tải, slide đang chọn, trạng thái menu, dữ liệu và chuyển động trước khi chụp; không so hai ảnh ở thời điểm animation khác nhau.
- So khung trang, vị trí, tỷ lệ ảnh, typography, đường viền, shadow, màu và hành vi. Dùng ảnh overlay/diff kết hợp xem trực tiếp; không suy ra “giống 99%” từ một ngưỡng pixel tùy ý.
- Vùng đổi nội dung theo yêu cầu được đánh dấu trong báo cáo. Các block kết hợp Stitch dùng bản baseline riêng; không che toàn bộ khác biệt nội dung rồi tuyên bố toàn trang trùng KOVA.

### Hành vi và chất lượng

- Typecheck, lint và build đều phải qua; thêm lệnh chuẩn vào `package.json`.
- Unit test có ý nghĩa cho công thức tính sơn, quy đổi/làm tròn, giới hạn so sánh và lịch sử phối màu.
- Integration/E2E cho tìm màu → so sánh → lưu; chọn không gian → phối màu → khôi phục; tính lượng sơn; OTP sai/hết hạn; truy cập phiếu không có quyền.
- Dùng Vitest/Testing Library cho logic và tương tác component; Playwright cho luồng tích hợp và ảnh chụp, sau khi xác nhận môi trường browser automation hoạt động.
- Kiểm tra tải chậm, API lỗi, ảnh lỗi, không có kết quả, storage hỏng và submit lặp. Hủy/bỏ qua response cũ khi thay bộ lọc liên tục.
- Bàn phím dùng được menu/dialog/slider; có focus rõ, nhãn input, thông báo lỗi gắn đúng trường và hỗ trợ `prefers-reduced-motion`.
- Không còn nút giả, liên kết `#` ngoài anchor có chủ đích, ảnh vỡ hoặc lỗi console trong các luồng bàn giao.
- Ảnh có kích thước khai báo, responsive source; ưu tiên ảnh hero, lazy-load ảnh dưới màn hình; tách mã công cụ phối màu khỏi trang nội dung.
- Mục tiêu hiệu năng để kiểm tra sau khi có bản thật: LCP ≤ 2,5 giây, CLS ≤ 0,1, INP ≤ 200 ms tại phân vị 75 khi có dữ liệu thực. Lab test trước phát hành không thay thế đo người dùng thực.
- Nội dung và định mức kỹ thuật phải truy vết được nguồn; các mục chưa xác nhận không xuất bản như thông số chính thức.

## 9. Đầu vào và các rủi ro ảnh hưởng tiến độ

1. **Chuẩn độ giống:** quyết định KOVA ở cấp toàn trang hay hệ giao diện khi giữ bố cục Stitch. Giả định hiện tại là hệ giao diện.
2. **Tài nguyên:** cần tên/logo chính thức, ảnh gốc đủ chất lượng và font được phép dùng. Sai font hoặc thiếu ảnh làm sai xuống dòng và tỷ lệ bố cục.
3. **Nội dung:** chọn một trang chủ Stitch làm nguồn chính; cung cấp danh mục sản phẩm, mã màu, định mức và thông tin chi nhánh đã xác nhận. Các con số thành tích trong KOVA không được chuyển thành thành tích MINOLUX.
4. **Phối màu:** chất lượng mask là yếu tố quyết định; giải quyết thử nghiệm trước khi hứa chất lượng cho toàn bộ thư viện.
5. **Dịch vụ:** cần hợp đồng API, môi trường thử nghiệm, cơ chế phiên và nhà cung cấp OTP để đưa bảo hành vào hoạt động thật.
6. **Vận hành:** xác định hosting có hỗ trợ deep link/prerender, domain, đầu mối cập nhật nội dung và nơi nhận form. Chi phí hosting, SMS và bản đồ chưa nằm trong ngày công.

Những đầu vào chưa có không chặn việc dựng trang chủ và các template bằng nội dung hiện hữu. Chúng chặn nghiệm thu dữ liệu chính thức hoặc chức năng tích hợp tương ứng.

## 10. Phạm vi của kế hoạch này

Đã hoàn thành khảo sát nguồn cục bộ, kiểm tra HTML/CSS KOVA và kiểm tra lint/build ban đầu. Tài liệu này là đầu ra của yêu cầu lên kế hoạch. Chưa thay đổi ứng dụng, cài thư viện, khởi tạo Git, dựng backend hoặc triển khai website.

## 11. Cập nhật sau triển khai

Đã triển khai ứng dụng React + TypeScript, 44 đường dẫn HTML dựng sẵn, các trang nội dung và luồng bảng màu, phối màu, tính sơn, chi nhánh, liên hệ, bảo hành. Có 7 phối cảnh với mask riêng và xuất PNG; tài nguyên được lưu cục bộ, tối ưu WebP và phục vụ nén HTTP.

Đã bổ sung bộ tham chiếu KOVA và ảnh ứng dụng trên desktop/tablet/mobile. Typecheck, lint, 40 kiểm thử unit/component, 66 kiểm thử E2E và build đã qua. Sau tối ưu ảnh hero, 6 kiểm thử route/ảnh chụp được chạy lại và đều qua. Báo cáo bàn giao liên kết đầy đủ bằng chứng và số đo hiệu năng lab.

Giao diện áp dụng hệ thiết kế KOVA với nội dung/bố cục Stitch; không tuyên bố toàn trang trùng từng pixel. Backend, SMS, dữ liệu doanh nghiệp và định mức chính thức chưa được cung cấp; các chức năng tương ứng có adapter và chế độ minh họa được ghi rõ. Chưa nghiệm thu trên thiết bị vật lý hoặc triển khai tên miền thật.
