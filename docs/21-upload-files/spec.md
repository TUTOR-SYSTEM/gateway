# Tệp

[← Mục lục](../spec-index.md) · Service: `third` · Yêu cầu: FIL-1..FIL-3 trong [SPEC.md](../SPEC.md) · Review code: [21](feature.md)

## Mục tiêu

Tải lên và tải xuống tệp học tập an toàn, đúng người được xem.

## Vai trò và phạm vi

ADMIN, TUTOR, STUDENT tải lên. Người có quyền với tệp thì tải xuống. Chỉ ADMIN xóa trực tiếp.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/upload` | ADMIN, TUTOR, STUDENT | `upload.upload` |
| POST | `/upload/multiple` | ADMIN, TUTOR, STUDENT | `upload.uploadMultiple` |
| GET | `/upload/download` | Đã đăng nhập | `exercise.fileAccess`, `upload.download` |
| DELETE | `/upload/:key` | ADMIN | `upload.delete` |

Tải lên dùng `multipart/form-data`: một tệp ở trường `file`, nhiều tệp ở trường `files`. Tải xuống nhận `key` ở query và trả 302 tới link tạm.

## Giới hạn

| Hạng mục | Giá trị |
|---|---|
| Dung lượng | 10 MB mỗi tệp |
| Số tệp | 5 tệp mỗi lần; 30 tệp mỗi phút cho một người |
| Số lần gọi | 20 lần/phút (một tệp), 10 lần/phút (nhiều tệp) |
| Loại tệp | Ảnh, pdf, doc(x), xls(x), ppt(x), txt, zip, mp4, mp3 |
| Link tải | Hiệu lực 5 phút |

## Quy tắc nghiệp vụ

1. Kiểm nội dung tệp khớp với phần mở rộng, không chỉ nhìn tên.
2. Ảnh được xoay đúng chiều, thu về tối đa 1920×1920 và chuyển sang JPEG.
3. Tệp của STUDENT vào `submissions/`, tệp của người khác vào `uploads/`. Tên lưu là UUID.
4. Mỗi tệp ghi người tải lên. Tệp chưa gắn vào đâu thì chỉ người đó và ADMIN tải được.
5. Quyền tải tệp đã gắn theo bảng ở [08](../08-tai-lieu-lop/spec.md).
6. Tệp chỉ lấy được qua link tạm, không qua URL công khai.

## Mã lỗi

| HTTP | Khi |
|---|---|
| 400 | Thiếu tệp, sai loại, nội dung không khớp, quá 10 MB, `key` không hợp lệ |
| 403 | Không có quyền với tệp hoặc vai trò không được tải lên |
| 404 | Tệp không tồn tại |
| 429 | Vượt hạn mức |
| 503 | Chưa cấu hình kho tệp |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Đổi tên `.exe` thành `.pdf` rồi tải lên | Nhận 400 | Đạt |
| 2 | STUDENT tải bài nộp của bạn khác bằng `key` | Nhận 403 | Đạt |
| 3 | Mở URL công khai của tệp khi chưa đăng nhập | Không tải được | Cần xác nhận cấu hình R2 (V-23) |
| 4 | Mở link tải sau 5 phút | Link hết hiệu lực | Đạt |
