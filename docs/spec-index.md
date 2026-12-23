# Spec theo feature

[← Spec toàn hệ thống](SPEC.md)

Mỗi file mô tả **yêu cầu** của một feature: ai dùng, API, dữ liệu vào, quy tắc, mã lỗi và tiêu chí nghiệm thu. Lỗi kỹ thuật và vị trí trong code nằm ở [bản review](feature-index.md) cùng số.

Viết ngày 2026-12-23 theo code đang có trên máy, gồm cả thay đổi chưa commit. Bảng API và mã lỗi được trích từ code.

## Danh sách

Ba cột số là số tiêu chí nghiệm thu theo hiện trạng.

| # | Feature | Service | Đạt | Lỗi | Khác | Lỗi liên quan |
|---|---|---|---|---|---|---|
| 01 | [Xác thực và phiên](01-xac-thuc-auth/spec.md) | `user` | 5 | 2 | 1 | V-09, V-17 |
| 02 | [Tổng quan](02-tong-quan-dashboard/spec.md) | `tutor` | 2 | 2 | 0 | V-10, V-14 |
| 03 | [Quản lý gia sư](03-gia-su-tutors/spec.md) | `user` | 4 | 2 | 0 | V-04, V-17 |
| 04 | [Quản lý phụ huynh](04-phu-huynh-parents/spec.md) | `user` | 1 | 3 | 1 | V-05, V-07 |
| 05 | [Người dùng và hồ sơ cá nhân](05-nguoi-dung-users/spec.md) | `user` | 4 | 1 | 0 | V-17 |
| 06 | [Học sinh](06-hoc-sinh-students/spec.md) | `user` | 4 | 2 | 0 | V-04, V-08 |
| 07 | [Lớp học và ghi danh](07-lop-hoc-classes/spec.md) | `tutor` | 3 | 3 | 1 | V-01, V-03, V-19 |
| 08 | [Tài liệu lớp](08-tai-lieu-lop/spec.md) | `tutor` | 3 | 1 | 0 | V-12 |
| 09 | [Buổi học](09-buoi-hoc-sessions/spec.md) | `tutor` | 3 | 4 | 0 | V-02, V-13, V-21, V-24 |
| 10 | [Điểm danh](10-diem-danh-attendance/spec.md) | `tutor` | 2 | 2 | 0 | V-01, V-21 |
| 11 | [Bài tập](11-bai-tap-exercises/spec.md) | `tutor` | 4 | 3 | 0 | V-16, V-20 |
| 12 | [Bảng điểm](12-diem-grades/spec.md) | `tutor` | 1 | 2 | 0 | V-08 |
| 13 | [Lịch học](13-lich-schedule/spec.md) | `tutor` | 1 | 2 | 2 | V-02, V-24 |
| 14 | [Chương trình học](14-chuong-trinh-curriculum/spec.md) | `tutor` | 3 | 1 | 1 | — |
| 15 | [Học phí](15-hoc-phi-fees/spec.md) | `tutor` | 2 | 3 | 1 | V-10, V-11 |
| 16 | [Cài đặt gia sư](16-cai-dat-settings/spec.md) | `tutor` | 2 | 2 | 0 | V-08 |
| 17 | [Thông báo](17-thong-bao-notifications/spec.md) | `third` | 3 | 0 | 1 | — |
| 18 | [Trợ lý AI](18-tro-ly-ai/spec.md) | `tutor` | 0 | 1 | 2 | V-09 |
| 19 | [Thảo luận](19-thao-luan-chat/spec.md) | `tutor` | 0 | 0 | 3 | — |
| 20 | [Báo cáo học tập](20-bao-cao-reports/spec.md) | `tutor` | 1 | 3 | 0 | V-18 |
| 21 | [Tệp](21-upload-files/spec.md) | `third` | 3 | 0 | 1 | V-23 |
| 22 | [Email](22-email/spec.md) | `third` | 1 | 2 | 0 | V-17 |
| 23 | [Công cụ nội bộ](23-noi-bo-legacy/spec.md) | `third, tutor` | 1 | 1 | 0 | V-22 |
| | **Tổng** | | **53** | **42** | **14** | |

"Khác" gồm: thiếu, chờ chốt và cần xác nhận. Hiện trạng dựa trên đọc code, chưa chạy thử từng tiêu chí trên app thật.

## Quy ước chung

Áp dụng cho mọi feature, các file không nhắc lại.

- **Đường dẫn:** mọi route có tiền tố `/api`.
- **Đăng nhập:** "Đã đăng nhập" nghĩa là gateway cho mọi vai trò qua. Service vẫn kiểm phạm vi dữ liệu.
- **Lỗi chung:** 401 khi chưa đăng nhập hoặc phiên hết hiệu lực; 403 khi sai vai trò; 422 khi dữ liệu vào sai; 429 khi vượt giới hạn; 503 khi không kiểm được phiên; 504 khi service không trả lời.
- **Phân trang:** `page` từ 1, `limit` mặc định 10, tối đa 100, trừ khi file ghi khác.
- **Vấn đề và quyết định:** mã `V-xx` nằm ở mục 9, câu hỏi `Q` nằm ở mục 10 của [SPEC.md](SPEC.md).

## Khi thay đổi

1. Đổi route, quyền hoặc trường dữ liệu thì sửa file spec trong cùng lần đổi code.
2. Sửa xong một lỗi thì đổi hiện trạng của tiêu chí thành "Đạt" và cập nhật mục 9 của SPEC.md.
3. Mỗi tiêu chí nên có ít nhất một test tự động tương ứng.
