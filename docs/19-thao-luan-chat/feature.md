# Thảo luận

[← Mục lục](../feature-index.md) · Spec: §4.5 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR, STUDENT, PARENT; đang tắt.

**Luồng:** UI có sẵn hook REST và socket, nhưng gateway không có controller hay namespace `/chat`. Service `tutor` đã viết.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| * | `/chat/*` | **Không có route** |

## File chính

- [`ui/lib/chat/availability.ts`](<../../../ui/lib/chat/availability.ts>)
- [`ui/hooks/useChat.hook.ts`](<../../../ui/hooks/useChat.hook.ts>)
- [`tutor/src/features/chat/conversation.service.ts`](<../../../tutor/src/features/chat/conversation.service.ts>)
- [`tutor/src/features/chat/message.service.ts`](<../../../tutor/src/features/chat/message.service.ts>)

## Module gateway

Gateway chưa có module `chat`: không có controller, không có pattern `chat.*`, không có route trong `rmq.constants.ts`.

## Lỗi và rủi ro

### 19-1. Tính năng trong spec chưa dùng được

**Mức:** Cao · **Bằng chứng:** Đọc code

Tắt có chủ đích: `CHAT_AVAILABLE = false`, menu đã ẩn. Xếp cao vì là khoảng trống so với spec, không phải lỗi mới.

- **Vị trí:** [`ui/lib/chat/availability.ts`](<../../../ui/lib/chat/availability.ts>)
- **Cách sửa:** Chốt phạm vi; nếu làm thì thêm controller và socket ở gateway sau khi sửa các mục dưới.

### 19-2. Danh sách người nhận mâu thuẫn với quyền

**Mức:** Trung bình · **Bằng chứng:** Đọc code

STUDENT/PARENT thấy ADMIN trong danh sách, nhưng nhắn thì bị 403.

- **Vị trí:** [`tutor/src/features/chat/conversation.service.ts:421`](<../../../tutor/src/features/chat/conversation.service.ts#L421>), [`tutor/src/features/chat/conversation.service.ts:546`](<../../../tutor/src/features/chat/conversation.service.ts#L546>)
- **Cách sửa:** Dùng chung một hàm quyền.

### 19-3. Có thể tạo trùng hội thoại

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Tạo hội thoại và thành viên không nằm trong transaction.

- **Vị trí:** [`tutor/src/features/chat/conversation.service.ts:160`](<../../../tutor/src/features/chat/conversation.service.ts#L160>)
- **Cách sửa:** Thêm khóa duy nhất cho cặp người dùng và dùng transaction.

### 19-4. Phân trang tin nhắn có thể sót

**Mức:** Thấp · **Bằng chứng:** Đọc code

Con trỏ chỉ dựa vào `createdAt` và không kiểm tin thuộc hội thoại.

- **Vị trí:** [`tutor/src/features/chat/message.service.ts:22`](<../../../tutor/src/features/chat/message.service.ts#L22>)
- **Cách sửa:** Dùng cặp `(createdAt, id)` và lọc theo hội thoại.
