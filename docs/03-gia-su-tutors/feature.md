# Quản lý gia sư

[← Mục lục](../feature-index.md) · Spec: F-A2 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Chỉ ADMIN.

**Luồng:** UI `/tutors` → gateway `admin/tutors` → `admin.*Tutor` → `user`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET/POST | `/admin/tutors` | ADMIN |
| GET/PUT/DELETE | `/admin/tutors/:id` | ADMIN |
| PUT | `/admin/tutors/:id/password` | ADMIN |

## File chính

- [`ui/components/tutors/tutors-page.tsx`](<../../../ui/components/tutors/tutors-page.tsx>)
- [`gateway/src/features/admin/admin.controller.ts`](<../../src/features/admin/admin.controller.ts>)
- [`user/src/features/admin/admin.service.ts`](<../../../user/src/features/admin/admin.service.ts>)

## Module gateway

Controller: [`src/features/admin/admin.controller.ts`](../../src/features/admin/admin.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /admin/tutors` | ADMIN | `admin.createTutor` → `user_queue` |
| `GET /admin/tutors` | ADMIN | `admin.listTutors` → `user_queue` |
| `GET /admin/tutors/:id` | ADMIN | `admin.getTutor` → `user_queue` |
| `PUT /admin/tutors/:id` | ADMIN | `admin.updateTutor` → `user_queue` |
| `PUT /admin/tutors/:id/password` | ADMIN | `admin.setTutorPassword` → `user_queue` |
| `DELETE /admin/tutors/:id` | ADMIN | `admin.deleteTutor` → `user_queue` |

## Lỗi và rủi ro

### 03-1. Xóa gia sư có thể xóa luôn lớp và chương trình

**Mức:** Cao · **Bằng chứng:** Đọc code

Chỉ kiểm người dùng liên kết. Lớp không còn học sinh (kể cả có lịch sử) và chương trình đang chia sẻ bị cascade, vượt qua chốt `CLASS_HAS_TUITION_HISTORY`.

- **Vị trí:** [`user/src/features/admin/admin.service.ts:374`](<../../../user/src/features/admin/admin.service.ts#L374>), [`user/src/features/user/user.service.ts:602`](<../../../user/src/features/user/user.service.ts#L602>)
- **Cách sửa:** Chặn xóa khi còn lớp hoặc chương trình, hoặc bắt buộc chuyển giao trước; ưu tiên khóa tài khoản.

## Phần đang tốt

- Khóa gia sư thu hồi phiên ngay.
- Tìm kiếm có debounce và phân trang phía server.
