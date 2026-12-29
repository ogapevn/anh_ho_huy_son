# Thiết kế admin MINOLUX trên Vercel

Trạng thái: người dùng đã duyệt triển khai. Cập nhật sau đó: yêu cầu sửa trực tiếp trên website bằng chuột phải thay vì giao diện quản trị; `/admin` là cổng đăng nhập rồi mở website cùng toolbar/inspector tại chỗ. Biểu mẫu nâng cao giữ ở `/admin/content`.

## Mục tiêu và bối cảnh

Người dùng muốn `/admin` sửa toàn bộ thông tin công khai của website, tự cập nhật source và đẩy Git để thiết bị khác xem được. Người dùng đã xác nhận hosting là **Vercel**. Repository hiện tại là `ogapevn/anh_ho_huy_son`, nhánh local `main`; chưa có cấu hình Vercel hoặc thông tin project/token trong source.

Website đang dùng React 19, TypeScript, Vite và SSG. Nội dung nằm ở `src/content/site.ts`, `catalog.ts`, `home-hero.ts`, metadata và nhiều chuỗi viết trực tiếp trong component. Chưa có backend admin hoặc xác thực. Cần chuyển các nội dung công khai thành dữ liệu có cấu trúc, giữ nguyên giao diện và nghiệp vụ các công cụ đang có.

Git là nguồn dữ liệu chính thức. Sau xuất bản, các thiết bị truy cập cùng URL Vercel thấy bản mới khi deployment thành công. Bản clone trên máy lập trình vẫn cần `git pull`; GitHub không tự ghi vào ổ đĩa các máy đó.

## Phương án và lựa chọn đề xuất

1. **Vercel Functions + GitHub API (chọn):** giữ hosting hiện có, không cần VPS/database; chức năng xuất bản ghi một commit gồm nội dung và tài nguyên, Vercel tự build/deploy từ production branch.
2. Backend Node.js thường trực và git checkout: phù hợp VPS nhưng cần thêm hosting/lưu trữ, không phù hợp yêu cầu chỉ dùng Vercel.
3. CMS bên ngoài: có công cụ quản trị sẵn, nhưng thêm nhà cung cấp và vẫn cần tích hợp các trang/phối màu tùy chỉnh.

Quyết định kỹ thuật của người triển khai: dùng Vercel Functions cùng origin cho admin API; đăng nhập GitHub với danh sách tài khoản được phép; token ghi repository chỉ có ở server. Không chạy `git push` hoặc sửa filesystem deployment trong function. GitHub API tạo commit/cập nhật nhánh là thao tác tương đương push source.

## Phạm vi chỉnh sửa

Mọi nội dung công khai hiện có phải có mục chỉnh sửa; không chỉ trang chủ:

- Thương hiệu: tên, slogan, mô tả, liên hệ, logo/chữ phụ, footer, bản quyền.
- Menu: nhãn, liên kết, mục con, thứ tự.
- Trang chủ: toàn bộ tiêu đề, đoạn văn, CTA, ảnh/video đang chọn, danh sách nội dung nổi bật.
- Banner: cảnh, ảnh, alt, màu nền từng cảnh, nhóm, thùng sơn, thứ tự, thời gian chuyển; giữ thiết kế thùng lớn/cảnh nhỏ và tiêu đề phía dưới làm giá trị khởi tạo.
- Sản phẩm, câu chuyện, vùng miền, chi nhánh: thêm/sửa/xóa/sắp xếp; nội dung chi tiết, ảnh và liên kết màu.
- Bảng màu: tên, mã, màu HEX, nhóm, vùng miền; kiểm tra tham chiếu trước khi xóa/đổi mã.
- Không gian phối màu: tên, ảnh, kích thước và các vùng tô; phần đường SVG có chế độ nâng cao, kiểm tra hợp lệ.
- Các trang giới thiệu, liên hệ, chính sách, tìm kiếm, trang danh sách và các nhãn/hướng dẫn/empty state trên công cụ công khai.
- Cấu hình hiển thị và giá trị mặc định tính sơn, có giới hạn và kiểm tra số.
- SEO: title, description, ảnh chia sẻ theo trang; route mới từ danh mục được đưa vào prerender/sitemap như hiện tại.
- Thư viện ảnh: chọn ảnh đang có, tải PNG/JPEG/WebP, sửa alt, xem kích thước.

“Toàn bộ thông tin” là dữ liệu/nội dung/cấu hình hiển thị. Admin không có ô chạy lệnh hoặc sửa tùy ý TSX, dependency, biến môi trường, token, nghiệp vụ xác thực hay hồ sơ bảo hành khách hàng. Các nội dung vận hành riêng tư không được đưa vào Git/public bundle.

## Trải nghiệm quản trị

`/admin` có bố cục riêng, không dùng header/footer của website. Sidebar gồm Tổng quan, Thương hiệu & menu, Trang chủ & banner, Các trang, Sản phẩm, Câu chuyện, Vùng miền, Bảng màu, Không gian, Chi nhánh, Thư viện, SEO, Xuất bản.

Các biểu mẫu dùng nhãn tiếng Việt, tìm kiếm, danh sách, thêm/xóa/sắp xếp, báo lỗi ngay tại trường. Văn bản dài dùng textarea/khối nội dung; không nhận HTML thực thi. Mục nâng cao có trình sửa dữ liệu JSON có kiểm tra, không phải cách duy nhất để sửa nội dung thường dùng.

Luồng chính:

1. Mở `/admin` → Đăng nhập GitHub → kiểm tra ID tài khoản có trong allowlist.
2. Tải nội dung mới nhất từ nhánh production kèm SHA nguồn; không dùng snapshot cũ của deployment làm dữ liệu để ghi.
3. Chỉnh các mục; xem trước bằng cùng component website và dữ liệu nháp. Bản xem trước không thay dữ liệu công khai, không phát sinh commit.
4. Lưu nháp trên trình duyệt hiện tại; nhãn chỉ rõ nháp chưa đồng bộ thiết bị khác. Không lưu session/token vào localStorage. Ảnh nháp dùng IndexedDB hoặc giữ file trong phiên nếu dung lượng không đủ, báo rõ tình trạng lưu.
5. Trang Xuất bản cho xem danh sách thay đổi và thông điệp commit. Bấm **Xuất bản lên GitHub** là thao tác được ủy quyền ghi source, không hỏi xác nhận lặp.
6. Hiển thị SHA/link commit khi GitHub xác nhận; tiếp tục theo dõi deployment của đúng commit nếu được phép đọc trạng thái.
7. Chỉ báo **Website đã cập nhật** khi deployment production tương ứng thành công. Nếu chưa xác định, báo **Đã cập nhật source — đang chờ Vercel** kèm liên kết kiểm tra.

Khi có thay đổi chưa xuất bản, cảnh báo trước khi rời trang. Đăng xuất xóa cookie và đóng phần dữ liệu chỉ dành cho admin. Nháp công khai trên trình duyệt được gắn tài khoản, hỏi giữ/xóa tại lần đăng xuất.

## Dữ liệu và tích hợp frontend

- Tạo các JSON có schema version trong `src/content/managed/`: site/navigation, home/banner, catalog, page copy, SEO/theme/tool defaults. Chia theo miền để diff dễ đọc; tránh một blob mã nguồn tùy ý.
- Tách type/schema runtime dùng chung cho frontend và API; từ chối unknown key, sai kiểu, giá trị quá dài và tham chiếu không tồn tại.
- Nội dung mang schema version và yêu cầu editor version do server quản lý. Nếu functions/editor đang triển khai không hỗ trợ nội dung ở HEAD mới, chặn ghi, giữ nháp và yêu cầu chờ deployment/tải lại; không ép dữ liệu mới qua schema cũ.
- Adapter giữ các export đang dùng trong `site.ts`, `catalog.ts`, `home-hero.ts` trong lúc chuyển đổi; không thay public API không cần thiết.
- Toàn bộ trang công khai đọc cùng mô hình nội dung qua provider/selectors; không để preview đọc các snapshot `site/catalog/hero` cố định ở module scope. Các helper như tra màu, chọn thùng và tính route nhận dữ liệu qua tham số khi cần. Preview override chỉ trong cây React của nó, không mutate singleton dùng chung. Dữ liệu mặc định vẫn được import khi build SSG; metadata và route generation dùng cùng JSON.
- Chuyển các truy cập hiện có như `regions[0]`, `stories[0]` sang selector có fallback trước khi cho xóa nội dung. Không xóa mục đang được tham chiếu mà không sửa tham chiếu. Mô hình banner giữ ít nhất 12 cảnh và ít nhất một thùng mỗi nhóm cho cấu hình Swiper hiện có; biểu mẫu giải thích giới hạn thay vì cho lưu rồi crash. Danh mục không bắt buộc có thể rỗng và phải có empty state phù hợp.
- Tách các chuỗi đang viết cứng vào page-copy có khóa ổn định; không dùng thao tác tìm/thay thế trên file TSX khi admin xuất bản.
- Giữ thứ tự route, khả năng truy cập, responsive, chức năng phối màu/tính sơn/bảo hành. `/admin` và preview không có trong sitemap, luôn noindex và không cache dữ liệu API.
- Không sửa URL backend/secret trong CMS. Thông tin liên hệ chuyển sang JSON công khai; trường có mặt trong JSON luôn thắng biến môi trường cũ, kể cả chuỗi rỗng do admin chủ động xóa; chỉ fallback `VITE_CONTACT_*` khi trường chưa tồn tại ở dữ liệu chuyển đổi. Giao diện phải phân biệt giá trị kế thừa với giá trị admin đã lưu.

## API và bảo mật

Các Vercel Functions đặt dưới `api/admin/`, xử lý auth, session, content, media, publish và deployment status. Request thay đổi dữ liệu phải xác thực session, kiểm tra Origin cố định và CSRF, giới hạn body, timeout và số lượng thao tác.

Đề xuất đăng nhập GitHub để không xây kho mật khẩu riêng: OAuth state ràng buộc cookie HttpOnly/Secure/SameSite, callback cố định, redirect nội bộ; session có hạn và được bảo vệ bằng thư viện chuẩn. API đối chiếu ID GitHub ổn định trong allowlist. Người không có quyền không đọc được API admin. Tắt endpoint ghi nếu thiếu cấu hình hoặc đang trên preview environment không được cho phép.

OAuth client secret, session secret, GitHub repository token lưu ở Vercel server env, tuyệt đối không dùng `VITE_*`, không commit `.env`, không trả token ra JSON hoặc log. OAuth đăng nhập và quyền ghi Git là hai phạm vi độc lập; token ghi là fine-grained token giới hạn đúng repository, Contents write; quyền đọc trạng thái deployment nếu dùng phải được ghi rõ trong hướng dẫn.

Không nhận repository, nhánh, URL GitHub API hoặc đường dẫn file tùy ý từ client. Server cố định repo/branch từ cấu hình và allowlist file CMS/media. Liên kết chỉ chấp nhận route nội bộ, HTTPS, email/điện thoại đúng trường; từ chối javascript/data URLs ở nội dung. Văn bản React được escape; không dùng dangerouslySetInnerHTML với input admin.

Không dùng bộ nhớ một instance serverless làm rate limiter có đảm bảo toàn cục. Tận dụng chống thử đăng nhập của OAuth và cấu hình Vercel Firewall khi đưa vào production. Giới hạn request/tác vụ tại API vẫn bắt buộc.

## Upload trên Vercel

- Giới hạn raw image 2 MiB, dưới request limit mặc định; ảnh lớn hơn báo rõ và yêu cầu tối ưu trước. Không hứa upload video lớn qua API này; chọn video có sẵn/URL HTTPS đã được quản lý. Nếu sau này cần upload video lớn, mở rộng bằng Blob trực tiếp với ủy quyền server.
- Server kiểm tra signature/format thật, dimensions/pixel limit bằng Sharp, bỏ metadata và tạo WebP an toàn. Từ chối SVG/HTML hoặc định dạng không được cho phép.
- Upload tạo GitHub blob chưa tham chiếu, không tạo commit/deployment mỗi ảnh. Server đặt tên `public/images/cms-<UUID>.webp` để tương thích pipeline ảnh hiện đang đọc thư mục phẳng; không lấy đường dẫn/tên file ghi từ client. Server trả receipt có xác thực ràng buộc tài khoản, blob/path/kích thước/hạn dùng; publish chỉ nhận asset đã được xác nhận. Preview ảnh bằng object URL/file local.
- Khi xuất bản, thêm asset và registry nội dung trong cùng commit. Build hiện có tạo các biến thể ảnh và image manifest. File không được nội dung tham chiếu không tự bị xóa, tránh làm hỏng lịch sử hoặc liên kết.
- Receipt hết hạn phải được cấp lại qua upload file ảnh còn giữ trong nháp trước khi xuất bản; không bỏ qua kiểm tra chữ ký/hạn dùng hoặc bỏ ảnh khỏi nội dung một cách âm thầm.

## Xuất bản source/Git và xử lý lỗi

1. Client gửi revision SHA đã tải, JSON nháp, receipt ảnh và thông điệp; server xác thực toàn bộ lần nữa.
2. Server đọc HEAD hiện tại; nếu khác revision, trả 409 và giữ nháp, yêu cầu tải/đối chiếu bản mới. Không tự ghi đè sửa đổi của người khác.
3. Tạo Git blobs/tree dựa trên tree nguồn, chỉ thay managed JSON và ảnh được phép; tạo commit có parent là revision đó. Các file code/secret khác giữ nguyên.
4. Cập nhật branch reference với `force: false`. Nếu nhánh đã thay đổi trong lúc xử lý, GitHub phải từ chối non-fast-forward; báo xung đột. Không force-push.
5. Client tạo operation UUID trước request đầu; server tính digest dữ liệu chuẩn hóa và ghi operation ID/digest/base revision vào metadata commit. Cùng operation không được ghi nội dung khác. Với timeout sau request ghi, kiểm tra commit/nhánh để khôi phục thao tác trước khi retry; SHA chỉ nhận được sau thành công không đủ làm idempotency key. Nếu chưa thể xác định do GitHub gián đoạn, giữ trạng thái chưa rõ và nháp, không tự tạo commit mới.
6. Không chạy build trong serverless request. Vercel Git integration build production branch bằng pipeline hiện có (schema validation, typecheck, optimize ảnh, SSG). Build lỗi giữ website production cũ và báo rõ source đã có commit nhưng deployment thất bại.
7. GitHub deployment status/check chỉ là tín hiệu đang build. Build tạo marker công khai chứa `VERCEL_GIT_COMMIT_SHA`, không có secret. Kiểm tra marker trên đúng production origin với no-store/cache-busting trước khi báo website production đã cập nhật. Success của preview không được coi là production success. Nếu deployment mới hơn đã thay thế commit đang theo dõi, hiển thị trạng thái đã được bản mới hơn thay thế và cho tải nội dung mới. Không báo thành công khi dữ liệu trạng thái thiếu/chưa kết thúc. Không cung cấp chức năng rollback ghi đè lịch sử; phục hồi nội dung tạo commit mới trên HEAD mới.

Tên nhánh mặc định đề xuất `main`, có thể cấu hình đúng production branch trong Vercel. Branch protection yêu cầu PR sẽ chặn direct publish; cần cấu hình phù hợp hoặc mở rộng luồng PR, không tự bỏ bảo vệ.

## File và ranh giới dự kiến

- `src/content/managed/`, types/schema/adapters: dữ liệu và kiểm tra.
- `src/features/admin/`: UI, biểu mẫu, API client, draft, preview, publishing state.
- `api/admin/` và modules server riêng: OAuth/session, GitHub adapter, validation/upload, handlers.
- `vercel.json`: route admin/API/static pages, headers và cấu hình function; không fallback API sang HTML.
- Cập nhật router/client deferred pages/SSG/robots/metadata và script build cần thiết.
- `.env.example`, README, `docs/admin.md`: cấu hình và vận hành, luôn dùng placeholder cho secret.

Không đưa code server hoặc token/config nhạy cảm vào client imports. Chỉ thêm dependency có mục đích rõ: OAuth/session chuẩn, validation dùng chung và Vercel types nếu cần; dùng Sharp hiện có cho ảnh và chuyển sang production dependency khi API import để Vercel đóng gói đúng.

## Kiểm thử và tiêu chí hoàn thành

- Unit: schema sai/đúng, giới hạn trường, slug/mã trùng, tham chiếu thiếu, URL nguy hiểm, tính revision, allowlist đường dẫn, publish conflict/retry.
- API: chưa đăng nhập/không có quyền/CSRF sai/Origin sai, session hết hạn, upload giả MIME/quá lớn, GitHub 401/403/409/422/429/timeout, thiếu cấu hình. Dùng fake GitHub server/fixtures; không gọi ghi repo thật trong test.
- Component/E2E: login states, chỉnh mỗi miền dữ liệu, preview, lưu/khôi phục nháp, lỗi trường, xung đột revision, publish thành công/đang deploy/deploy lỗi; desktop/mobile. Không dùng auth bypass ở production.
- Regression: tất cả chức năng website hiện tại, hero 12 cảnh/14 thùng/nền, SSG metadata/sitemap và không lộ bí mật trong dist.
- Chạy format cho file sửa, typecheck, lint, unit/API, build và E2E phù hợp. Tài liệu phân biệt kết quả mock/local với việc đã xác minh production.
- Kiểm thử live chỉ khi đã có OAuth/Vercel/GitHub cấu hình hợp lệ; xuất bản nội dung mẫu lên production không tự thực hiện để thử.

## Cấu hình cần từ chủ project khi bật thật

- GitHub OAuth App và callback domain production; danh sách ID tài khoản admin.
- GitHub fine-grained token, đúng owner/repository/production branch và quyền ghi/đọc trạng thái cần thiết.
- Session secret, admin origin; chỉ nhập vào Vercel Environment Variables, không gửi secret trong chat.
- Project Vercel kết nối đúng repo, root directory, build command/output directory, production branch. Chưa có liên kết/tài khoản Vercel trong workspace để tự cấu hình từ phiên hiện tại.

Có thể triển khai và kiểm thử toàn bộ bằng fake API trước khi có secret. Endpoint thật phải fail closed và trang admin hướng dẫn cấu hình, không giả lập thông báo đã push/deploy.

## Tham khảo đã kiểm tra

- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)
- [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github)
- [Vercel Function limits](https://vercel.com/docs/functions/limitations)
- [GitHub update reference, force=false](https://docs.github.com/en/rest/git/refs#update-a-reference)

## Điều chỉnh theo yêu cầu sửa trực tiếp

User yêu cầu chuột phải vào đối tượng bất kỳ trên website để sửa. Dùng các binding nội dung và định danh đối tượng ổn định, ô sửa chữ/ảnh/link, style có schema, hoàn tác/làm lại, ẩn/khôi phục. Cùng backend/session/draft/publish đã thiết kế. `appearance.json` là tài liệu công khai mới được cho phép ghi Git. Chỉ bật context menu sửa sau khi vào chế độ editor; khách thường không bị ảnh hưởng. Sửa giao diện gắn theo từng đối tượng/bản ghi, phần nội dung gắn theo route để tránh thay một heading làm thay các trang khác.
