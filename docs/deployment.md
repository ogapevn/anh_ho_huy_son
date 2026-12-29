# Chạy và triển khai

## Cục bộ

```sh
npm ci
npm run dev -- --port 5173
```

Production preview:

```sh
npm run build
npm run preview -- --port 4173
```

Build tạo `dist/` gồm HTML cho 44 đường dẫn, trang 404, app shell riêng, sitemap, robots, tài nguyên tối ưu, bản nén Brotli/gzip và header/redirect cho hosting hỗ trợ định dạng Netlify. Không cần Node server để phục vụ các trang tĩnh.

Node hiện kiểm tra: 25.9.0. Dự án yêu cầu Node >=22.12; với máy khác nên dùng một bản LTS được các phiên bản Vite/Vitest đã khóa hỗ trợ. E2E dùng Chrome trên macOS hiện tại; trên Linux có thể cài trình duyệt kiểm thử và đổi `channel` trong `playwright.config.ts` theo môi trường.

## Cấu hình trước phát hành

Sao chép `.env.example` thành `.env.local`, điền tên miền và thông tin doanh nghiệp đã xác nhận. Các biến `VITE_*` xuất hiện trong client bundle, chỉ dùng cho cấu hình công khai. Mọi thay đổi cần build lại.

- `VITE_SITE_URL`: origin chính thức, không có đường dẫn/query/thông tin đăng nhập. Nếu để trống, build preview tự đặt noindex, robots chặn thu thập và sitemap trống.
- `VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_CONTACT_ADDRESS`: thông tin hiển thị chính thức.
- `VITE_API_URL`: để trống khi chưa có backend theo [hợp đồng API](api-contract.md). Không đưa khóa SMS hoặc thông tin bí mật vào frontend.

Trước công bố, cập nhật danh mục và định mức chính thức trong `src/content/`, thay dữ liệu chi nhánh minh họa và xác minh quyền sử dụng tài nguyên được cung cấp. Bảng màu hiện bám dữ liệu desktop Stitch; các phiên bản mobile có mã/tên khác nên không tự trộn hai danh mục.

## Routing trên hosting

Ưu tiên phục vụ tệp tĩnh và `/<route>/index.html`. Hai nhóm route riêng `/bao-hanh/phieu/*`, `/phoi-mau/phuong-an/*` cần trả app shell `/app-shell.html` với mã 200. Route không tồn tại trả `/404.html` với mã HTTP 404. File `_redirects` đã có cho hosting tương thích; kiểm tra hành vi trailing slash của nhà cung cấp.

Với Nginx, áp dụng tương đương:

```nginx
location ~ ^/(bao-hanh/phieu|phoi-mau/phuong-an)/ {
    try_files $uri /app-shell.html;
}
location / {
    try_files $uri $uri/index.html =404;
}
error_page 404 /404.html;
```

`_headers` do build tạo: chống MIME sniffing, giới hạn frame, permissions, CSP tài nguyên cục bộ và `connect-src` tới origin API cấu hình. Với hosting khác, chuyển các header này vào cấu hình tương ứng; file trong `dist/` không tự áp dụng cho mọi web server.

Trang bảo hành không chứa hồ sơ trong HTML build; API vẫn phải áp dụng no-store và kiểm tra quyền. Không cache HTML hoặc response bảo hành bằng service worker/CDN.

## Nén HTTP

Build tạo các tệp `.br` và `.gz` cho HTML, JavaScript, CSS và tài nguyên văn bản. Preview phục vụ đúng representation theo `Accept-Encoding`, hỗ trợ HEAD và giữ bản không nén khi client yêu cầu.

Trên hosting thật, bật nén HTTP tương đương hoặc cấu hình phục vụ các tệp nén có sẵn với `Content-Encoding` và `Vary: Accept-Encoding` đúng. Không đổi tên tệp `.br` thành `.js`. Với Nginx có thể dùng gzip động:

```nginx
gzip on;
gzip_min_length 512;
gzip_types text/css application/javascript text/javascript application/json image/svg+xml application/xml;
```

Nếu dùng precompressed assets, chỉ bật `gzip_static`/`brotli_static` khi module tương ứng đã có trên hosting. Các header bảo mật trong `_headers` cần được áp dụng bởi web server; preview cục bộ không tự chứng minh cấu hình CDN thực tế.

## Cập nhật và xác minh

```sh
npm run check
npm run test:e2e
npm run format:check
```

`test:e2e` dùng server mới trên cổng 4175; cờ `--bypass-lock` chỉ cho phép chạy song song preview cục bộ với Vite 8. Cổng xem website 4173 không được tái sử dụng làm server kiểm thử.

`build` tạo WebP và các kích thước đúng độ phân giải gốc, typecheck, build client/server tạm thời, prerender rồi xóa bundle server tạm. Ảnh gốc được giữ nguyên. Không phóng lớn ảnh 512 px thành ảnh độ phân giải cao giả.

`python3 scripts/prepare-assets.py` nhập lại tài nguyên theo mẫu khi cần mạng; `docs/asset-manifest.json` lưu nguồn từng tệp. `python3 scripts/inventory-designs.py` cập nhật ma trận màn thiết kế. `node scripts/capture-reference.mjs` chụp lại KOVA bằng Chrome headless, chặn media, đóng popup và kích hoạt lazy-load bằng cuộn trang.

Khi thêm trang nội dung, đăng ký route trong `src/App.tsx` và metadata/prerender trong `src/app/metadata.ts`. Khi bổ sung ảnh, đặt ảnh gốc vào `public/images/`, chạy `npm run assets:optimize`, dùng `Picture` hoặc `imageUrl` thay cho hotlink.

Chưa thực hiện deploy tới tên miền thật trong phiên triển khai; thư mục `dist/` là bản có thể đưa lên staging để kiểm tra trước phát hành.

## Admin và Vercel

`/admin` dùng Vercel Functions tại `/api/admin`, cấu hình route/header trong `vercel.json`. Build còn tạo bundle server `.admin-server/` cho API preview local; không phục vụ thư mục này như tài nguyên công khai. Trang admin chỉ ghi Git sau khi đăng nhập/cấu hình server đầy đủ; xem [hướng dẫn admin](admin.md). Website tĩnh vẫn dùng `dist/`, nhưng chức năng admin xuất bản cần hosting Functions hoặc bridge local đi kèm.

Trước khi mở xuất bản thật, cấu hình GitHub OAuth, ID admin, token repository và production origin trong Vercel. Thông tin bí mật nằm ở server env, không phải `VITE_*`. Build marker `/.well-known/minolux-build.json` và header no-store dùng để xác nhận đúng commit đã chạy trên production.
