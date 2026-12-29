# Bàn giao sửa trực tiếp MINOLUX

Ngày 29/12/2026. Nhánh triển khai: `feat/minolux-admin`.

## Kết quả

- `/admin` là cổng đăng nhập GitHub rồi mở chính website với toolbar sửa trực tiếp.
- Chuột phải vào chữ/ảnh/nút/menu/khối để sửa nội dung, ảnh/liên kết hoặc giao diện tại chỗ.
- Có hoàn tác/làm lại, ẩn/khôi phục, chọn khối cha, lưu nháp theo tài khoản/revision và xuất JSON.
- Khoảng 792 binding định danh đối tượng công khai; giao diện gắn theo route và từng bản ghi, không dùng CSS tùy ý từ người dùng.
- Xuất bản ghi JSON và ảnh vào GitHub qua API Vercel, chống xung đột và khôi phục cùng operation ID khi mất phản hồi.
- Chỉ báo website đã cập nhật khi production marker xác nhận chính SHA; không nhầm source commit với deployment live.
- Biểu mẫu danh mục/SEO nâng cao còn tại `/admin/content`, không phải giao diện sửa mặc định.
- Khách thường không có toolbar hoặc context menu chỉnh sửa; API luôn kiểm tra đăng nhập, allowlist, Origin và CSRF.

## Kiểm tra đã chạy

- Typecheck, lint và Prettier cho source/tests/build/server/API/cấu hình liên quan: qua.
- Build client, bundle API local, SSG 44 routes và trang 404: qua.
- Unit/component/API: **96 bài trong 15 tệp qua**.
- Toàn bộ E2E 117 ca: lần đầu 115 qua, 2 ca mới phát hiện ô sửa giao diện desktop/tablet vượt viewport. Đã sửa giới hạn chiều cao theo vị trí mở; chạy lại toàn bộ nhóm inline trên ba viewport: **9/9 qua**, bao gồm hai ca lỗi đó.
- 9 ca inline xác minh khách thường, sửa chữ/màu/ảnh, upload và undo qua ảnh mới, source payload/receipt, từng card độc lập, ẩn/khôi phục, sửa nhãn nút và liên kết.
- Các E2E công khai còn lại trong lần chạy toàn bộ đã qua: route/assets, banner, tìm kiếm/màu, so sánh, phối màu và PNG, tính sơn, menu, demo bảo hành/liên hệ, JavaScript disabled, HTTP compression và responsive.
- Rà soát độc lập đã xử lý lỗi đường dẫn SEO/build, khôi phục thao tác chưa rõ kết quả, cách ly calculator preview, định danh đối tượng, binding anchor và undo/upload receipt. Lượt kiểm tra lại phạm vi lỗi không còn phát hiện lỗi nghiêm trọng.

Ảnh chụp: `docs/screenshots/inline-editor-{desktop,tablet,mobile}.png`.

## Cần cấu hình để bật production

Chưa có secret OAuth/GitHub hoặc quyền project Vercel được cung cấp trong phiên. Không gọi ghi nội dung thử lên production. Các API test dùng fake GitHub và E2E dùng route fixtures; đây không phải bằng chứng đã xác minh OAuth/deploy live.

Chủ project cấu hình biến server theo [hướng dẫn admin](admin.md): production origin, OAuth App/callback, danh sách ID admin, session secret, repository token và production branch. Đưa tính năng lên đúng production branch rồi deploy. Không gửi secret trong chat, không đặt token trong `VITE_*`.

Các thiết bị xem cùng domain nhận bản mới sau deployment; bản clone source trên máy khác vẫn cần `git pull`.
