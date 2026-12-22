# Tải tệp lên và xuống

[← Mục lục](README.md) · Spec: Dùng trong F-T4, F-T5, F-T8, F-S5 ([SPECS.md](../../ui/docs/SPECS.md))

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

- [`gateway/src/features/upload/upload.controller.ts`](<../../gateway/src/features/upload/upload.controller.ts>)
- [`ui/app/api/files/download/route.ts`](<../../ui/app/api/files/download/route.ts>)
- [`tutor/src/database/file-access.service.ts`](<../../tutor/src/database/file-access.service.ts>)

## Lỗi và rủi ro

### 21-1. Tệp đi qua RabbitMQ dạng base64

**Mức:** Trung bình · **Bằng chứng:** Đọc code

5 tệp × 10MB tạo message khoảng 67MB, dễ gây nghẽn broker.

- **Vị trí:** [`gateway/src/features/upload/upload.controller.ts:97`](<../../gateway/src/features/upload/upload.controller.ts#L97>)
- **Cách sửa:** Cho client tải thẳng lên R2 bằng presigned URL.

### 21-2. Tệp mồ côi không được dọn

**Mức:** Thấp · **Bằng chứng:** Đọc code

Bỏ tệp khỏi form hoặc đóng trang vẫn để tệp trên R2.

- **Vị trí:** [`ui/components/classes/page/exercise-submit-page.tsx:249`](<../../ui/components/classes/page/exercise-submit-page.tsx#L249>)
- **Cách sửa:** Đánh dấu tạm và dọn định kỳ.

## Phần đang tốt

- Kiểm đuôi tệp và chữ ký nội dung; ảnh được mã hóa lại.
- Proxy luôn trả dạng tải xuống, có `nosniff` và CSP.
