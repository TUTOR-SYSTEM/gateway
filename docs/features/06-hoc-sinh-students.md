# Học sinh

[← Mục lục](README.md) · Spec: F-A5, F-T9 ([SPECS.md](../../ui/docs/SPECS.md))

## Phạm vi

ADMIN: tất cả. TUTOR: học sinh của mình, không xóa.

**Luồng:** UI `/students` → gateway `students` → `student.*` → `user`; ghi danh qua `POST /classes/:id/students` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET/POST | `/students` | ADMIN, TUTOR |
| GET/PUT | `/students/:id` | ADMIN, TUTOR |
| DELETE | `/students/:id` | ADMIN |
| PUT | `/students/:id/password` | ADMIN, TUTOR |
| GET | /students/parents · /students/get-student-code | ADMIN, TUTOR |
| GET | `/students/my-children` | PARENT |

## File chính

- [`ui/app/(app)/students/page.tsx`](<../../ui/app/(app)/students/page.tsx>)
- [`ui/components/students/add-student-dialog.tsx`](<../../ui/components/students/add-student-dialog.tsx>)
- [`ui/components/students/edit-student-dialog.tsx`](<../../ui/components/students/edit-student-dialog.tsx>)
- [`gateway/src/packages/entities/student/student.schema.ts`](<../../gateway/src/packages/entities/student/student.schema.ts>)
- [`user/src/features/student/student.service.ts`](<../../user/src/features/student/student.service.ts>)

## Lỗi và rủi ro

### 06-1. Bộ lọc theo lớp không có tác dụng

**Mức:** Cao · **Bằng chứng:** Đã chạy

Gateway cắt `classId` khỏi query (đã chạy schema thật). Danh sách vẫn hiện mọi học sinh dù `user` đã hỗ trợ lọc.

- **Vị trí:** [`ui/app/(app)/students/page.tsx:154`](<../../ui/app/(app)/students/page.tsx#L154>), [`gateway/src/packages/entities/student/student.schema.ts:80`](<../../gateway/src/packages/entities/student/student.schema.ts#L80>), [`user/src/features/student/student.repository.ts:387`](<../../user/src/features/student/student.repository.ts#L387>)
- **Cách sửa:** Thêm `classId: z.string().uuid().optional()` vào `getStudentsQuerySchema`.

### 06-2. Xóa học sinh kéo theo học phí, bài làm, điểm danh

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Không kiểm lịch sử trước khi cascade, nên mất dữ liệu tài chính.

- **Vị trí:** [`user/src/features/student/student.service.ts:809`](<../../user/src/features/student/student.service.ts#L809>)
- **Cách sửa:** Chặn khi có học phí, hoặc chuyển sang ngừng hoạt động.

### 06-3. Dialog sửa chỉ biết lớp đầu tiên

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Học sinh học nhiều lớp chỉ thấy và đổi được một lớp.

- **Vị trí:** [`ui/lib/students/map-api-student.ts:38`](<../../ui/lib/students/map-api-student.ts#L38>), [`ui/components/students/edit-student-dialog.tsx:295`](<../../ui/components/students/edit-student-dialog.tsx#L295>)
- **Cách sửa:** Hiện tất cả lớp, thêm/gỡ từng lớp.

### 06-4. Trang chi tiết chỉ lấy 100 bài

**Mức:** Thấp · **Bằng chứng:** Đọc code

Điểm trung bình sai khi học sinh có hơn 100 bài.

- **Vị trí:** [`ui/app/(app)/students/[id]/page.tsx:129`](<../../ui/app/(app)/students/[id]/page.tsx#L129>)
- **Cách sửa:** Dùng `useAllExercises` hoặc thống kê phía server.

## Phần đang tốt

- Tạo học sinh xong mà ghi danh lỗi thì lần sau chỉ thử lại bước ghi danh.
- Xóa học sinh không xóa phụ huynh.
