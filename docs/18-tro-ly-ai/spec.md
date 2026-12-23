# Trợ lý AI

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: AI-1, AI-2 trong [SPEC.md](../SPEC.md) · Review code: [18](feature.md)

## Trạng thái

**Đang tắt.** Handler RPC ở `tutor` và lời gọi ở gateway đều bị chú thích lại. Có nằm trong bản đầu hay không: Q8.

## Yêu cầu trong lúc tắt

Ẩn menu, trang `/ai-chat` và widget phân tích ở mọi vai trò.

## API đã khai báo

| Method | Đường dẫn | Quyền ở gateway | RPC dự kiến |
|---|---|---|---|
| POST | `/ai-chat/chat` | Đã đăng nhập, 10 lần/phút | `ai.chat` |
| GET | `/ai-chat/history` | Đã đăng nhập | `ai.history` |
| DELETE | `/ai-chat/history` | Đã đăng nhập | `ai.clearHistory` |
Cả ba route hiện trả 503.

## Dữ liệu vào

`message` dài 1–4000 ký tự. `limit` của lịch sử: gateway nhận đến 200 nhưng service cắt còn 100; cần thống nhất.

## Hành vi của code hiện có

1. Mỗi câu hỏi được gửi độc lập, model không nhận các tin trước.
2. Lịch sử nằm trong bộ nhớ: 100 tin mỗi người, 500 người. Khởi động lại là mất.
3. Quá 120 giây thì dừng và trả 504.
4. Model không dùng được công cụ hoặc tệp nào.

## Điều kiện để bật

- [ ] Hạn mức chi phí theo người và theo ngày.
- [ ] Lịch sử lưu trong database.
- [ ] Gửi các tin gần nhất làm ngữ cảnh.
- [ ] Chốt dữ liệu học sinh nào được gửi cho bên thứ ba.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Đăng nhập bằng bất kỳ vai trò nào khi AI đang tắt | Không thấy lối vào AI | Lỗi (V-09) |
| 2 | Sau khi bật, hỏi câu tiếp nối câu trước | Trả lời đúng ngữ cảnh | Thiếu |
| 3 | Sau khi bật, vượt hạn mức ngày | Bị từ chối kèm thông báo rõ | Thiếu |
