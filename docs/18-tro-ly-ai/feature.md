# Trợ lý AI

[← Mục lục](../feature-index.md) · Spec: §4.4 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR, STUDENT, PARENT; đang tắt.

**Luồng:** UI `/ai-chat` → gateway trả 503. Handler ở `tutor` đang bị comment.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| POST | `/ai-chat/chat` | Trả 503 |
| GET | `/ai-chat/history` | Trả 503 |

## File chính

- [`ui/components/ai-chat/ai-analysis-widget.tsx`](<../../../ui/components/ai-chat/ai-analysis-widget.tsx>)
- [`gateway/src/features/ai-chat/ai-chat.controller.ts`](<../../src/features/ai-chat/ai-chat.controller.ts>)
- [`tutor/src/features/agents/agents.service.ts`](<../../../tutor/src/features/agents/agents.service.ts>)

## Module gateway

Controller: [`src/features/ai-chat/ai-chat.controller.ts`](../../src/features/ai-chat/ai-chat.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /ai-chat/chat` | Đã đăng nhập | Không gọi RPC |
| `GET /ai-chat/history` | Đã đăng nhập | Không gọi RPC |
| `DELETE /ai-chat/history` | Đã đăng nhập | Không gọi RPC |

## Lỗi và rủi ro

### 18-1. Tính năng đã tắt nhưng menu vẫn hiện

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Mỗi tin nhắn đều báo lỗi.

- **Vị trí:** [`ui/components/layout/app-sidebar.tsx:62`](<../../../ui/components/layout/app-sidebar.tsx#L62>), [`gateway/src/features/ai-chat/ai-chat.controller.ts`](<../../src/features/ai-chat/ai-chat.controller.ts>)
- **Cách sửa:** Ẩn menu, trang và widget bằng một cờ như phần chat.

### 18-2. Lịch sử không được gửi cho model

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Trợ lý không nhớ ngữ cảnh. Lịch sử nằm trong RAM nên mất khi khởi động lại. Chỉ ảnh hưởng khi bật lại.

- **Vị trí:** [`tutor/src/features/agents/agents.service.ts:63`](<../../../tutor/src/features/agents/agents.service.ts#L63>)
- **Cách sửa:** Lưu DB và gửi các lượt gần nhất.

### 18-3. Thời gian chờ không khớp

**Mức:** Thấp · **Bằng chứng:** Đọc code

UI bỏ cuộc sau 30 giây, agent chạy tới 120 giây và vẫn tốn phí.

- **Vị trí:** [`ui/lib/axios/client.ts:112`](<../../../ui/lib/axios/client.ts#L112>)
- **Cách sửa:** Dùng streaming, hoặc thống nhất timeout.

## Việc cần kiểm thêm

- Trước khi bật: giới hạn tần suất, kiểm role và hạn mức chi phí.
