# Giáo trình và tài liệu lớp

[← Mục lục](../feature-index.md) · Spec: F-S3 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Người có quyền trên lớp.

**Luồng:** UI `/classes/:id/curriculum` và trang tài liệu → `GET /classes/:id/materials` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/classes/:id/materials` | Theo quyền trên lớp |
| GET | `/upload/download?key=` | Theo quyền trên tệp |

## File chính

- [`ui/components/classes/page/class-materials-page.tsx`](<../../../ui/components/classes/page/class-materials-page.tsx>)
- [`ui/components/classes/page/curriculum-page.tsx`](<../../../ui/components/classes/page/curriculum-page.tsx>)
- [`tutor/src/features/class/class.service.ts`](<../../../tutor/src/features/class/class.service.ts>)
- [`tutor/src/database/file-access.service.ts`](<../../../tutor/src/database/file-access.service.ts>)

## Module gateway

Controller: [`src/features/class/class.controller.ts`](../../src/features/class/class.controller.ts), [`src/features/upload/upload.controller.ts`](../../src/features/upload/upload.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /classes/:id/materials` | Đã đăng nhập | `class.getMaterials` → `tutor_queue` |
| `GET /upload/download` | Đã đăng nhập | `exercise.fileAccess` → `tutor_queue`<br>`upload.download` → `third_queue` |

## Lỗi và rủi ro

### 08-1. Lộ đề bài của buổi chưa kết thúc

**Mức:** Trung bình · **Bằng chứng:** Đọc code

API tài liệu trả tệp bài tập mà API buổi học đang cố giấu với học sinh.

- **Vị trí:** [`tutor/src/features/class/class.service.ts:655`](<../../../tutor/src/features/class/class.service.ts#L655>), [`tutor/src/features/session/session.service.ts:153`](<../../../tutor/src/features/session/session.service.ts#L153>)
- **Cách sửa:** Áp dụng cùng quy tắc `gateExercises`.

### 08-2. Tệp có trong danh sách nhưng tải bị từ chối

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Hàm kiểm quyền không có nhánh bài học cho STUDENT/PARENT.

- **Vị trí:** [`tutor/src/database/file-access.service.ts:61`](<../../../tutor/src/database/file-access.service.ts#L61>)
- **Cách sửa:** Thêm nhánh: tệp thuộc bài học của chương trình mà lớp đang dùng.

### 08-3. Chữ tiếng Việt viết cứng

**Mức:** Thấp · **Bằng chứng:** Đọc code

Bản tiếng Anh vẫn hiện tiếng Việt.

- **Vị trí:** [`ui/components/classes/page/class-materials-page.tsx:46`](<../../../ui/components/classes/page/class-materials-page.tsx#L46>), [`ui/components/classes/page/curriculum-page.tsx:70`](<../../../ui/components/classes/page/curriculum-page.tsx#L70>)
- **Cách sửa:** Chuyển sang dictionary.
