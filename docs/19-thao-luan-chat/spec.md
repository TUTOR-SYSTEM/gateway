# Thảo luận

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: CHAT-1 trong [SPEC.md](../SPEC.md) · Review code: [19](feature.md)

## Trạng thái

**Đang tắt** (`CHAT_AVAILABLE = false`). Code nằm ở `tutor`, chưa đi qua gateway. Có nằm trong bản đầu hay không: Q8.

## Loại hội thoại

| Loại | Ai tạo | Thành viên |
|---|---|---|
| `DIRECT` | Một trong hai người | Đúng hai người, không thêm được |
| `GROUP` | Người có quyền chat với mọi thành viên | Tùy chọn |
| `CLASS` | Gia sư của lớp hoặc ADMIN | Gia sư và học sinh của lớp; mỗi lớp một hội thoại |

## Ai chat được với ai

| Người gửi | Được chat với |
|---|---|
| ADMIN | Mọi người |
| TUTOR | Học sinh và phụ huynh thuộc lớp mình; không với ADMIN hoặc gia sư khác |
| STUDENT | Gia sư của mình, bạn cùng lớp |
| PARENT | Gia sư của con |

## Màn hình

`/discussions`, dành cho TUTOR, STUDENT, PARENT.

## Sự kiện WebSocket (namespace `/chat`)

| Hướng | Sự kiện |
|---|---|
| Client gửi | `message:send`, `message:read`, `conversation:join`, `conversation:leave`, `typing:start`, `typing:stop`, `user:get-online` |
| Server phát | `message:receive`, `message:read`, `typing:start`, `typing:stop`, `user:status` |

## Quy tắc nghiệp vụ

1. Chỉ thành viên đọc và gửi được tin.
2. Tin nhắn có trạng thái `SENT`, `DELIVERED`, `READ`.
3. Tải tin theo lô 50, từ mới đến cũ.
4. Số chưa đọc tính theo lần đọc cuối của từng người.

## Điều kiện để bật

- [ ] Đi qua gateway, dùng chung xác thực phiên.
- [ ] Dùng một hàm kiểm quyền cho cả REST và WebSocket.
- [ ] Hai người cùng mở hội thoại một lúc vẫn chỉ tạo một hội thoại `DIRECT`.
- [ ] Học sinh rời lớp thì mất quyền vào hội thoại lớp.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | TUTOR nhắn học sinh không thuộc lớp mình | Bị từ chối | Có trong code, chưa chạy thật |
| 2 | Mở chat với cùng một người lần hai | Dùng lại hội thoại cũ | Có trong code; hai yêu cầu đồng thời có thể tạo trùng |
| 3 | Client gọi chat qua gateway | Hoạt động như các feature khác | Thiếu |
