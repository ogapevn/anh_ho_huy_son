# Bàn giao website MINOLUX

Ngày: 24/12/2026. Mã nguồn tại thư mục dự án hiện tại; bản phát hành tĩnh nằm trong `dist/`. Xem cục bộ tại [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Kết quả triển khai

Frontend đã được triển khai từ starter React sang TypeScript strict, giữ React/Vite và tách nội dung, UI, nghiệp vụ, storage, API. Giữ nguyên thư mục thiết kế gốc. Đã khởi tạo Git để theo dõi thay đổi; chưa tạo commit.

| Phạm vi | Kết quả |
| --- | --- |
| Giao diện | Header sticky, menu desktop/mobile, tìm kiếm, typography Google Sans Flex/Beautique, nút đỏ/vàng, footer sóng đỏ/vàng theo tham chiếu KOVA |
| Nội dung | Trang chủ theo mạch Stitch, 3 vùng miền, 4 câu chuyện, 2 trang vật liệu, giới thiệu, liên hệ, chính sách, tìm kiếm và 404 |
| Bảng màu | 12 sắc độ từ mẫu desktop, tìm không dấu, lọc qua URL, chi tiết, sao chép mã, lưu yêu thích và so sánh tối đa 4 màu |
| Phối màu | 7 không gian nội/ngoại thất, chọn tối đa 6 màu, mask riêng, chọn vùng bằng chuột/bàn phím, trước/sau, phóng to, hoàn tác/làm lại, lưu/khôi phục, xuất JSON và PNG |
| Tính sơn | Diện tích tường hoặc suy ra từ sàn, cửa, trần, lớp lót/phủ, bột trét, hao hụt và quy đổi bao/thùng; lưu, mở lại, tải JSON và in |
| Chi nhánh | Danh sách/bộ lọc/chi tiết, dữ liệu mẫu có nhãn, adapter API với loading, lỗi, hủy request và thử lại |
| Liên hệ | Validate, đồng ý xử lý thông tin, chống submit lặp; tải bản nháp chưa gửi khi chưa có API |
| Bảo hành | Luồng xác thực, đếm hạn mã, gửi lại, giới hạn thử, danh sách/chi tiết, hết phiên, kiểm tra quyền và hỗ trợ; demo rõ ràng và adapter API tách biệt |
| HTML/SEO | 44 đường dẫn dựng sẵn, metadata từng trang, OG, sitemap/robots theo domain; app shell cho route cá nhân, HTTP 404 cho đường dẫn không tồn tại |
| Tài nguyên | 45 ảnh được tối ưu: 8,60 MiB gốc → 1,78 MiB WebP ở kích thước đầy đủ, giảm 79%; thêm srcset, font cục bộ, Brotli/gzip |

Phối màu dùng vùng SVG chuẩn bị trước và Canvas khi xuất PNG, cùng quy tắc even-odd để giữ phần tranh/cửa nằm trong mask. Đây là mô phỏng trên ảnh thư viện, không có tính năng tự nhận diện tường từ ảnh người dùng tải lên. Màu ảnh không thay thế mẫu sơn thực.

Thương hiệu hiện dùng MINOLUX theo mẫu. Bố cục và câu chuyện Stitch khác bố cục KOVA, vì vậy kết quả không được xác nhận là trùng từng pixel hoặc “giống 100%” toàn trang KOVA. Các khác biệt có chủ đích gồm hero dạng collage, thứ tự khối vùng miền/câu chuyện, ảnh, văn bản và các công cụ trong mẫu.

## Kiểm tra đã thực hiện

| Kiểm tra | Kết quả và bằng chứng |
| --- | --- |
| TypeScript, lint | `npm run typecheck`, `npm run lint`: qua |
| Unit/component | `npm run test`: 8 tệp, 40 kiểm thử qua; công thức/làm tròn, storage, so sánh màu, lịch sử phối, kích thước mask, API và bảo hành |
| E2E toàn bộ | `npx playwright test`: 66/66 qua, không flaky; [JSON đầy đủ](e2e-full-results.json) |
| Sau tối ưu ảnh hero | `npx playwright test --grep 'all public routes\|captures the finished pages'`: 6/6 qua; [JSON lần cuối](e2e-results.json) |
| Build | Client + SSR tạm + prerender 44 route + 404 + nén: qua; không còn streaming shell hoặc script inline trong HTML dựng sẵn |
| Định dạng | `npm run format:check`: qua |

E2E chạy trên Chrome headless, desktop 1440×900, tablet 768×1024 và mobile 390×844; thêm kiểm tra tràn ngang ở 360/768/1024/1440 px. Đã kiểm tra route/ảnh, HTML khi tắt JavaScript, hydration, menu/dialog bằng bàn phím, lưu qua reload, storage hỏng/hết dung lượng, OTP sai/hết hạn, truy cập phiếu chưa xác thực, đăng xuất, xuất PNG thực và bảo toàn điểm ảnh trong tranh. Nén HTTP được kiểm tra với gzip, Brotli, HEAD và client từ chối nén.

Đây là kiểm thử trong trình duyệt giả lập kích thước màn hình; chưa xác nhận trên Safari hoặc thiết bị vật lý. Các adapter API được kiểm thử bằng response giả lập, chưa nghiệm thu với máy chủ/SMS thật.

## Hiệu năng lab

| Môi trường | LCP | CLS | FCP |
| --- | --- | --- | --- |
| Desktop 1440×900, localhost | 80 ms | 0,00052 | 80 ms |
| Mobile 390×844, 1,6 Mbps / 150 ms / CPU chậm 4 lần | 1.872 ms | 0,00019 | 716 ms |

[Số liệu gốc và phương pháp](performance.json). Kết quả là một lần đo Chrome trên preview cục bộ, không phải dữ liệu người dùng thực hay phân vị 75; chưa đo INP thực tế. Lần đo trước tối ưu cho LCP mobile 2.584 ms; bổ sung ảnh 480 px và sửa `sizes` cho ảnh hero đã giảm thời gian tải ảnh quan trọng. Tổng byte tài nguyên cuối trang có thể thay đổi theo ngưỡng lazy-load của trình duyệt.

## Ảnh và nguồn đối chiếu

- [Trang chủ desktop](screenshots/home-desktop-viewport.png), [tablet](screenshots/home-tablet-viewport.png), [mobile](screenshots/home-mobile-viewport.png).
- [Bảng màu](screenshots/colors-desktop.png), [thư viện không gian](screenshots/space-library-desktop.png), [phối màu phòng ngủ](screenshots/bedroom-desktop.png), [tính sơn](screenshots/calculator-mobile.png).
- [Tham chiếu KOVA desktop](reference/kova-desktop.png), [tablet](reference/kova-tablet.png), [mobile](reference/kova-mobile.png); các JSON cùng thư mục lưu ngày chụp và thông số đo.
- [Ma trận 37 màn thiết kế](design-inventory.json), [nguồn từng tài nguyên](asset-manifest.json), [tối ưu ảnh](image-optimization.json).

## Phần cần đầu vào để vận hành thật

1. Backend theo [hợp đồng API](api-contract.md), dịch vụ SMS/OTP và dữ liệu bảo hành. Demo dùng mã `123456`, không gửi SMS; phiên chỉ nằm trong bộ nhớ và không lưu vào localStorage.
2. Thông tin doanh nghiệp/liên hệ, chi nhánh, danh mục và định mức kỹ thuật chính thức. Hiện chi nhánh là minh họa, định mức tính sơn là ví dụ có thể sửa.
3. Domain/hosting để cấu hình `VITE_SITE_URL`, routing, nén và header bảo mật theo [hướng dẫn triển khai](deployment.md). Chưa deploy tới domain thật; bản preview chủ động noindex.

Không có bí mật hoặc khóa SMS trong cấu hình frontend. Khi bật API thật, backend vẫn phải validate, chống CSRF, kiểm tra quyền từng hồ sơ, giới hạn OTP, hủy phiên và đặt no-store; frontend không thay thế các trách nhiệm này.

Chạy lại dự án bằng `npm ci`, `npm run dev`; xác minh bằng `npm run check`, `npm run test:e2e`, `npm run format:check`. Mọi cấu hình công khai có mẫu trong `.env.example`.
