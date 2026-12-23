# Buổi học

[← Mục lục](../feature-index.md) · Spec: F-T4, F-S4, F-P5 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR quản lý; STUDENT/PARENT xem.

**Luồng:** UI `/sessions`, `/classes/:id/sessions/:sid` → gateway `sessions` → `session.*` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /sessions · /sessions/:id | Theo quyền |
| GET | `/sessions/class/:classId` | ADMIN, TUTOR |
| POST | /sessions · /sessions/bulk | ADMIN, TUTOR |
| PUT/DELETE | `/sessions/:id` | ADMIN, TUTOR |

## File chính

- [`ui/components/classes/page/session-detail-page.tsx`](<../../../ui/components/classes/page/session-detail-page.tsx>)
- [`ui/components/sessions/session-detail-view.tsx`](<../../../ui/components/sessions/session-detail-view.tsx>)
- [`tutor/src/features/session/session.service.ts`](<../../../tutor/src/features/session/session.service.ts>)
- [`tutor/src/features/session/session.repository.ts`](<../../../tutor/src/features/session/session.repository.ts>)

## Module gateway

Controller: [`src/features/session/session.controller.ts`](../../src/features/session/session.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /sessions` | ADMIN, TUTOR | `session.create` → `tutor_queue` |
| `POST /sessions/bulk` | ADMIN, TUTOR | `session.createBulk` → `tutor_queue` |
| `GET /sessions` | Đã đăng nhập | `session.getAll` → `tutor_queue` |
| `GET /sessions/class/:classId` | Đã đăng nhập | `session.getByClass` → `tutor_queue` |
| `GET /sessions/:id` | Đã đăng nhập | `session.getById` → `tutor_queue` |
| `PUT /sessions/:id` | ADMIN, TUTOR | `session.update` → `tutor_queue` |
| `DELETE /sessions/:id` | ADMIN, TUTOR | `session.delete` → `tutor_queue` |

## Lỗi và rủi ro

### 09-1. Phụ huynh luôn nhận danh sách buổi rỗng

**Mức:** Cao · **Bằng chứng:** Đọc code

Điều kiện truy vấn chỉ có gia sư của lớp hoặc học sinh trong lớp, nên lịch của phụ huynh trống (file 13).

- **Vị trí:** [`tutor/src/features/session/session.repository.ts:73`](<../../../tutor/src/features/session/session.repository.ts#L73>)
- **Cách sửa:** Thêm nhánh `students.some.student.parentId = userId` khi role là PARENT.

### 09-2. Buổi đã kết thúc chỉ bị khóa ở UI

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Gọi API trực tiếp vẫn sửa, đổi ngược trạng thái rồi xóa được. Bài tập thêm sau khi kết thúc cũng không được giao cho học sinh.

- **Vị trí:** [`tutor/src/features/session/session.service.ts:357`](<../../../tutor/src/features/session/session.service.ts#L357>), [`ui/components/classes/page/session-detail-page.tsx:910`](<../../../ui/components/classes/page/session-detail-page.tsx#L910>)
- **Cách sửa:** Khóa ở service; nếu cần mở lại thì tạo thao tác riêng.

### 09-3. Số thứ tự buổi có thể trùng

**Mức:** Thấp · **Bằng chứng:** Đọc code

UI tự tính số tiếp theo và DB không có ràng buộc duy nhất.

- **Vị trí:** [`ui/lib/services/session.service.ts:47`](<../../../ui/lib/services/session.service.ts#L47>)
- **Cách sửa:** Cấp số ở server và thêm unique `(class_id, session_number)`.

## Phần đang tốt

- UI chỉ cho một thao tác tệp chạy mỗi lúc, tránh ghi đè danh sách.
- Bài tập bị ẩn với học sinh đến khi buổi kết thúc.
