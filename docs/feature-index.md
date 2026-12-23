# Review theo feature — Tutor App

Review ngày 2026-12-22 cho 5 repo `gateway`, `user`, `tutor`, `third`, `ui`, chia theo [SPECS.md](../../ui/docs/SPECS.md). Tổng cộng **87 mục**: 17 cao, 34 trung bình, 36 thấp.

Cập nhật 2026-12-23 (đọc lại code ở nhánh `develop` của cả 5 repo): thêm bảng **Module gateway** (route → quyền → RPC pattern → queue) vào từng file và 4 mục mới: [00-4, 00-5, 00-6](00-nen-tang-rpc-bao-mat/feature.md), [21-3](21-upload-files/feature.md). Các mục 01-1, 04-1, 04-2, 05-1, 06-1, 07-1, 09-1, 10-1, 12-1, 13-1, 16-1, 20-1 được đối chiếu lại với code và vẫn còn. Những mục khác giữ nguyên từ đợt trước, chưa kiểm lại hết.

## Đã sửa

Số lượng ở đầu trang và trong mục lục là của đợt review, chưa trừ các mục này.

| Mục | Vấn đề | Ngày sửa |
|---|---|---|
| [01-2](01-xac-thuc-auth/feature.md) | Mở lại nhiều tab cùng lúc có thể bị đăng xuất | 2026-12-23 |
| [01-4](01-xac-thuc-auth/feature.md) | Không có cách gửi lại email xác minh | 2026-12-23 |

## Nên sửa trước

Các mục mức cao, theo thứ tự feature. `04-1`, `04-2`, `06-1`, `12-1`, `12-2`, `16-1` là các thay đổi nhỏ và đang làm hỏng màn hình có sẵn, nên làm trước.

| Mục | Vấn đề | Bằng chứng |
|---|---|---|
| [01-1](01-xac-thuc-auth/feature.md) | Nút đăng nhập Facebook vẫn hiện nhưng route đã tắt | Đọc code |
| [03-1](03-gia-su-tutors/feature.md) | Xóa gia sư có thể xóa luôn lớp và chương trình | Đọc code |
| [04-1](04-phu-huynh-parents/feature.md) | Thêm phụ huynh từ UI luôn bị 422 | Đã chạy |
| [04-2](04-phu-huynh-parents/feature.md) | Sửa và xóa phụ huynh trả 404 | Đã chạy |
| [06-1](06-hoc-sinh-students/feature.md) | Bộ lọc theo lớp không có tác dụng | Đã chạy |
| [07-1](07-lop-hoc-classes/feature.md) | Lộ email và số điện thoại bạn cùng lớp | Đọc code |
| [07-2](07-lop-hoc-classes/feature.md) | Đổi gia sư không chuyển buổi học và bài tập | Đọc code |
| [07-3](07-lop-hoc-classes/feature.md) | Phụ huynh không có email có thể làm hỏng màn lớp | Cần xác nhận |
| [09-1](09-buoi-hoc-sessions/feature.md) | Phụ huynh luôn nhận danh sách buổi rỗng | Đọc code |
| [10-1](10-diem-danh-attendance/feature.md) | Học sinh và phụ huynh xem được điểm danh cả lớp | Đọc code |
| [12-1](12-diem-grades/feature.md) | Bảng điểm của gia sư không bao giờ hiện | Đã chạy |
| [12-2](12-diem-grades/feature.md) | Khi hiện được thì bảng điểm vẫn trống | Đọc code |
| [13-1](13-lich-schedule/feature.md) | Lịch của phụ huynh luôn trống | Đọc code |
| [16-1](16-cai-dat-settings/feature.md) | Lưu cài đặt dạy học và thanh toán luôn bị 403 | Đọc code |
| [19-1](19-thao-luan-chat/feature.md) | Tính năng trong spec chưa dùng được | Đọc code |
| [20-1](20-bao-cao-reports/feature.md) | Tỷ lệ nộp bài tính cả bài chưa nộp | Đọc code |
| [21-3](21-upload-files/feature.md) | URL công khai của R2 bỏ qua kiểm quyền tải tệp | Cần xác nhận |

## Bảo mật

| Mục | Mức | Vấn đề |
|---|---|---|
| [21-3](21-upload-files/feature.md) | Cao | URL R2 công khai (cần xác nhận cấu hình bucket) |
| [07-1](07-lop-hoc-classes/feature.md) | Cao | Lộ email, số điện thoại bạn cùng lớp |
| [10-1](10-diem-danh-attendance/feature.md) | Cao | Học sinh, phụ huynh xem điểm danh cả lớp |
| [08-1](08-tai-lieu-lop/feature.md) | Trung bình | Lộ đề bài của buổi chưa kết thúc |
| [01-3](01-xac-thuc-auth/feature.md) | Trung bình | Google sign-in tự tạo tài khoản TUTOR |
| [05-2](05-nguoi-dung-users/feature.md), [22-1](22-email/feature.md) | Trung bình | Mật khẩu thật gửi qua email |
| [00-4](00-nen-tang-rpc-bao-mat/feature.md) | Thấp | `GET /redis` chặn thiếu họ khóa nhạy cảm |
| [00-6](00-nen-tang-rpc-bao-mat/feature.md) | Thấp | `tutor` có thể dùng `guest:guest` ở production |

## Mục lục

| File | Spec | Cao | TB | Thấp |
|---|---|---|---|---|
| [00. Nền tảng: gateway, RPC, bảo mật](00-nen-tang-rpc-bao-mat/feature.md) | SPECS §1, §2 | 0 | 3 | 3 |
| [01. Xác thực](01-xac-thuc-auth/feature.md) | SPECS §4.1 | 1 | 2 | 1 |
| [02. Tổng quan](02-tong-quan-dashboard/feature.md) | F-A1, F-S1, F-P1 | 0 | 2 | 1 |
| [03. Quản lý gia sư](03-gia-su-tutors/feature.md) | F-A2 | 1 | 0 | 0 |
| [04. Quản lý phụ huynh](04-phu-huynh-parents/feature.md) | F-A3 | 2 | 1 | 2 |
| [05. Người dùng (mọi role)](05-nguoi-dung-users/feature.md) | F-A4 | 0 | 2 | 1 |
| [06. Học sinh](06-hoc-sinh-students/feature.md) | F-A5, F-T9 | 1 | 2 | 1 |
| [07. Lớp học](07-lop-hoc-classes/feature.md) | F-A6, F-T1, F-T2, F-T3, F-S2, F-P4, §4.6 | 3 | 1 | 2 |
| [08. Giáo trình và tài liệu lớp](08-tai-lieu-lop/feature.md) | F-S3 | 0 | 2 | 1 |
| [09. Buổi học](09-buoi-hoc-sessions/feature.md) | F-T4, F-S4, F-P5 | 1 | 1 | 1 |
| [10. Điểm danh](10-diem-danh-attendance/feature.md) | F-T4, F-S4, F-P5 | 1 | 0 | 2 |
| [11. Bài tập: giao, nộp, chấm](11-bai-tap-exercises/feature.md) | F-T5, F-T6, F-S5 | 0 | 2 | 2 |
| [12. Điểm](12-diem-grades/feature.md) | F-T10, F-S6, F-P2 | 2 | 1 | 2 |
| [13. Lịch](13-lich-schedule/feature.md) | F-T7, F-S8, F-P6 | 1 | 2 | 1 |
| [14. Chương trình, chương, bài học](14-chuong-trinh-curriculum/feature.md) | F-T8 | 0 | 0 | 3 |
| [15. Học phí](15-hoc-phi-fees/feature.md) | F-T11, F-S7, F-P3 | 0 | 3 | 2 |
| [16. Cài đặt và hồ sơ](16-cai-dat-settings/feature.md) | F-T12, F-S9, F-P7, §4.2 | 1 | 1 | 2 |
| [17. Thông báo](17-thong-bao-notifications/feature.md) | F-A7, §4.3 | 0 | 1 | 3 |
| [18. Trợ lý AI](18-tro-ly-ai/feature.md) | §4.4 | 0 | 2 | 1 |
| [19. Thảo luận](19-thao-luan-chat/feature.md) | §4.5 | 1 | 2 | 1 |
| [20. Báo cáo học tập](20-bao-cao-reports/feature.md) | F-A8 | 1 | 2 | 0 |
| [21. Tải tệp lên và xuống](21-upload-files/feature.md) | Dùng trong F-T4, F-T5, F-T8, F-S5 | 1 | 1 | 1 |
| [22. Email hệ thống](22-email/feature.md) | Phục vụ §4.1 và tạo tài khoản | 0 | 1 | 1 |
| [23. Trang nội bộ và mã cũ](23-noi-bo-legacy/feature.md) | F-A9, §6 | 0 | 0 | 2 |

## SPECS không còn khớp code

Các mục trong SPECS ghi “đã sửa” nhưng code hiện tại không có phần sửa ở gateway: #6 (`/users/grades`), #18 (`gender` của phụ huynh), #19 (`phone` khi tạo user). Cần kiểm xem các thay đổi đó có bị sót khi merge không.

- [02](02-tong-quan-dashboard/feature.md): SPECS §7 #11 ghi ADMIN/PARENT nhận số liệu của gia sư. Code đã sửa: phạm vi tính theo role.
- [04](04-phu-huynh-parents/feature.md): SPECS §7 #18 ghi lỗi 422 khi tạo phụ huynh đã sửa ở gateway. Code hiện tại không có phần sửa đó.
- [05](05-nguoi-dung-users/feature.md): SPECS mô tả màn `/users` và ghi menu ADMIN có mục này (§7 #17). UI hiện không còn trang, component hay menu đó.
- [05](05-nguoi-dung-users/feature.md): SPECS §7 #19 ghi `phone` đã sửa ở gateway. Code hiện tại không có.
- [12](12-diem-grades/feature.md): SPECS §7 #6 ghi `/users/grades` đã thêm ở gateway. Code hiện tại chỉ có phần ở `user`.
- [13](13-lich-schedule/feature.md): SPECS F-T7 ghi dialog lịch sửa lịch lặp hằng tuần. Thực tế `ScheduleFormDialog` tạo và sửa từng buổi học.
- [13](13-lich-schedule/feature.md): SPECS F-P6 ghi lịch lấy từ `/schedules`; thực tế là `/sessions`.
- [14](14-chuong-trinh-curriculum/feature.md): SPECS liệt kê `GET /curriculum/grades` và `/curriculum/by-grade/:id`; gateway không có cả hai.
- [15](15-hoc-phi-fees/feature.md): SPECS F-T11 ghi chỉ lấy tối đa 100 bản ghi; UI đã lấy mọi trang.
- [15](15-hoc-phi-fees/feature.md): F-P3 còn đánh dấu 🚧; code đã lấy con từ `/students/my-children`.
- [20](20-bao-cao-reports/feature.md): SPECS F-A8 ghi trang không có trong menu; menu ADMIN hiện đã có.
- [23](23-noi-bo-legacy/feature.md): SPECS §6 ghi `/api/jev/*` không xác thực token. Code đã xác thực qua gateway, kiểm role, giới hạn tần suất và tắt trên production.

## Cách đọc mức bằng chứng

- **Đã chạy:** đã chạy schema thật, hoặc quét đối chiếu route UI với controller gateway.
- **Đọc code:** lần theo code qua các lớp; chưa tái hiện trên app đang chạy.
- **Cần xác nhận:** có căn cứ trong code nhưng kết quả phụ thuộc dữ liệu hoặc hành vi lúc chạy.

## Đã kiểm tra

| Repo | Typecheck | Unit test |
|---|---|---|
| gateway | Đạt | 472 đạt, 5 bỏ qua |
| user | Đạt | 910 đạt, 2 bỏ qua |
| tutor | Đạt | 846 đạt |
| third | Đạt | 730 đạt |
| ui | Đạt | 370 đạt, 1 todo |

Test đều đạt nên các lỗi ở đây chưa được test nào phủ. Chưa chạy lint, e2e, hay app thật với database.

Ngày 2026-12-23 chạy lại riêng gateway: typecheck đạt, 472 test đạt, 5 bỏ qua. Bốn repo còn lại không chạy lại.
