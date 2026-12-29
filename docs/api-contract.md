# Hợp đồng API tích hợp MINOLUX

Tài liệu này dành cho dịch vụ chi nhánh, liên hệ và bảo hành. API quản trị nội dung `/api/admin` đã được xây riêng và được cấu hình theo [hướng dẫn admin](admin.md).

Frontend đã có adapter cho hợp đồng dưới đây. Chưa có máy chủ, dữ liệu khách hàng hoặc tài khoản SMS được cung cấp trong dự án. Không cấu hình `VITE_API_URL` để chạy chế độ minh họa rõ ràng. Chỉ bật URL khi máy chủ đã thực hiện đầy đủ xác thực và kiểm tra quyền; biến này là URL công khai, không phải nơi đặt khóa API.

Base URL nên cùng origin, ví dụ `/api`; dùng HTTPS khi khác origin. Các endpoint trả JSON, thời gian là epoch milliseconds, ngày lịch là `YYYY-MM-DD`. Client có timeout 15 giây và hủy request khi rời trang. Response không đúng cấu trúc bị từ chối.

| Method | Đường dẫn                       | Request                                         | Response thành công                                 |
| ------ | ------------------------------- | ----------------------------------------------- | --------------------------------------------------- |
| GET    | `/branches`                     | Không                                           | Mảng `Branch`                                       |
| GET    | `/branches/:slug`               | Không                                           | Một `Branch`                                        |
| POST   | `/inquiries`                    | `{name, phone, email, topic, message, consent}` | `{reference: string}`                               |
| POST   | `/warranty/challenges`          | `{phone: string}`                               | `{id: string, expiresAt: number, resendAt: number}` |
| POST   | `/warranty/session`             | `{challengeId: string, code: string}`           | `{expiresAt: number}` và cookie phiên               |
| GET    | `/warranty/records`             | Cookie phiên                                    | Mảng `WarrantyRecord` thuộc người đã xác thực       |
| GET    | `/warranty/records/:id`         | Cookie phiên                                    | Một `WarrantyRecord` đã kiểm tra quyền              |
| POST   | `/warranty/records/:id/support` | `{message: string}` và cookie                   | `{reference: string}`                               |
| POST   | `/warranty/logout`              | Cookie phiên                                    | `204`, hủy phiên tại server và cookie               |

```ts
interface Branch {
  slug: string // chữ thường, số, gạch ngang; tối đa 100 ký tự
  name: string
  province: string
  area: 'coastal' | 'urban' | 'highland'
  image: string // tên ảnh đã có trong src/content/image-manifest.json; có thể bỏ đuôi .jpg
  description: string
  demonstration: boolean
  address?: string
  phone?: string
  hours?: string
}

interface WarrantyRecord {
  id: string
  project: string
  branch: string
  address: string
  start: string
  end: string
  status: 'active' | 'pending' | 'expired'
  materials: string[]
}
```

Mã lỗi được hiển thị có chủ đích: `400` sai dữ liệu/mã, `401` hết phiên, `403` không có quyền, `404` không có hồ sơ, `410` OTP hết hạn, `429` quá giới hạn; `5xx` là dịch vụ tạm gián đoạn. Không trả hồ sơ thật trong HTML tĩnh hoặc lỗi API.

Máy chủ chịu trách nhiệm:

- Xác thực OTP qua nhà cung cấp thực, giới hạn gửi/thử, hết hạn, dùng một lần và ràng buộc challenge với số điện thoại.
- Cookie `HttpOnly`, `Secure`, `SameSite` phù hợp; kiểm tra quyền trên từng phiếu và từng yêu cầu hỗ trợ. Hủy phiên thật khi logout, không chỉ xóa trạng thái UI.
- Kiểm tra Origin/CSRF trên request thay đổi dữ liệu. Client gửi JSON và header `X-Requested-With: MINOLUX`; server phải từ chối Origin không được phép, không coi header này là bằng chứng xác thực. Nếu dùng CORS, chỉ cho origin frontend cụ thể và credentials; không dùng wildcard.
- Validate dữ liệu, giới hạn độ dài và tốc độ ở server; chống gửi trùng khi tích hợp nghiệp vụ tiếp nhận. Không ghi OTP, cookie hoặc nội dung hồ sơ vào log.
- Trả `Cache-Control: no-store` cho mọi phản hồi phiên/phiếu bảo hành; không cache qua CDN công khai.

Demo chỉ chạy trong bộ nhớ, OTP cố định hiển thị là `123456`, hạn 120 giây, chờ gửi lại 30 giây, tối đa 5 lần thử và phiên 15 phút. Đây là mô phỏng hành vi UI, không phải hệ thống xác thực dùng cho khách hàng thật. Reload yêu cầu xác thực lại; không ghi phiên vào localStorage.

Không cấu hình API: liên hệ tải bản nháp về máy, hỗ trợ bảo hành báo rõ chưa gửi, danh sách chi nhánh lấy từ dữ liệu mẫu có nhãn minh họa. Không có thông báo gửi SMS hoặc tiếp nhận thật giả lập.
