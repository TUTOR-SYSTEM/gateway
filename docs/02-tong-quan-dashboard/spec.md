# Tổng quan

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: DSH-1 trong [SPEC.md](../SPEC.md) · Review code: [02](feature.md)

## Mục tiêu

Mỗi vai trò mở ứng dụng là thấy việc cần làm hôm nay và các con số chính.

## Vai trò và phạm vi

| Vai trò | Dữ liệu được tính |
|---|---|
| ADMIN | Toàn hệ thống, có thêm thống kê người dùng theo vai trò |
| TUTOR | Lớp mình dạy và học sinh được gán cho mình |
| STUDENT | Lớp mình học, bài tập và học phí của mình |
| PARENT | Lớp, bài tập và học phí của các con |

## Màn hình

`/` là trang đầu sau khi đăng nhập, dùng cho mọi vai trò.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/dashboard/overview` | Đã đăng nhập | `dashboard.overview` |

## Dữ liệu trả về

| Trường | Cách tính |
|---|---|
| `stats.classesCount` | Số lớp trong phạm vi |
| `stats.studentsCount` | ADMIN: toàn bộ học sinh; TUTOR: học sinh được gán; vai trò khác: 0 |
| `stats.childrenCount` | Số con, chỉ có nghĩa với PARENT |
| `stats.sessionsThisWeek`, `sessionsCompletedThisWeek` | Tổng số buổi trong tuần, và số đã `COMPLETED` |
| `stats.sessionsTodayPending` | Buổi hôm nay chưa `COMPLETED` hoặc `CANCELLED` |
| `stats.revenueThisMonth` | Tổng học phí `PAID` có `paidDate` trong tháng |
| `stats.overdueTuitionCount` | Số hóa đơn `OVERDUE` |
| `stats.assignmentsPending` | Bài `ASSIGNED` và `RESUBMIT` |
| `stats.assignmentsToGrade`, `assignmentsGraded` | Bài `SUBMITTED`; bài `GRADED` |
| `todaySchedule`, `upcomingSchedule` | Buổi hôm nay; tối đa 5 buổi sắp tới chưa kết thúc hoặc hủy |
| `monthly` | 12 tháng của năm hiện tại: doanh thu, buổi, học sinh mới, lớp mới, doanh thu cộng dồn |
| `recentNotifications` | 5 thông báo mới nhất |

## Quy tắc nghiệp vụ

1. Không vai trò nào nhận số liệu ngoài phạm vi ở bảng trên.
2. Mốc ngày, tuần và tháng phải theo giờ Việt Nam.
3. Doanh thu chỉ tính khoản đã đóng và có ngày đóng.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Hai gia sư khác nhau mở trang | Mỗi người chỉ thấy số liệu lớp của mình | Đạt |
| 2 | Phụ huynh có hai con mở trang | Bài tập và học phí gồm cả hai con | Đạt |
| 3 | Máy chủ chạy giờ UTC, lúc 01:00 sáng giờ Việt Nam | "Hôm nay" là ngày theo giờ Việt Nam | Lỗi (V-14) |
| 4 | Hóa đơn được tạo thẳng ở trạng thái `PAID` | Số tiền có trong doanh thu tháng | Lỗi (V-10) |
