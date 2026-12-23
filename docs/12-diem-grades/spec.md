# Bảng điểm

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: GRD-1, GRD-2 trong [SPEC.md](../SPEC.md) · Review code: [12](feature.md)

## Mục tiêu

Xem kết quả học tập tổng hợp từ các bài đã chấm. Feature này không có nơi nhập điểm riêng.

## Vai trò và phạm vi

TUTOR xem điểm lớp mình; STUDENT xem điểm của mình; PARENT xem điểm của con.

## Màn hình

`/grades`, hiển thị khác nhau theo vai trò.

## API

Dùng `GET /exercises` (xem [11](../11-bai-tap-exercises/spec.md)), lọc theo `classId` hoặc `studentId`.

UI còn gọi `/users/grades`, route mà gateway không có. **Đề xuất:** bỏ lời gọi đó và lấy điểm từ `/exercises`.

## Quy tắc nghiệp vụ

1. Điểm chỉ lấy từ bài `GRADED`, thang 0–10.
2. Bài chưa chấm hiện là chưa có điểm, không tính là 0.
3. Điểm trung bình là trung bình cộng các bài `GRADED`, làm tròn một chữ số thập phân.
4. Phải tính đủ mọi bài, không chỉ trang đầu tiên.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | TUTOR chọn một lớp có bài đã chấm | Thấy điểm từng học sinh | Lỗi: màn hình trống (V-08) |
| 2 | STUDENT có 3 bài đã chấm, 1 bài chưa chấm | Trung bình tính trên 3 bài | Đạt |
| 3 | PARENT có con với hơn 100 bài | Trung bình tính trên mọi bài | Lỗi: chỉ lấy 100 bài |
