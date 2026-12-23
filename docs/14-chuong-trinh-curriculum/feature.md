# Chương trình, chương, bài học

[← Mục lục](../feature-index.md) · Spec: F-T8 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

UI chỉ TUTOR; API ghi cho chủ sở hữu và ADMIN; mọi role đọc được.

**Luồng:** UI `/curriculum` → gateway `curriculum`, `chapters`, `curriculum/lessons` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET/POST/PUT/DELETE | `/curriculum[/:id]` | Đọc: mọi role; ghi: ADMIN, TUTOR |
| GET | `/curriculum/generate-code` | Mọi role |
| POST | `/chapters/:curriculumId` | ADMIN, TUTOR |
| GET/PUT/DELETE | `/chapters[/:id]` | Đọc: mọi role; ghi: chủ sở hữu |
| GET/POST/PUT/DELETE | `/curriculum/lessons[/:id]` | Đọc: mọi role; ghi: chủ sở hữu |

## File chính

- [`ui/components/curriculum/page/curriculum-list-page.tsx`](<../../../ui/components/curriculum/page/curriculum-list-page.tsx>)
- [`ui/components/curriculum/page/curriculum-detail-page.tsx`](<../../../ui/components/curriculum/page/curriculum-detail-page.tsx>)
- [`tutor/src/features/curriculum/curriculum.repository.ts`](<../../../tutor/src/features/curriculum/curriculum.repository.ts>)

## Module gateway

Controller: [`src/features/chapter/chapter.controller.ts`](../../src/features/chapter/chapter.controller.ts), [`src/features/curriculum/curriculum.controller.ts`](../../src/features/curriculum/curriculum.controller.ts), [`src/features/lesson/lesson.controller.ts`](../../src/features/lesson/lesson.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /chapters/:curriculumId` | ADMIN, TUTOR | `chapter.create` → `tutor_queue` |
| `GET /chapters` | Đã đăng nhập | `chapter.getAll` → `tutor_queue` |
| `GET /chapters/:id` | Đã đăng nhập | `chapter.getById` → `tutor_queue` |
| `PUT /chapters/:id` | ADMIN, TUTOR | `chapter.update` → `tutor_queue` |
| `DELETE /chapters/:id` | ADMIN, TUTOR | `chapter.delete` → `tutor_queue` |
| `GET /curriculum/generate-code` | Đã đăng nhập | `curriculum.generateCode` → `tutor_queue` |
| `POST /curriculum` | ADMIN, TUTOR | `curriculum.create` → `tutor_queue` |
| `GET /curriculum` | Đã đăng nhập | `curriculum.getAll` → `tutor_queue` |
| `GET /curriculum/:id` | Đã đăng nhập | `curriculum.getById` → `tutor_queue` |
| `PUT /curriculum/:id` | ADMIN, TUTOR | `curriculum.update` → `tutor_queue` |
| `DELETE /curriculum/:id` | ADMIN, TUTOR | `curriculum.delete` → `tutor_queue` |
| `POST /curriculum/lessons` | ADMIN, TUTOR | `lesson.create` → `tutor_queue` |
| `GET /curriculum/lessons` | Đã đăng nhập | `lesson.getAll` → `tutor_queue` |
| `GET /curriculum/lessons/:id` | Đã đăng nhập | `lesson.getById` → `tutor_queue` |
| `PUT /curriculum/lessons/:id` | ADMIN, TUTOR | `lesson.update` → `tutor_queue` |
| `DELETE /curriculum/lessons/:id` | ADMIN, TUTOR | `lesson.delete` → `tutor_queue` |

## Lỗi và rủi ro

### 14-1. Khối lớp bị bỏ khi tạo chương trình

**Mức:** Thấp · **Bằng chứng:** Đọc code

API nhận `gradesId` nhưng luôn lưu null.

- **Vị trí:** [`tutor/src/features/curriculum/curriculum.repository.ts:23`](<../../../tutor/src/features/curriculum/curriculum.repository.ts#L23>)
- **Cách sửa:** Lưu giá trị, hoặc bỏ trường khỏi schema.

### 14-2. Xóa chương trình đang dùng không được cảnh báo

**Mức:** Thấp · **Bằng chứng:** Cần xác nhận

Không thấy bước kiểm lớp đang dùng. Ảnh hưởng thực tế lên lớp chưa kiểm chứng.

- **Vị trí:** [`tutor/src/features/curriculum/curriculum.repository.ts`](<../../../tutor/src/features/curriculum/curriculum.repository.ts>)
- **Cách sửa:** Báo số lớp đang dùng, hoặc chặn xóa.

### 14-3. Hướng dẫn viết cứng tiếng Việt

**Mức:** Thấp · **Bằng chứng:** Đọc code

Bản tiếng Anh vẫn hiện tiếng Việt.

- **Vị trí:** [`ui/components/curriculum/page/curriculum-list-page.tsx:44`](<../../../ui/components/curriculum/page/curriculum-list-page.tsx#L44>)
- **Cách sửa:** Chuyển sang dictionary.

## Lệch so với SPECS

- SPECS liệt kê `GET /curriculum/grades` và `/curriculum/by-grade/:id`; gateway không có cả hai.

## Phần đang tốt

- Không thấy lỗi nghiêm trọng: quyền ghi được kiểm theo chủ sở hữu, bài tập được ẩn theo role.
