# Báo cáo học tập

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: RPT-1..RPT-3 trong [SPEC.md](../SPEC.md) · Review code: [20](feature.md)

## Mục tiêu

ADMIN đánh giá chất lượng dạy học toàn hệ thống và so sánh các lớp.

## Vai trò và phạm vi

Chỉ ADMIN.

## Màn hình

`/reports`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/reports/learning/summary` | ADMIN | `report.summary` |
| GET | `/reports/learning/attendance-trend` | ADMIN | `report.attendanceTrend` |
| GET | `/reports/learning/classes` | ADMIN | `report.classList` |

Danh sách lớp nhận `page`, `limit` (tối đa 100) và `search`.

## Chỉ số

| Chỉ số | Công thức yêu cầu | Code hiện tại |
|---|---|---|
| Tỷ lệ chuyên cần | Lượt có mặt / tổng lượt điểm danh | Buổi hoàn thành / buổi đã xử lý |
| Tỷ lệ nộp bài | Bài `SUBMITTED` và `GRADED` / tổng số bài | Tính cả bài `ASSIGNED` là đã nộp |
| Tiến độ trung bình | Trung bình của mọi lớp có chương trình, tính cả 0% | Bỏ qua lớp 0% |
| Tiến độ của lớp | Số bài học đã dạy / tổng số bài học | Đúng |
| Điểm trung bình | Trung bình bài đã chấm, một chữ số thập phân | Đúng |

Xu hướng chuyên cần gồm 6 tháng gần nhất, tháng ghi dạng `MM/YYYY`.

## Quy tắc nghiệp vụ

1. Mẫu số bằng 0 thì hiện "chưa có dữ liệu", không hiện 0%.
2. Mốc tháng tính theo giờ Việt Nam.
3. Cùng một chỉ số ở thẻ tổng và ở bảng lớp phải dùng cùng công thức.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Có 10 lượt điểm danh, 8 có mặt | Chuyên cần là 80% | Lỗi (V-18) |
| 2 | Có 10 bài: 4 đã chấm, 2 đã nộp, 4 chưa nộp | Tỷ lệ nộp là 60% | Lỗi (V-18) |
| 3 | Hai lớp có tiến độ 0% và 50% | Trung bình là 25% | Lỗi: ra 50% (V-18) |
| 4 | TUTOR mở `/reports` | Bị chặn ở UI và API | Đạt |
