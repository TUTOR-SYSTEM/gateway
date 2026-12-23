# Cài đặt và hồ sơ

[← Mục lục](../feature-index.md) · Spec: F-T12, F-S9, F-P7, §4.2 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Hồ sơ, bảo mật: mọi role. Lớp học, học phí: TUTOR.

**Luồng:** UI `/settings` → `settings.*` → `tutor`; hồ sơ → `user.*` → `user`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET/PUT | `/settings/teaching` | ADMIN, TUTOR |
| GET/PUT | `/settings/payment` | ADMIN, TUTOR |
| PUT | `/users` | Chính mình |
| POST | `/users/change-password` | Chính mình |

## File chính

- [`gateway/src/features/tutor-settings/tutor-settings.controller.ts`](<../../src/features/tutor-settings/tutor-settings.controller.ts>)
- [`tutor/src/features/tutor-settings/tutor-settings.service.ts`](<../../../tutor/src/features/tutor-settings/tutor-settings.service.ts>)
- [`ui/components/settings/profile-panel.tsx`](<../../../ui/components/settings/profile-panel.tsx>)
- [`ui/components/settings/notifications-panel.tsx`](<../../../ui/components/settings/notifications-panel.tsx>)

## Module gateway

Controller: [`src/features/tutor-settings/tutor-settings.controller.ts`](../../src/features/tutor-settings/tutor-settings.controller.ts), [`src/features/user/user.controller.ts`](../../src/features/user/user.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /settings/teaching` | ADMIN, TUTOR | `settings.teachingGet` → `tutor_queue` |
| `PUT /settings/teaching` | ADMIN, TUTOR | `settings.teachingUpdate` → `tutor_queue` |
| `GET /settings/payment` | ADMIN, TUTOR | `settings.paymentGet` → `tutor_queue` |
| `PUT /settings/payment` | ADMIN, TUTOR | `settings.paymentUpdate` → `tutor_queue` |
| `PUT /users` | Đã đăng nhập | `user.updateUser` → `user_queue` |
| `POST /users/change-password` | Đã đăng nhập | `user.changePassword` → `user_queue` |

## Lỗi và rủi ro

### 16-1. Lưu cài đặt dạy học và thanh toán luôn bị 403

**Mức:** Cao · **Bằng chứng:** Đọc code

Gateway chỉ gửi `{ userId, data }`, còn service bắt buộc có `role` và ném `FORBIDDEN_ROLE`. Gia sư không lưu được tài khoản ngân hàng nên cũng không có QR.

- **Vị trí:** [`gateway/src/features/tutor-settings/tutor-settings.controller.ts:44`](<../../src/features/tutor-settings/tutor-settings.controller.ts#L44>), [`gateway/src/features/tutor-settings/tutor-settings.controller.ts:68`](<../../src/features/tutor-settings/tutor-settings.controller.ts#L68>), [`tutor/src/features/tutor-settings/tutor-settings.service.ts:12`](<../../../tutor/src/features/tutor-settings/tutor-settings.service.ts#L12>)
- **Cách sửa:** Gửi thêm `role: user.role` ở cả hai lệnh; thêm test cho payload gateway.

### 16-2. Nhiều công tắc lưu được nhưng không có tác dụng

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Không service nào đọc nhắc học sinh, đặt lịch online, tự tạo hóa đơn, nghỉ giữa buổi, nhắc thanh toán, biên lai.

- **Vị trí:** [`tutor/src/features/tutor-settings/tutor-settings.service.ts`](<../../../tutor/src/features/tutor-settings/tutor-settings.service.ts>)
- **Cách sửa:** Ẩn cho đến khi có tính năng thật.

### 16-3. Tab Thông báo không lưu

**Mức:** Thấp · **Bằng chứng:** Đọc code

Màn tĩnh; SPECS §7 #12 vẫn đúng.

- **Vị trí:** [`ui/components/settings/notifications-panel.tsx`](<../../../ui/components/settings/notifications-panel.tsx>)
- **Cách sửa:** Ẩn tab hoặc làm API.

### 16-4. Hồ sơ phụ huynh không hiện danh sách con

**Mức:** Thấp · **Bằng chứng:** Đọc code

Comment nói chưa có API, nhưng `/students/my-children` đã có.

- **Vị trí:** [`ui/components/settings/profile-panel.tsx:59`](<../../../ui/components/settings/profile-panel.tsx#L59>)
- **Cách sửa:** Dùng API đó để hiện danh sách.
