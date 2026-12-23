# Thông báo

[← Mục lục](../feature-index.md) · Spec: F-A7, §4.3 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Mọi role xem của mình; ADMIN/TUTOR gửi.

**Luồng:** `tutor`/`user` → `notification.create` → `third`; UI hỏi lại mỗi 60 giây

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| POST | `/notifications` | ADMIN, TUTOR |
| GET | /notifications · /notifications/:id | Người nhận |
| PATCH | /notifications/read-all · /notifications/:id/read | Người nhận |
| DELETE | `/notifications/:id` | Người nhận |

## File chính

- [`ui/app/(app)/notifications/page.tsx`](<../../../ui/app/(app)/notifications/page.tsx>)
- [`ui/lib/services/notification.service.ts`](<../../../ui/lib/services/notification.service.ts>)
- [`third/src/features/notification/notification.service.ts`](<../../../third/src/features/notification/notification.service.ts>)
- [`third/src/features/notification/notification.repository.ts`](<../../../third/src/features/notification/notification.repository.ts>)

## Module gateway

Controller: [`src/features/notification/notification.controller.ts`](../../src/features/notification/notification.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /notifications` | ADMIN, TUTOR | `notification.create` → `third_queue` |
| `GET /notifications` | Đã đăng nhập | `notification.getAll` → `third_queue` |
| `PATCH /notifications/read-all` | Đã đăng nhập | `notification.markAllAsRead` → `third_queue` |
| `GET /notifications/:id` | Đã đăng nhập | `notification.getById` → `third_queue` |
| `PATCH /notifications/:id/read` | Đã đăng nhập | `notification.markAsRead` → `third_queue` |
| `DELETE /notifications/:id` | Đã đăng nhập | `notification.delete` → `third_queue` |

## Lỗi và rủi ro

### 17-1. Phụ huynh ít khi nhận thông báo

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Phụ huynh được báo khi con có tài khoản hoặc vào lớp. Thay đổi buổi học, bài tập mới và yêu cầu làm lại chỉ gửi cho học sinh.

- **Vị trí:** [`tutor/src/features/class/class.service.ts:452`](<../../../tutor/src/features/class/class.service.ts#L452>), [`tutor/src/features/session/session.service.ts:521`](<../../../tutor/src/features/session/session.service.ts#L521>), [`tutor/src/features/exercise/exercise.service.ts:399`](<../../../tutor/src/features/exercise/exercise.service.ts#L399>)
- **Cách sửa:** Thêm phụ huynh vào người nhận nếu nghiệp vụ yêu cầu.

### 17-2. Không có loại TUITION nào được gửi

**Mức:** Thấp · **Bằng chứng:** Đọc code

UI có tab Học phí, nhưng không thấy chỗ nào ở backend tạo thông báo loại này.

- **Vị trí:** [`ui/app/(app)/notifications/page.tsx:42`](<../../../ui/app/(app)/notifications/page.tsx#L42>)
- **Cách sửa:** Gửi khi tạo hoặc quá hạn học phí, hoặc bỏ tab.

### 17-3. Hỏi lại server liên tục

**Mức:** Thấp · **Bằng chứng:** Đọc code

Trang thông báo gọi thêm 4 truy vấn đếm mỗi phút.

- **Vị trí:** [`ui/lib/services/notification.service.ts:126`](<../../../ui/lib/services/notification.service.ts#L126>)
- **Cách sửa:** Gộp thành một API đếm theo loại.

### 17-4. Tìm kiếm phân biệt dấu và chỉ theo tiêu đề

**Mức:** Thấp · **Bằng chứng:** Đọc code

Gõ “hoc phi” không ra “Học phí”.

- **Vị trí:** [`third/src/features/notification/notification.repository.ts:99`](<../../../third/src/features/notification/notification.repository.ts#L99>)
- **Cách sửa:** Dùng `unaccent`, tìm cả nội dung.

## Phần đang tốt

- Chỉ người nhận đọc, đánh dấu và xóa được.
- Link điều hướng được lọc an toàn.
