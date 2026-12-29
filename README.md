# MINOLUX — Công nghệ sơn chuyên biệt cho từng vùng miền

Website React + TypeScript + Vite. Giao diện tham chiếu KOVA; bố cục nội dung, câu chuyện và luồng tiện ích từ bộ Stitch đi kèm. Có 44 đường dẫn dựng HTML sẵn, responsive và tài nguyên phục vụ cục bộ.

```sh
npm ci
npm run dev -- --port 5173
```

```sh
npm run check
npm run test:e2e
npm run format:check
npm run preview -- --port 4173
```

- Sửa trực tiếp `/admin`: đăng nhập GitHub rồi chuột phải vào chữ, ảnh, nút hoặc khối trên website để chỉnh ngay tại chỗ; có hoàn tác/làm lại và xuất bản source GitHub để Vercel triển khai. Cần cấu hình server theo [hướng dẫn admin](docs/admin.md); khi chưa cấu hình chỉ xem thử giao diện, không ghi Git.
- Bảng màu: tìm không dấu, lọc bằng URL, lưu yêu thích, so sánh tối đa 4 sắc độ.
- Phối màu: chọn không gian → chọn bảng màu → áp dụng theo vùng, hoàn tác/làm lại, xem trước/sau, lưu phương án và xuất PNG.
- Tính sơn: nhập diện tích hoặc suy ra từ sàn, định mức tùy chỉnh, số lớp, hao hụt, bao/thùng, lưu và tải kết quả.
- Trang vùng miền, câu chuyện, chất liệu, tìm kiếm, chi nhánh và liên hệ.
- Banner trang chủ đặt thùng sơn ở trung tâm, dải 12 ảnh kiến trúc trải hết chiều ngang màn hình; vòng ảnh gồm 6 không gian sơn trang trí → 3 sơn giả đá → 3 sân thể thao → lặp lại. Thùng luân phiên 14 mẫu có ảnh từ website MINOLUX, đồng bộ theo nhóm và hiển thị đủ trong hai vòng; xem [nguồn ảnh banner](docs/home-hero-assets.md).
- Bảo hành: xác thực, danh sách/chi tiết phiếu, phiên hết hạn và hỗ trợ. Mặc định là demo được ghi rõ, mã thử `123456`; không gửi SMS và không chứa hồ sơ thật.

Ảnh gốc được giữ nguyên; pipeline tạo WebP và kích thước responsive. Màu yêu thích, phương án và kết quả tính sơn lưu trên thiết bị; phiên bảo hành không lưu trong localStorage.

Chưa có dữ liệu kỹ thuật, doanh nghiệp hoặc dịch vụ OTP chính thức được cung cấp. Định mức điền sẵn là ví dụ có thể sửa; liên hệ chưa kết nối backend sẽ tải bản nháp, không báo gửi thành công. `.env.example` chỉ chứa cấu hình công khai; xem hợp đồng API trước khi bật dịch vụ thật.

Tài liệu:

- [Kế hoạch gốc](docs/website-implementation-plan.md)
- [Báo cáo bàn giao và kết quả kiểm tra](docs/delivery-report.md)
- [Hướng dẫn triển khai](docs/deployment.md)
- [Hợp đồng API công khai](docs/api-contract.md)
- [Thiết lập và sử dụng admin trên Vercel](docs/admin.md)
- [Ma trận 37 màn thiết kế](docs/design-inventory.json)
- [Nguồn tài nguyên](docs/asset-manifest.json)
- [Kết quả tối ưu ảnh](docs/image-optimization.json)
- [Ảnh giao diện](docs/screenshots/)
- [Ảnh tham chiếu KOVA](docs/reference/)
