# Quản trị nội dung MINOLUX

## Sửa trực tiếp trên website

Mở `/admin`, đăng nhập GitHub. Website thật mở cùng một thanh công cụ nhỏ, không phải màn hình biểu mẫu quản trị. Khi chế độ sửa bật, **chuột phải vào đối tượng trên trang** để mở ô chỉnh sửa ngay cạnh đối tượng:

- Chữ: sửa nội dung và xem kết quả ngay trên website.
- Ảnh/thùng sơn: chọn ảnh từ thư viện hoặc tải PNG/JPEG/WebP mới.
- Nút/menu/liên kết: đổi nhãn và đường dẫn.
- Khối nội dung: đổi màu chữ/nền, cỡ chữ, căn lề, độ đậm, khoảng cách, bo góc, chiều rộng hoặc ẩn.
- Dùng **Chọn khối cha** khi muốn sửa cả vùng bao ngoài; dùng **Đối tượng đã ẩn** để hiện lại phần đã ẩn.
- Có hoàn tác/làm lại. **Xuất bản** ghi source GitHub rồi theo dõi Vercel; sửa trên màn hình trước đó chỉ là nháp.

Có thể mở thẳng một trang với `?edit=1`; sau khi đăng nhập, chế độ sửa được giữ trong tab khi chuyển trang. Nút đóng cho trở lại chế độ xem website hoặc đăng xuất. Khách truy cập bình thường vẫn có menu chuột phải của trình duyệt và không có quyền sửa.

Website phát ra các điểm gắn nội dung/đối tượng `data-cms-*`. CSS tùy chỉnh được kiểm tra theo danh sách thuộc tính cho phép, lưu trong `src/content/managed/appearance.json` và áp dụng cả HTML dựng sẵn. Giao diện theo trang và từng bản ghi được định danh riêng để sửa một mục không đổi toàn bộ các mục khác. Không có trường nhận JavaScript/CSS tùy ý hoặc lệnh hệ thống.

Dữ liệu gốc vẫn được quản lý thành các JSON trong `src/content/managed/`; upload nằm trong `public/images/`. `/admin/content` giữ công cụ biểu mẫu nâng cao cho danh mục/SEO và nội dung chưa hiện trên trang; đây không phải luồng sửa mặc định. `/admin/preview` chỉ là khung xem nháp của công cụ nâng cao. Tính năng trực tiếp không dùng iframe để sửa website.

Luồng xuất bản: **sửa tại chỗ → kiểm tra → xuất bản GitHub → theo dõi Vercel**. Website giữ React/Vite/SSG, API chạy bằng Vercel Functions. Phải đưa code tính năng lên production branch trước khi API có thể đọc các file quản lý mới từ GitHub.

## Cấu hình Vercel một lần

1. Project Vercel phải kết nối repository GitHub trên; kiểm tra **Production Branch** là `main` (hoặc đặt `GITHUB_BRANCH` đúng nhánh thực tế).
2. Root Directory là thư mục có `package.json`, `vercel.json`, `src/`, `api/`. Build Command: `npm run build`; Output Directory: `dist`. Chọn Node.js LTS >=22.12 tương thích dependency đã khóa.
3. Trong GitHub → Settings → Developer settings → OAuth Apps, tạo OAuth App cho website. Homepage URL là domain production; Authorization callback URL chính xác: `https://DOMAIN/api/admin?action=callback`. Khai báo OAuth App này cho production, dùng app riêng nếu thử local.
4. Tạo fine-grained GitHub token chỉ truy cập repository này, quyền **Contents: Read and write** và **Commit statuses: Read** cho theo dõi kiểm tra. Người sở hữu token/commit phải có quyền deploy trong project Vercel. Không cần cấp quyền admin repository hoặc workflows. Nhánh yêu cầu PR sẽ chặn ghi trực tiếp; admin báo lỗi thay vì bỏ bảo vệ.
5. Điền các biến bên dưới vào **Vercel → Settings → Environment Variables → Production**. Không đặt secret vào biến `VITE_*`, không nhập token vào biểu mẫu admin và không gửi token trong chat.
6. Redeploy để Vercel Functions nhận cấu hình. Mở `/api/admin?action=session`: khi cấu hình đúng, trả `configured:true, authenticated:false`. Mở `/admin`, đăng nhập bằng tài khoản được cho phép rồi chuột phải vào đối tượng cần sửa.

| Biến server                  | Giá trị                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `ADMIN_ORIGIN`               | Origin HTTPS production, không có path/query; ví dụ `https://minolux.example` |
| `ADMIN_SESSION_SECRET`       | Secret ngẫu nhiên ít nhất 32 byte; tạo riêng bằng `openssl rand -base64 48`   |
| `ADMIN_GITHUB_USER_IDS`      | ID số GitHub của các quản trị viên, phân cách dấu phẩy; không phải username   |
| `GITHUB_OAUTH_CLIENT_ID`     | Client ID của OAuth App                                                       |
| `GITHUB_OAUTH_CLIENT_SECRET` | Client secret của OAuth App                                                   |
| `GITHUB_TOKEN`               | Fine-grained token ghi đúng repository                                        |
| `GITHUB_OWNER`               | `ogapevn`                                                                     |
| `GITHUB_REPO`                | `anh_ho_huy_son`                                                              |
| `GITHUB_BRANCH`              | `main` hoặc production branch thực tế                                         |

Có thể lấy ID GitHub công khai từ `https://api.github.com/users/USERNAME` (trường `id`). Mỗi người quản trị cần tài khoản GitHub nhưng không cần được đưa token repository. Khi thu hồi quyền, bỏ ID khỏi allowlist và redeploy; API kiểm tra allowlist và xác minh tài khoản GitHub trên mỗi yêu cầu có bảo vệ. Token OAuth bị thu hồi cũng làm phiên mất hiệu lực. Cookie phiên được mã hóa bằng JOSE, HttpOnly/Secure/SameSite và có hạn 8 giờ; CSRF/Origin được kiểm tra cho thao tác ghi.

Deployment preview không được đăng nhập hoặc ghi production. Khi chưa cấu hình, trang `/admin` hiển thị hướng dẫn và có **Xem thử sửa trực tiếp** dùng dữ liệu công khai; xuất bản và upload bị vô hiệu. Đây không phải cơ chế bỏ qua xác thực của API.

## Chỉnh sửa và xem trước

- Các danh mục có thêm, xóa và sắp xếp; mã/slug phải duy nhất. Không thể xuất bản nếu còn tham chiếu mã màu hoặc ảnh không tồn tại.
- Banner hiện cần ít nhất 12 cảnh để dải Swiper chạy vòng; mỗi nhóm phải có ít nhất một thùng. Giá trị ban đầu giữ 6 cảnh trang trí, 3 giả đá, 3 thể thao và 14 mẫu thùng. Có thể chỉnh ảnh/nền/thời gian và kích thước qua Cài đặt.
- Thư viện phối màu yêu cầu kích thước ảnh đúng với mặt nạ SVG. Đổi ảnh khác kích thước phải cập nhật mặt nạ phù hợp; hệ thống không tự suy luận vùng sơn.
- Các trường chữ được nhóm theo trang/thành phần và có tìm kiếm; trường ảnh chọn từ thư viện, trường liên kết kiểm tra đường dẫn. Không nhập HTML/script thực thi.
- Thông tin liên hệ có mặt trong JSON luôn được ưu tiên hơn `VITE_CONTACT_*`, kể cả chuỗi rỗng. Trường chưa có trong JSON vẫn kế thừa cấu hình môi trường cũ. URL backend và domain/secret vẫn là cấu hình triển khai, không phải nội dung CMS.
- Xem trước chạy cùng component website trong iframe cùng origin với dữ liệu nháp; không ghi Git. Trang công khai bên ngoài vẫn dùng bản đã deploy. Preview không phải deployment có thể chia sẻ; gửi URL `/admin/preview` riêng sẽ không có dữ liệu.

Nháp tự lưu **trên trình duyệt hiện tại**, tách theo tài khoản và revision. Không phải nháp đồng bộ nhiều máy. Ảnh gốc của nháp được giữ qua IndexedDB nếu trình duyệt cho phép; nếu đầy/chặn lưu trữ, có thông báo và cần giữ tệp để tải lại. Có thể xuất JSON để sao lưu/đối chiếu. Đăng xuất cho chọn giữ hoặc xóa nháp của tài khoản trên máy này; không lưu session/token GitHub trong localStorage.

## Ảnh mới

Tối đa 2 MiB/tệp, chỉ PNG/JPEG/WebP tĩnh và <=24 megapixel. Server đối chiếu định dạng thật, bỏ metadata, chuẩn hóa WebP tối đa 1600×1600, giữ tỉ lệ; ảnh nhỏ không bị phóng lớn. Ảnh thùng sơn/bố cục cũ không bị thay tự động.

Tải ảnh tạo blob GitHub chưa có trong nhánh và receipt có hạn 24 giờ; chưa tạo deployment. Khi xuất bản, ảnh `cms-UUID.webp`, registry và nội dung được đưa vào cùng commit. Receipt hết hạn phải tải lại ảnh để gia hạn; admin giữ tệp nháp nếu có thể. Build hiện có tạo các WebP responsive và image manifest. File ảnh cũ không tự xóa để bảo toàn tham chiếu/lịch sử.

Upload video lớn không đi qua API này; có thể chọn nguồn video đang quản lý trong trường nội dung. Nếu cần quản lý video dung lượng lớn, phải bổ sung lưu trữ upload trực tiếp như Vercel Blob.

## Xuất bản và xung đột

Nút **Xuất bản lên GitHub** tạo một commit, chỉ thay các file nội dung được cho phép và ảnh có receipt hợp lệ. GitHub cập nhật nhánh bằng fast-forward, không force-push. Nếu người khác hoặc lập trình viên đã sửa nhánh, admin trả xung đột, giữ nháp và cho xuất JSON/tải bản mới; không tự đè source.

Nếu kết nối mất sau khi bấm xuất bản, dùng **Thử lại thao tác cũ**. Admin giữ nguyên operation ID/payload; server tìm commit tương ứng trước khi ghi lại. Không xóa nháp/tạo thao tác mới khi kết quả chưa xác định. Phiên editor cũ không được ghi đè schema mới; chờ deployment rồi tải lại.

Có hai mốc khác nhau:

1. **Đã cập nhật source:** GitHub đã xác nhận commit. Vercel có thể vẫn đang build.
2. **Website đã cập nhật:** kiểm tra marker `/.well-known/minolux-build.json` trên đúng production domain cho thấy chính SHA đó. Thành công của preview/check GitHub không đủ để báo live.

Build lỗi giữ deployment production trước đó; commit nội dung vẫn còn trên GitHub. Sửa dữ liệu/lỗi build rồi xuất bản commit mới. Deployment của commit sau có thể thay thế bản đang theo dõi; UI hiển thị trạng thái thay thế khi đã xác minh được. Khôi phục bản cũ bằng nội dung cũ trên revision mới/commit mới, không reset lịch sử qua admin.

Các thiết bị truy cập cùng domain thấy bản mới sau deploy và tải lại trang; source clone ở máy lập trình cần `git pull`. Không có thao tác từ website tự ghi vào ổ đĩa các máy khác.

## Chạy và kiểm thử local

```sh
npm ci
npm run dev -- --port 5173
npm run check
npm run preview -- --port 4173
```

API local do Vite bridge phục vụ; preview dùng bundle `.admin-server/` tạo cùng build. `.env.local` có thể chứa cấu hình server để thử OAuth app local riêng, `ADMIN_ORIGIN=http://127.0.0.1:5173` chỉ được chấp nhận ngoài production/Vercel. Không thử publish repository production để kiểm thử: các test API dùng fake GitHub; E2E UI dùng route fixtures. Tắt cấu hình server khi chỉ muốn xem giao diện.

`vercel.json` giữ route `/api/admin` là function, route `/admin` là app shell/noindex. Preview iframe cần `frame-ancestors 'self'`/SAMEORIGIN; không đặt X-Frame-Options DENY lên `/admin/preview`. CSP cho phép API HTTPS đã cấu hình; nếu dùng backend public bên ngoài, có thể thu hẹp `connect-src` thành đúng origin khi vận hành. Cấu hình Firewall/giới hạn yêu cầu trên Vercel khi bật production; không dùng bộ nhớ một function làm rate limiter toàn cục.

Kết quả kiểm thử được ghi trong báo cáo triển khai. Chạy kiểm thử tự động không đồng nghĩa OAuth/token và deployment production đã được xác minh. Nếu thiếu quyền tài khoản Vercel/GitHub trong phiên làm việc, các bước cấp OAuth/token ở trên phải được chủ tài khoản thực hiện.

## Tham khảo

- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)
- [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github)
- [GitHub Git references](https://docs.github.com/en/rest/git/refs#update-a-reference)
- [GitHub OAuth flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)
