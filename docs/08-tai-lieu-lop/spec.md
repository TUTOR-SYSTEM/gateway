# Tài liệu lớp

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: CLS-9 trong [SPEC.md](../SPEC.md) · Review code: [08](feature.md)

## Mục tiêu

Học sinh và phụ huynh xem lại lý thuyết và đề bài của lớp, đúng thời điểm được phép.

## Vai trò và phạm vi

Người có quyền xem lớp: ADMIN, gia sư của lớp, học sinh trong lớp và phụ huynh của các em.

## Màn hình

`/classes/[id]/curriculum` (chương trình của lớp) và `/classes/[id]/exercise` (bài tập của lớp).

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/classes/:id/materials` | Đã đăng nhập | `class.getMaterials` |
| GET | `/classes/:id/watches` | Đã đăng nhập | `class.getWatch` |

## Quy tắc nghiệp vụ

| Loại tệp | Gia sư của lớp, ADMIN | STUDENT, PARENT |
|---|---|---|
| Lý thuyết của buổi | Luôn thấy | Luôn thấy |
| Đề bài của buổi | Luôn thấy | Khi buổi `COMPLETED` |
| Tài liệu của bài học trong chương trình | Luôn thấy | Khi buổi dạy bài đó `COMPLETED` |
| Đáp án | Luôn thấy | Khi bài của chính mình `GRADED` |

Danh sách tài liệu và quyền tải tệp phải theo cùng bảng này.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Người ngoài lớp gọi API tài liệu | Bị từ chối | Đạt |
| 2 | STUDENT xem tài liệu khi buổi chưa kết thúc | Không thấy đề bài của buổi đó | Lỗi: đề gắn trực tiếp vào buổi vẫn hiện (V-12) |
| 3 | STUDENT tải đề của buổi chưa kết thúc bằng `key` | Nhận 403 | Đạt |
| 4 | Buổi chuyển sang `COMPLETED` | Đề bài hiện ra, không cần thao tác thêm | Đạt |
