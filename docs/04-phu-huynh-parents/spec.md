# Quản lý phụ huynh

[← Mục lục](../spec-index.md) · Service: `user` · Yêu cầu: ACC-3, ACC-5, ACC-6 trong [SPEC.md](../SPEC.md) · Review code: [04](feature.md)

## Mục tiêu

Phụ huynh có tài khoản để theo dõi con. ADMIN quản lý được tài khoản đó.

## Vai trò và phạm vi

ADMIN quản lý mọi phụ huynh. TUTOR chỉ tạo hoặc chọn phụ huynh trong lúc thêm học sinh (xem [06](../06-hoc-sinh-students/spec.md)).

## Màn hình

`/parents`: danh sách, thêm, sửa, đặt mật khẩu, xóa.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/admin/parents` | ADMIN | `admin.createParent` |
| GET | `/admin/parents` | ADMIN | `admin.listParents` |
| PUT | `/admin/parents/:id/password` | ADMIN | `admin.setParentPassword` |

**Cần bổ sung:** `PUT /admin/parents/:id` và `DELETE /admin/parents/:id`. UI đã gọi hai route này nhưng gateway chưa có.

## Dữ liệu vào

| Trường | Tạo | Quy tắc |
|---|---|---|
| `firstName`, `lastName` | Bắt buộc | 2–100 ký tự |
| `email`, `phone` | Cần ít nhất một | `phone` tối đa 20 ký tự |
| `password` | Tùy chọn | 8–20 ký tự, đủ 4 loại ký tự |
| `gender` | Tùy chọn | UI có gửi; gateway phải nhận |

## Quy tắc nghiệp vụ

1. Phụ huynh không có email vẫn tạo được nếu có số điện thoại, và đăng nhập bằng mã 6 ký tự.
2. Một phụ huynh liên kết được với nhiều con; mỗi học sinh có tối đa một phụ huynh.
3. Không xóa phụ huynh còn con liên kết.
4. TUTOR không sửa được phụ huynh đã liên kết.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | ADMIN thêm phụ huynh từ UI, có chọn giới tính | Tạo thành công | Lỗi: 422 (V-07) |
| 2 | ADMIN sửa số điện thoại phụ huynh | Lưu thành công | Lỗi: 404 (V-07) |
| 3 | ADMIN xóa phụ huynh không còn con | Xóa thành công | Lỗi: 404 (V-07) |
| 4 | Tạo phụ huynh thiếu cả email lẫn số điện thoại | Nhận 422, lỗi ở trường `phone` | Đạt |
| 5 | Mở danh sách lớp có phụ huynh không email | Danh sách hiển thị bình thường | Cần xác nhận (V-05) |
