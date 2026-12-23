# Người dùng (mọi role)

[← Mục lục](README.md) · Spec: F-A4 ([SPECS.md](../../ui/docs/SPECS.md))

## Phạm vi

API cho ADMIN; hồ sơ cá nhân cho mọi role.

**Luồng:** gateway `users` → `user.*` → `user`. Không còn màn `/users` trong UI.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET/POST | `/users` | ADMIN |
| PUT | `/users` | Chính mình |
| GET | `/users/detail-user` | Chính mình |
| GET | `/users/get-by-field` | ADMIN |
| PUT/DELETE | /users/:id · PUT /users/:id/status | ADMIN |
| POST | `/users/change-password` | Chính mình |

## File chính

- [`gateway/src/features/user/user.controller.ts`](<../../gateway/src/features/user/user.controller.ts>)
- [`gateway/src/packages/entities/user/user.schema.ts`](<../../gateway/src/packages/entities/user/user.schema.ts>)
- [`user/src/features/user/user.service.ts`](<../../user/src/features/user/user.service.ts>)

## Module gateway

Controller: [`src/features/user/user.controller.ts`](../../src/features/user/user.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /users` | ADMIN | `user.getUsers` → `user_queue` |
| `GET /users/detail-user` | Đã đăng nhập | `user.getDetailUser` → `user_queue` |
| `GET /users/get-by-field` | ADMIN | `user.getUserByField` → `user_queue` |
| `POST /users` | ADMIN | `user.createUser` → `user_queue` |
| `PUT /users` | Đã đăng nhập | `user.updateUser` → `user_queue` |
| `PUT /users/:id` | ADMIN | `user.updateUserByAdmin` → `user_queue` |
| `PUT /users/:id/status` | ADMIN | `user.updateStatusUser` → `user_queue` |
| `DELETE /users/:id` | ADMIN | `user.deleteUserByAdmin` → `user_queue` |
| `POST /users/change-password` | Đã đăng nhập | `user.changePassword` → `user_queue` |

## Lỗi và rủi ro

### 05-1. `POST /users` làm mất số điện thoại

**Mức:** Trung bình · **Bằng chứng:** Đã chạy

Schema gateway không khai báo `phone` nên Zod cắt bỏ. Chạy schema thật xác nhận kết quả không còn `phone`. UI hiện không gọi route này, nên chỉ ảnh hưởng client gọi API.

- **Vị trí:** [`gateway/src/packages/entities/user/user.schema.ts:107`](<../../gateway/src/packages/entities/user/user.schema.ts#L107>)
- **Cách sửa:** Khai báo `phone` (trim, tối đa 20, tùy chọn).

### 05-2. Mật khẩu tạm gửi dạng chữ thường qua email

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Tài khoản PARENT/ADMIN tạo qua đây không bị buộc đổi mật khẩu.

- **Vị trí:** [`user/src/features/user/user.service.ts:369`](<../../user/src/features/user/user.service.ts#L369>)
- **Cách sửa:** Gửi link đặt mật khẩu dùng một lần; đặt `mustChangePassword` cho mọi role.

### 05-3. Quy tắc kiểm tra tên không đồng nhất

**Mức:** Thấp · **Bằng chứng:** Đọc code

Tên tối thiểu 1 ký tự khi đăng ký nhưng 2 khi cập nhật, nên có tài khoản không tự lưu được hồ sơ. `username` cho 100 ký tự trong khi cột là 50.

- **Vị trí:** [`gateway/src/packages/entities/user/user.schema.ts:107`](<../../gateway/src/packages/entities/user/user.schema.ts#L107>)
- **Cách sửa:** Thống nhất giới hạn theo cột DB.

## Lệch so với SPECS

- SPECS mô tả màn `/users` và ghi menu ADMIN có mục này (§7 #17). UI hiện không còn trang, component hay menu đó.
- SPECS §7 #19 ghi `phone` đã sửa ở gateway. Code hiện tại không có.

## Phần đang tốt

- Có khóa bảo vệ admin cuối cùng; không cho tự khóa hoặc tự xóa.
