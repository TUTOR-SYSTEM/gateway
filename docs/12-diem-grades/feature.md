# Điểm

[← Mục lục](../feature-index.md) · Spec: F-T10, F-S6, F-P2 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR xem bảng điểm; STUDENT xem của mình; PARENT xem của con.

**Luồng:** UI `/grades` chia theo role → `/users/grades`, `/classes`, `/sessions`, `/exercises`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/users/grades` | **Không có route** |
| GET | `/curriculum/by-grade/:id` | **Không có route** |
| GET | /exercises · /classes/:id/students · /sessions | Theo quyền |

## File chính

- [`ui/components/grades/grades-page.tsx`](<../../../ui/components/grades/grades-page.tsx>)
- [`ui/components/practice/student-assignments-view.tsx`](<../../../ui/components/practice/student-assignments-view.tsx>)
- [`ui/components/practice/parent-portal-view.tsx`](<../../../ui/components/practice/parent-portal-view.tsx>)
- [`ui/lib/services/user.service.ts`](<../../../ui/lib/services/user.service.ts>)

## Module gateway

Không có module gateway riêng: màn điểm dùng route của `class`, `session`, `exercise` và `user` (xem file 05, 07, 09, 11).

## Lỗi và rủi ro

### 12-1. Bảng điểm của gia sư không bao giờ hiện

**Mức:** Cao · **Bằng chứng:** Đã chạy

Trang cần `GET /users/grades` nhưng gateway không có route (`user` đã có `user.getMyGrades`). Nhận 404 thì danh sách khối rỗng và cả phần bảng điểm bị ẩn.

- **Vị trí:** [`ui/lib/services/user.service.ts:118`](<../../../ui/lib/services/user.service.ts#L118>), [`ui/components/grades/grades-page.tsx:923`](<../../../ui/components/grades/grades-page.tsx#L923>), [`gateway/src/features/user/user.controller.ts`](<../../src/features/user/user.controller.ts>)
- **Cách sửa:** Thêm route `GET /users/grades`, khai báo trước các route có `:id`. Không để bảng điểm phụ thuộc vào khối đã chọn.

### 12-2. Khi hiện được thì bảng điểm vẫn trống

**Mức:** Cao · **Bằng chứng:** Đọc code

UI đọc `data` trong khi API trả `sessions`, nên không có cột buổi nào.

- **Vị trí:** [`ui/components/grades/grades-page.tsx:215`](<../../../ui/components/grades/grades-page.tsx#L215>), [`tutor/src/features/session/session.repository.ts:100`](<../../../tutor/src/features/session/session.repository.ts#L100>)
- **Cách sửa:** Dùng `useAllSessions` hoặc đọc `d.sessions`; cách đầu bỏ luôn giới hạn 100 buổi.

### 12-3. Thẻ khối lớp gọi API không tồn tại

**Mức:** Trung bình · **Bằng chứng:** Đã chạy

Mở thẻ khối luôn hiện “chưa có chương trình”, che mất lỗi 404.

- **Vị trí:** [`ui/components/grades/grades-page.tsx:494`](<../../../ui/components/grades/grades-page.tsx#L494>)
- **Cách sửa:** Thêm endpoint hoặc bỏ thẻ; hiện trạng thái lỗi.

### 12-4. Bài chưa nộp hiện là chờ chấm

**Mức:** Thấp · **Bằng chứng:** Đọc code

Mọi trạng thái khác `GRADED` dùng chung một nhãn.

- **Vị trí:** [`ui/components/grades/grades-page.tsx:434`](<../../../ui/components/grades/grades-page.tsx#L434>)
- **Cách sửa:** Tách nhãn `ASSIGNED`, `SUBMITTED`, `RESUBMIT`.

### 12-5. Cổng phụ huynh thiếu dữ liệu

**Mức:** Thấp · **Bằng chứng:** Đọc code

Chỉ lấy 100 bài; bài phải làm lại hiện như đã nộp.

- **Vị trí:** [`ui/lib/services/parent-portal.service.ts:41`](<../../../ui/lib/services/parent-portal.service.ts#L41>), [`ui/components/practice/parent-portal-view.tsx:36`](<../../../ui/components/practice/parent-portal-view.tsx#L36>)
- **Cách sửa:** Lấy mọi trang và thêm trạng thái làm lại.

## Lệch so với SPECS

- SPECS §7 #6 ghi `/users/grades` đã thêm ở gateway. Code hiện tại chỉ có phần ở `user`.
