# Lớp học

[← Mục lục](../feature-index.md) · Spec: F-A6, F-T1, F-T2, F-T3, F-S2, F-P4, §4.6 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

ADMIN: tất cả. TUTOR: lớp của mình. STUDENT/PARENT: xem lớp liên quan.

**Luồng:** UI `/classes` → gateway `classes` → `class.*` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /classes · /classes/:id · /classes/:id/watches | Theo quyền trên lớp |
| POST/PUT/DELETE | `/classes[/:id]` | ADMIN, TUTOR |
| GET/POST | `/classes/:id/students` | GET theo quyền; POST ADMIN, TUTOR |
| DELETE | `/classes/:id/students/:studentId` | ADMIN, TUTOR |
| GET | `/classes/generate-code` | Mọi role |

## File chính

- [`ui/components/classes/classes-route.tsx`](<../../../ui/components/classes/classes-route.tsx>)
- [`ui/components/classes/page/class-detail-page.tsx`](<../../../ui/components/classes/page/class-detail-page.tsx>)
- [`gateway/src/features/class/class.controller.ts`](<../../src/features/class/class.controller.ts>)
- [`tutor/src/features/class/class.service.ts`](<../../../tutor/src/features/class/class.service.ts>)
- [`tutor/src/features/class/class.repository.ts`](<../../../tutor/src/features/class/class.repository.ts>)

## Module gateway

Controller: [`src/features/class/class.controller.ts`](../../src/features/class/class.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /classes` | ADMIN, TUTOR | `class.create` → `tutor_queue` |
| `PUT /classes/:id` | ADMIN, TUTOR | `class.update` → `tutor_queue` |
| `GET /classes/generate-code` | Đã đăng nhập | `class.generateCode` → `tutor_queue` |
| `GET /classes` | Đã đăng nhập | `class.getAll` → `tutor_queue` |
| `GET /classes/:id` | Đã đăng nhập | `class.getById` → `tutor_queue` |
| `POST /classes/:id/students` | ADMIN, TUTOR | `class.addStudents` → `tutor_queue` |
| `DELETE /classes/:id/students/:studentId` | ADMIN, TUTOR | `class.removeStudent` → `tutor_queue` |
| `GET /classes/:id/students` | Đã đăng nhập | `class.getStudents` → `tutor_queue` |
| `GET /classes/:id/materials` | Đã đăng nhập | `class.getMaterials` → `tutor_queue` |
| `GET /classes/:id/watches` | Đã đăng nhập | `class.getWatch` → `tutor_queue` |
| `DELETE /classes/:id` | ADMIN, TUTOR | `class.delete` → `tutor_queue` |

## Lỗi và rủi ro

### 07-1. Lộ email và số điện thoại bạn cùng lớp

**Mức:** Cao · **Bằng chứng:** Đọc code

`GET /classes` trả thông tin liên hệ của cả lớp cho STUDENT/PARENT, trong khi API chi tiết đã che.

- **Vị trí:** [`tutor/src/features/class/class.service.ts:271`](<../../../tutor/src/features/class/class.service.ts#L271>), [`tutor/src/features/class/class.repository.ts:263`](<../../../tutor/src/features/class/class.repository.ts#L263>)
- **Cách sửa:** Dùng chung hàm che dữ liệu cho danh sách và chi tiết.

### 07-2. Đổi gia sư không chuyển buổi học và bài tập

**Mức:** Cao · **Bằng chứng:** Đọc code

Gia sư mới không thấy hoặc không chấm được bài cũ; bài giao khi kết thúc buổi vẫn gắn gia sư cũ.

- **Vị trí:** [`tutor/src/features/class/class.repository.ts:121`](<../../../tutor/src/features/class/class.repository.ts#L121>), [`tutor/src/features/session/session.service.ts:386`](<../../../tutor/src/features/session/session.service.ts#L386>), [`tutor/src/features/exercise/exercise.service.ts:51`](<../../../tutor/src/features/exercise/exercise.service.ts#L51>)
- **Cách sửa:** Cập nhật `tutorId` của buổi chưa kết thúc và bài tập trong cùng transaction.

### 07-3. Phụ huynh không có email có thể làm hỏng màn lớp

**Mức:** Cao · **Bằng chứng:** Cần xác nhận

`user` lưu `email = null` cho phụ huynh chỉ có SĐT. Prisma ở `tutor` khai báo bắt buộc nên có thể ném lỗi khi đọc lớp có con của phụ huynh đó.

- **Vị trí:** [`tutor/prisma/schema.prisma:162`](<../../../tutor/prisma/schema.prisma#L162>), [`tutor/src/features/class/class.repository.ts:472`](<../../../tutor/src/features/class/class.repository.ts#L472>), [`user/src/features/admin/admin.service.ts:230`](<../../../user/src/features/admin/admin.service.ts#L230>)
- **Cách sửa:** Đổi thành `String?` ở `tutor`, sinh lại client, rồi xử lý các chỗ dùng email.

### 07-4. Danh sách lớp không có thứ tự cố định

**Mức:** Trung bình · **Bằng chứng:** Đọc code

`findMany` có phân trang nhưng thiếu `orderBy`; UI lặp nhiều trang nên có thể trùng hoặc sót lớp.

- **Vị trí:** [`tutor/src/features/class/class.repository.ts:252`](<../../../tutor/src/features/class/class.repository.ts#L252>)
- **Cách sửa:** Sắp xếp theo `createdAt`, rồi `id`.

### 07-5. Liên kết học sinh với gia sư chạy sau khi commit

**Mức:** Thấp · **Bằng chứng:** Đọc code

RPC lỗi thì học sinh đã vào lớp nhưng chưa thuộc gia sư.

- **Vị trí:** [`tutor/src/features/class/class.service.ts:235`](<../../../tutor/src/features/class/class.service.ts#L235>)
- **Cách sửa:** Thử lại qua outbox hoặc job đối soát.

### 07-6. Tên lớp phải duy nhất toàn hệ thống

**Mức:** Thấp · **Bằng chứng:** Đọc code

Hai gia sư không thể cùng đặt tên “Toán 9”.

- **Vị trí:** [`tutor/src/features/class/class.repository.ts:110`](<../../../tutor/src/features/class/class.repository.ts#L110>)
- **Cách sửa:** Chỉ yêu cầu duy nhất theo gia sư; mã lớp vẫn duy nhất toàn hệ thống.

## Phần đang tốt

- Ghi vào lớp luôn kiểm quyền sở hữu.
- Chặn xóa lớp có lịch sử học phí.
