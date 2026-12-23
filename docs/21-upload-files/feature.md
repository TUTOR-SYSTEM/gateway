# Tải tệp lên và xuống

[← Mục lục](../feature-index.md) · Spec: Dùng trong F-T4, F-T5, F-T8, F-S5 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Tải lên: ADMIN, TUTOR, STUDENT. Tải xuống: theo quyền trên tệp.

**Luồng:** UI → gateway → `upload.*` → `third` → R2. Tải xuống qua proxy `/api/files/download` của Next.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| POST | /upload · /upload/multiple | ADMIN, TUTOR, STUDENT |
| GET | `/upload/download?key=` | Theo quyền trên tệp |
| DELETE | `/upload/:key` | ADMIN |

## File chính

- [`gateway/src/features/upload/upload.controller.ts`](<../../src/features/upload/upload.controller.ts>)
- [`ui/app/api/files/download/route.ts`](<../../../ui/app/api/files/download/route.ts>)
- [`tutor/src/database/file-access.service.ts`](<../../../tutor/src/database/file-access.service.ts>)

## Module gateway

Controller: [`src/features/upload/upload.controller.ts`](../../src/features/upload/upload.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /upload` | ADMIN, TUTOR, STUDENT | `upload.upload` → `third_queue` |
| `POST /upload/multiple` | ADMIN, TUTOR, STUDENT | `upload.uploadMultiple` → `third_queue` |
| `GET /upload/download` | Đã đăng nhập | `exercise.fileAccess` → `tutor_queue`<br>`upload.download` → `third_queue` |
| `DELETE /upload/:key` | ADMIN | `upload.delete` → `third_queue` |

## Lỗi và rủi ro

### 21-1. Tệp đi qua RabbitMQ dạng base64

**Mức:** Trung bình · **Bằng chứng:** Đọc code

5 tệp × 10MB tạo message khoảng 67MB, dễ gây nghẽn broker.

- **Vị trí:** [`gateway/src/features/upload/upload.controller.ts:97`](<../../src/features/upload/upload.controller.ts#L97>)
- **Cách sửa:** Cho client tải thẳng lên R2 bằng presigned URL.

### 21-2. Tệp mồ côi không được dọn

**Mức:** Thấp · **Bằng chứng:** Đọc code

Bỏ tệp khỏi form hoặc đóng trang vẫn để tệp trên R2.

- **Vị trí:** [`ui/components/classes/page/exercise-submit-page.tsx:249`](<../../../ui/components/classes/page/exercise-submit-page.tsx#L249>)
- **Cách sửa:** Đánh dấu tạm và dọn định kỳ.

### 21-3. URL công khai của R2 bỏ qua toàn bộ kiểm quyền tải tệp

**Mức:** Cao · **Bằng chứng:** Cần xác nhận

`upload` trả `url = CLOUDFLARE_R2_PUBLIC_URL/<key>` cho mọi tệp, kể cả `submissions/`, và UI lưu URL đó vào dữ liệu. Nếu bucket công khai, ai có URL đều tải được mà không cần đăng nhập, gồm bài nộp, đáp án và đề của buổi chưa kết thúc (xem 08-1). Review riêng của `third` (F-08, F-22) ghi biến này trỏ tới `pub-*.r2.dev` và mục vẫn còn mở; lần này chưa kiểm cấu hình thật.

- **Vị trí:** [`third/src/features/uploads/upload.service.ts`](<../../../third/src/features/uploads/upload.service.ts>), [`third/report.md`](<../../../third/report.md>)
- **Cách sửa:** Tắt truy cập công khai của bucket; chỉ lưu và trả `key`; mọi lượt tải đi qua `GET /upload/download`. UI đang dùng `url` để xem trước nên phải sửa cùng lúc.

## Phần đang tốt

- Kiểm đuôi tệp và chữ ký nội dung; ảnh được mã hóa lại.
- Proxy luôn trả dạng tải xuống, có `nosniff` và CSP.
