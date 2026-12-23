# Đặc tả hệ thống Tutor

Phiên bản 1.0 (bản nháp), ngày 2026-12-23. Phạm vi: 5 repo `gateway`, `user`, `tutor`, `third`, `ui`.

| Repo | Nhánh | Commit | Ghi chú |
|---|---|---|---|
| gateway | `develop` | `aecdb85` | Có thay đổi chưa commit (OTP, gửi lại email xác minh) |
| user | `feat/auth` | `d5a8434` | Có thay đổi chưa commit |
| tutor | `develop` | `0156c5c` | Có thay đổi chưa commit |
| third | `develop` | `a85f703` | Có thay đổi chưa commit |
| ui | `feat/auth` | `d507d69` | Có thay đổi chưa commit |

Spec này mô tả code đang có trên máy, gồm cả phần chưa commit.

**Cách đọc.** Mục 1–8 là yêu cầu: hệ thống phải làm gì. Trạng thái của từng yêu cầu:

- **Đạt**: code hiện tại làm đúng yêu cầu, theo kết quả đọc code.
- **Lỗi**: đã có code nhưng sai yêu cầu; mã trong ngoặc dẫn tới mục 9.
- **Thiếu**: chưa có code, hoặc đang tắt.
- **Chờ chốt**: yêu cầu phụ thuộc một quyết định ở mục 10.

**Tài liệu liên quan**

- [Review theo feature](feature-index.md): chi tiết từng lỗi, vị trí file và cách sửa.
- [Đặc tả màn hình UI](../../ui/docs/SPECS.md): mô tả từng màn. Một số chỗ đã cũ; khi hai bản khác nhau thì dùng bản này.
- [Danh mục endpoint](../API_ENDPOINTS.md): request, response và mã lỗi.

---

## 1. Mục tiêu và phạm vi

Ứng dụng web giúp gia sư quản lý lớp học, buổi học, bài tập và học phí. Học sinh và phụ huynh theo dõi việc học trên cùng hệ thống.

**Trong phạm vi**

- Quản lý tài khoản theo 4 vai trò.
- Lớp, lịch, buổi học, điểm danh.
- Chương trình, chương, bài học và tài liệu.
- Giao, nộp, chấm bài tập và xem điểm.
- Ghi nhận học phí và hiện thông tin chuyển khoản.
- Thông báo trong ứng dụng, email hệ thống, báo cáo cho quản trị viên.

**Ngoài phạm vi phiên bản này**

- Cổng thanh toán trực tuyến. Gia sư tự xác nhận đã nhận tiền.
- Gọi video. Lớp online chỉ lưu link học.
- Ứng dụng di động riêng.
- Nhiều trung tâm độc lập trên cùng một hệ thống.

**Đã có code nhưng đang tắt**: trợ lý AI, thảo luận (chat), đăng nhập Facebook.

## 2. Vai trò và quyền

| Vai trò | Mô tả | Cách tạo tài khoản |
|---|---|---|
| `ADMIN` | Quản lý tài khoản, toàn bộ lớp và báo cáo | ADMIN khác tạo |
| `TUTOR` | Vận hành lớp của mình | ADMIN tạo, hoặc đăng nhập Google lần đầu (Q1) |
| `STUDENT` | Học, nộp bài, xem điểm và học phí của mình | Tự đăng ký, hoặc ADMIN/TUTOR tạo |
| `PARENT` | Xem việc học và học phí của con | ADMIN tạo, hoặc tạo kèm khi thêm học sinh |

### 2.1 Ma trận quyền

`W` = xem và ghi, `R` = chỉ xem, `–` = không có quyền. Phạm vi dữ liệu ghi trong ngoặc.

| Chức năng | ADMIN | TUTOR | STUDENT | PARENT |
|---|---|---|---|---|
| Gia sư, phụ huynh | W | – | – | – |
| Học sinh | W | W (của mình, không xóa) | – | R (tên và mã của con) |
| Lớp | W (tất cả) | W (của mình) | R (đang học) | R (của con) |
| Buổi học | W qua API, không có trên UI | W (lớp mình) | R | R (của con) |
| Điểm danh | W qua API | W (lớp mình) | R (của mình) | R (của con) |
| Lịch lặp hằng tuần | W qua API | W (lớp mình) | R | R (của con) |
| Chương trình, chương, bài học | W qua API | W | R theo tài liệu lớp | R theo tài liệu lớp |
| Bài tập | R, chấm được qua API | Giao, chấm, yêu cầu làm lại | Nộp, nộp lại | R (của con) |
| Học phí | W qua API | W (lớp mình) | R (của mình) | R (của con) |
| Cài đặt dạy học, thanh toán | W qua API | W | – | – |
| Báo cáo học tập | R | – | – | – |
| Thông báo của mình | W | W | W | W |
| Tải tệp lên | Có | Có | Có | – |

### 2.2 Nguyên tắc phân quyền

- **AC-1.** Server quyết định quyền. Việc ẩn nút hoặc chặn route ở UI chỉ để dễ dùng.
- **AC-2.** Gateway kiểm vai trò. Service sở hữu dữ liệu kiểm quyền trên từng bản ghi.
- **AC-3.** Truy cập lớp, buổi hoặc bài tập không thuộc quyền trả `404`, để không lộ bản ghi có tồn tại.
- **AC-4.** API không trả dữ liệu thừa rồi để UI lọc. *Lỗi (V-01, V-02).*

## 3. Kiến trúc

```
Trình duyệt ── HTTPS ──► ui (Next.js 16)
     │
     └── HTTPS /api/* ──► gateway :8888 ── RabbitMQ (RPC) ─┬─► user_queue  ► user
                                                           ├─► tutor_queue ► tutor
                                                           └─► third_queue ► third
user, tutor, third ──► PostgreSQL 16 (dùng chung một database)
third ──► Redis 7, Cloudflare R2, máy chủ email
```

| Thành phần | Trách nhiệm | Công nghệ chính |
|---|---|---|
| `ui` | Giao diện, tiếng Việt và tiếng Anh | Next.js 16, React 19, TanStack Query 5, Zustand 5, Tailwind 4 |
| `gateway` | Cửa vào HTTP duy nhất: xác thực, vai trò, kiểm dữ liệu, giới hạn tần suất, OAuth | NestJS 11, Zod 4 |
| `user` | Tài khoản, đăng nhập, phiên, quan hệ gia sư – học sinh – phụ huynh | NestJS 11, Prisma 7 |
| `tutor` | Nghiệp vụ dạy học, học phí, dashboard, báo cáo, AI, chat | NestJS 11, Prisma 6 |
| `third` | Thông báo, email, tệp, Redis | NestJS 11, Drizzle |

**Quy tắc kiến trúc**

- **AR-1.** Client chỉ gọi gateway. Gateway không chứa nghiệp vụ và không truy vấn database khi chạy.
- **AR-2.** Tên RPC có dạng `<miền>.<hành động>`. Tiền tố quyết định queue nhận.
- **AR-3.** Message mang danh tính người dùng phải được ký bằng khóa riêng cho từng cặp service, còn hạn và chưa từng dùng.
- **AR-4.** Chỉ tự gửi lại RPC đọc. RPC ghi không tự gửi lại.
- **AR-5.** Consumer chỉ ack sau khi xử lý xong và có hàng đợi lỗi (DLQ). *Đạt ở `third`; lỗi ở `user`, `tutor` (V-15).*
- **AR-6.** Một nơi duy nhất sở hữu schema và migration của database. *Lỗi (V-05).*
- **AR-7.** Hợp đồng giữa UI, gateway và service được kiểm tự động trong CI. *Thiếu (V-06).*

### 3.1 Quy ước API

- Tiền tố `/api`. Xác thực bằng `Authorization: Bearer <access token>`.
- Phản hồi thành công có dạng:

```json
{ "statusCode": 200, "message": "Success", "data": {}, "timestamp": "...", "method": "GET", "path": "/api/classes" }
```

- Danh sách nhận `page` (từ 1) và `limit` (mặc định 10, tối đa 100).

| Mã | Ý nghĩa |
|---|---|
| 400 | Vi phạm quy tắc nghiệp vụ |
| 401 | Chưa đăng nhập, hoặc phiên hết hiệu lực |
| 403 | Sai vai trò, hoặc phải đổi mật khẩu trước |
| 404 | Không có bản ghi, hoặc không có quyền xem |
| 409 | Trạng thái hiện tại không cho phép thao tác |
| 422 | Dữ liệu gửi lên không hợp lệ |
| 429 | Vượt giới hạn tần suất |
| 503 | Không kiểm tra được phiên |

## 4. Mô hình dữ liệu

```
users ─┬─ tutor_id  ► users (gia sư quản lý học sinh)
       └─ parent_id ► users (phụ huynh)

curriculums ─► chapters ─► lessons
     │                        │
     ▼                        ▼
classes ─► class_sessions (gắn một lesson, có thể trống)
   │            ├─► attendances   (mỗi buổi + học sinh: 1 bản ghi)
   │            └─► exercises     (mỗi buổi + học sinh: 1 bản ghi)
   ├─► class_students             (mỗi lớp + học sinh: 1 bản ghi)
   ├─► schedules
   └─► tuitions
```

| Nhóm | Bảng | Service đọc/ghi chính |
|---|---|---|
| Tài khoản | `users`, `grades` | `user` |
| Dạy học | `classes`, `class_students`, `schedules`, `class_sessions`, `attendances`, `curriculums`, `chapters`, `lessons`, `exercises`, `student_scores` | `tutor` |
| Tài chính, cài đặt | `tuitions`, `tutor_settings`, `tutor_payment_settings` | `tutor` |
| Trao đổi | `conversations`, `conversation_participants`, `messages`, `ai_messages` | `tutor` |
| Hệ thống | `notifications`; `request_logs` (không còn được ghi) | `third` |
| Nội bộ | `course_*`, `api_routes`, `api_catalog`, `api_route_results` | `tutor` |

**Quy tắc dữ liệu**

- **DM-1.** Học sinh có tối đa một phụ huynh và một gia sư quản lý. Phụ huynh có thể có nhiều con.
- **DM-2.** Mọi lớp của một học sinh phải do cùng một gia sư dạy.
- **DM-3.** `users.email` duy nhất và được để trống, vì phụ huynh có thể chỉ có số điện thoại. *Lỗi (V-05).*
- **DM-4.** Học sinh không có email được gán địa chỉ `@no-email.local`. Hệ thống không gửi email tới địa chỉ này.
- **DM-5.** Dữ liệu tài chính và lịch sử học không mất khi xóa tài khoản. *Lỗi (V-04); Chờ chốt (Q3).*
- **DM-6.** Số tiền dùng kiểu thập phân (14,2), đơn vị VND.
- **DM-7.** Mốc ngày, tuần, tháng tính theo `Asia/Ho_Chi_Minh`. *Lỗi (V-14).*

## 5. Trạng thái và vòng đời

### 5.1 Buổi học

Trạng thái: `SCHEDULED`, `ONGOING`, `COMPLETED`, `CANCELLED`, `POSTPONED`.

- **ST-1.** Khi chuyển sang `COMPLETED`, nếu buổi có đề bài thì hệ thống tạo một bài `ASSIGNED` cho mỗi học sinh trong lớp chưa có bài.
- **ST-2.** Học sinh và phụ huynh chỉ thấy đề bài khi buổi đã `COMPLETED`. *Đạt ở API buổi học; lỗi ở API tài liệu lớp (V-12).*
- **ST-3.** Buổi `COMPLETED` không xóa được và không sửa được điểm danh.
- **ST-4.** Buổi `COMPLETED` không sửa được nội dung hay trạng thái. Muốn sửa phải dùng thao tác mở lại riêng. *Lỗi (V-13).*
- **ST-5.** Khi hủy, hoãn, đổi giờ hoặc đổi địa điểm, học sinh trong lớp nhận thông báo.

### 5.2 Bài tập

```
ASSIGNED ──nộp──► SUBMITTED ──chấm──► GRADED
                    ▲    │               │
                    │    └─ yêu cầu ─┐   │ yêu cầu làm lại
                  nộp lại            ▼   ▼ (chỉ khi chưa phát đáp án)
                    └──────────── RESUBMIT
```

- **ST-6.** Bài `ASSIGNED` chưa nộp thì không chấm và không yêu cầu làm lại được.
- **ST-7.** Bài `GRADED` không nộp lại được, trừ khi gia sư yêu cầu làm lại.
- **ST-8.** Đã phát đáp án thì không yêu cầu làm lại được.
- **ST-9.** Học sinh chỉ thấy đáp án khi bài đã `GRADED`.
- **ST-10.** Bài `RESUBMIT` không tính vào điểm trung bình. *Lỗi (V-20).*

### 5.3 Học phí và lớp

- **ST-11.** Học phí: `UNPAID` → `PAID`, hoặc `UNPAID` → `OVERDUE` → `PAID`.
- **ST-12.** Quá hạn được tính ở server từ `dueDate`, và mọi màn dùng chung kết quả đó. *Lỗi (V-11).*
- **ST-13.** Hóa đơn `PAID` luôn có ngày đóng. *Lỗi khi tạo thẳng `PAID` (V-10).*
- **ST-14.** Lớp: `UPCOMING`, `OPEN`, `CLOSED`. Gia sư tự đổi trạng thái.

## 6. Yêu cầu chức năng

Chi tiết từng feature (API, trường dữ liệu, quy tắc, mã lỗi, tiêu chí nghiệm thu) nằm ở [danh sách spec](spec-index.md).

### 6.1 Xác thực và phiên

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| AUTH-1 | Đăng ký công khai chỉ tạo `STUDENT` và gửi email xác minh, hiệu lực 24 giờ | Đạt |
| AUTH-2 | Đăng nhập bằng email, hoặc mã 6 ký tự cho học sinh và phụ huynh | Đạt |
| AUTH-3 | Đăng nhập Google; tài khoản mới có vai trò theo Q1 | Chờ chốt |
| AUTH-4 | Không hiện nút Facebook khi route đang tắt | Lỗi (V-09) |
| AUTH-5 | Quên mật khẩu bằng mã 6 số, hiệu lực 5 phút, tối đa 5 lần sai mỗi mã và 10 lần mỗi giờ | Đạt |
| AUTH-6 | Gửi lại email xác minh, tối đa 10 lần mỗi giờ cho một email | Đạt, chưa commit |
| AUTH-7 | Khóa đăng nhập 15 phút sau 5 lần sai từ cùng một IP, hoặc 20 lần từ mọi IP | Đạt |
| AUTH-8 | Access token 3 giờ, refresh token 7 ngày trong cookie httpOnly; cả hai cấu hình được | Đạt |
| AUTH-9 | Đăng xuất, khóa tài khoản hoặc đặt lại mật khẩu thì phiên cũ mất hiệu lực, trễ tối đa 5 giây do cache | Đạt |
| AUTH-10 | Không kiểm tra được phiên thì từ chối với mã 503 | Đạt |
| AUTH-11 | Tài khoản dùng mật khẩu tạm phải đổi mật khẩu trước khi dùng chức năng khác | Lỗi một phần (V-17) |
| AUTH-12 | Đăng ký, đăng nhập và quên mật khẩu không cho biết email có tồn tại hay không | Đạt |

**Quy tắc mật khẩu:** 8–100 ký tự, tối đa 72 byte, có chữ thường, chữ hoa, chữ số và ký tự đặc biệt. Mật khẩu do ADMIN hoặc TUTOR đặt dài 8–20 ký tự.

### 6.2 Tài khoản

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| ACC-1 | ADMIN xem, thêm, sửa, khóa và đặt mật khẩu cho gia sư | Đạt |
| ACC-2 | Không xóa được gia sư còn học sinh, lớp hoặc chương trình | Lỗi (V-04) |
| ACC-3 | ADMIN xem, thêm, sửa, xóa phụ huynh | Lỗi: thêm, sửa và xóa đều hỏng (V-07) |
| ACC-4 | ADMIN thêm học sinh thì phải chọn gia sư; TUTOR thêm thì học sinh thuộc TUTOR đó | Đạt |
| ACC-5 | Khi thêm học sinh có thể chọn phụ huynh có sẵn hoặc tạo mới | Đạt |
| ACC-6 | TUTOR không sửa được phụ huynh đã liên kết; chỉ ADMIN sửa được | Đạt |
| ACC-7 | Lọc học sinh theo lớp, giới tính và trạng thái | Lỗi: lọc theo lớp (V-08) |
| ACC-8 | Chỉ ADMIN xóa được học sinh; không xóa phụ huynh kèm theo | Đạt; xem Q3 |
| ACC-9 | Không gửi mật khẩu dạng chữ thường qua email | Lỗi (V-17) |
| ACC-10 | Người dùng tự sửa hồ sơ; STUDENT không tự đổi họ tên và email | Đạt ở UI |

### 6.3 Lớp và ghi danh

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| CLS-1 | TUTOR tạo lớp cho mình; ADMIN tạo lớp cho gia sư bất kỳ | Đạt |
| CLS-2 | Mã lớp duy nhất toàn hệ thống; tên lớp duy nhất theo Q4 | Chờ chốt |
| CLS-3 | Sĩ số tối đa 1–10, mặc định 10; vượt sĩ số thì từ chối | Đạt |
| CLS-4 | Chỉ thêm được người dùng có vai trò `STUDENT`; TUTOR chỉ thêm học sinh của mình | Đạt |
| CLS-5 | Không xóa lớp còn học sinh hoặc có lịch sử học phí | Đạt |
| CLS-6 | ADMIN đổi gia sư thì buổi chưa kết thúc và bài chưa chấm chuyển sang gia sư mới | Lỗi (V-03) |
| CLS-7 | Không trả email và số điện thoại của bạn cùng lớp cho STUDENT, PARENT | Lỗi ở danh sách lớp (V-01) |
| CLS-8 | Danh sách lớp có thứ tự cố định giữa các trang | Lỗi (V-19) |
| CLS-9 | Xem tài liệu lớp gồm lý thuyết và đề bài đã được phép xem | Lỗi một phần (V-12) |

### 6.4 Lịch, buổi học và điểm danh

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| SES-1 | Tạo một buổi, hoặc tối đa 50 buổi mỗi lần | Đạt |
| SES-2 | Giờ kết thúc sau giờ bắt đầu; số thứ tự buổi không trùng trong lớp | Đạt; hai request đồng thời vẫn có thể trùng (V-21) |
| SES-3 | Mỗi buổi tối đa 50 tệp lý thuyết và 50 tệp bài tập | Đạt |
| SES-4 | PARENT xem được lịch và danh sách buổi của con | Lỗi (V-02) |
| SES-5 | Lịch lặp hằng tuần, tối đa 7 lịch mỗi lần tạo | Đạt |
| SES-6 | Cảnh báo khi trùng giờ của cùng gia sư hoặc cùng lớp | Thiếu |
| ATT-1 | Gia sư của lớp điểm danh từng học sinh, kèm ghi chú tối đa 500 ký tự | Đạt |
| ATT-2 | STUDENT chỉ xem điểm danh của mình; PARENT chỉ xem của con | Lỗi (V-01) |
| ATT-3 | Không điểm danh cho buổi đã hủy | Lỗi (V-21) |

### 6.5 Chương trình học

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| CUR-1 | TUTOR quản lý chương trình, chương và bài học | Đạt |
| CUR-2 | Mã chương trình có dạng `MAT-463` hoặc 6 ký tự; năm học có dạng `2026-2027` | Đạt |
| CUR-3 | Mỗi bài học tối đa 50 tệp lý thuyết và 50 tệp bài tập | Đạt |
| CUR-4 | Xóa chương trình đang có lớp dùng thì phải cảnh báo | Thiếu |

### 6.6 Bài tập và điểm

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| EXE-1 | Bài được giao tự động khi buổi kết thúc (ST-1) | Đạt |
| EXE-2 | Gia sư giao bài thủ công thì bài có trạng thái `ASSIGNED` | Lỗi: lưu thành `SUBMITTED` (V-16) |
| EXE-3 | Học sinh nộp 1–20 tệp | Lỗi: lần nộp đầu nhận cả danh sách rỗng (V-16) |
| EXE-4 | Gia sư chấm 0–10, nhận xét tối đa 2000 ký tự, đính kèm tối đa 5 tệp đáp án | Đạt |
| EXE-5 | Nộp trễ hạn được xử lý theo Q5 | Chờ chốt |
| GRD-1 | Gia sư xem bảng điểm theo lớp | Lỗi: màn hình trống (V-08) |
| GRD-2 | Học sinh xem điểm của mình; phụ huynh xem điểm của con | Đạt; cổng phụ huynh chỉ lấy 100 bài |

### 6.7 Học phí

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| FEE-1 | Gia sư tạo khoản thu cho học sinh đang học trong lớp | Đạt |
| FEE-2 | Số tiền lớn hơn 0; cảnh báo khi trùng học sinh, lớp và kỳ thu | Lỗi: nhận số tiền 0, không kiểm trùng (V-10) |
| FEE-3 | Gia sư lưu tài khoản nhận tiền | Lỗi: luôn trả 403 (V-08) |
| FEE-4 | STUDENT và PARENT xem tài khoản và mã QR theo từng hóa đơn của mình | Thiếu |
| FEE-5 | Tổng hợp đã thu, chưa thu và quá hạn, khớp nhau giữa các màn | Lỗi (V-11) |

### 6.8 Tổng quan, báo cáo, thông báo

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| DSH-1 | Số liệu tổng quan tính đúng phạm vi của từng vai trò | Đạt |
| RPT-1 | Tỷ lệ nộp bài = bài `SUBMITTED` và `GRADED` / tổng số bài | Lỗi (V-18) |
| RPT-2 | Tỷ lệ chuyên cần = lượt có mặt / tổng lượt điểm danh | Lỗi (V-18) |
| RPT-3 | Tiến độ trung bình tính cả lớp 0%, bỏ lớp chưa gắn chương trình | Lỗi (V-18) |
| NTF-1 | Thông báo khi vào lớp, có buổi mới, buổi thay đổi, có bài tập, bài được nộp, bài được chấm | Đạt |
| NTF-2 | Phụ huynh nhận thông báo theo Q6 | Chờ chốt |
| NTF-3 | Thông báo khi có học phí mới hoặc quá hạn | Thiếu |
| NTF-4 | Người dùng chỉ đọc, đánh dấu và xóa thông báo của mình | Đạt |

### 6.9 Tệp

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| FIL-1 | Tối đa 10 MB mỗi tệp, 5 tệp mỗi lần, 30 tệp mỗi phút cho một người dùng | Đạt |
| FIL-2 | Chỉ nhận ảnh, pdf, doc(x), xls(x), ppt(x), txt, zip, mp4, mp3 | Đạt |
| FIL-3 | Mọi lượt tải tệp đều kiểm quyền; link tải có hiệu lực 5 phút | Cần xác nhận cấu hình R2 (V-23) |

### 6.10 Chức năng đang tắt

| ID | Yêu cầu trước khi bật | Trạng thái |
|---|---|---|
| AI-1 | Trợ lý AI có hạn mức chi phí, lưu lịch sử trong database, và gửi ngữ cảnh cho model | Thiếu |
| AI-2 | Khi tắt, ẩn menu, trang và widget AI | Lỗi (V-09) |
| CHAT-1 | Chat đi qua gateway, dùng một hàm quyền chung, không tạo trùng hội thoại | Thiếu |

## 7. Yêu cầu phi chức năng

| ID | Yêu cầu | Trạng thái |
|---|---|---|
| NFR-1 | Người dùng đã đăng nhập: 10 request/giây, 300/phút. Khách: 3/giây, 100/phút theo IP | Đạt |
| NFR-2 | Refresh token không nằm trong URL hoặc trong bộ nhớ JavaScript đọc được | Đạt |
| NFR-3 | Service từ chối khởi động ở production khi thiếu cấu hình RabbitMQ | Lỗi ở `tutor` (V-15) |
| NFR-4 | Mỗi request có mã theo dõi xuyên suốt các service | Đạt |
| NFR-5 | Giao diện có tiếng Việt và tiếng Anh, không viết cứng chữ trong component | Lỗi một phần |
| NFR-6 | Lint, typecheck, test và build chạy trong CI cho cả 5 repo | Đạt: cả 5 repo có GitLab CI; `gateway` có thêm GitHub Actions |
| NFR-7 | Mục tiêu thời gian phản hồi, tải và sao lưu | Chờ chốt (Q7) |

## 8. Triển khai

- Toàn hệ thống chạy bằng `gateway/docker-compose.system.yml`. Cổng: gateway 8888, `user` 4001, `tutor` 4002, `third` 4003.
- GitLab CI có bước deploy lên Railway cho từng repo.
- PostgreSQL và Redis chỉ mở trên `127.0.0.1`. Redis bắt buộc có mật khẩu.
- Mỗi service dùng tài khoản RabbitMQ riêng.
- **DEP-1.** Swagger mặc định tắt ở production. *Lỗi: file compose đang đặt mặc định là bật (V-22).*
- **DEP-2.** Phải đặt `TRUST_PROXY_HOPS` đúng số proxy, nếu không giới hạn theo IP sẽ sai.
- **DEP-3.** Khóa `RPC_KEY_*` dài ít nhất 32 ký tự và phải khớp giữa hai service của mỗi cặp.

## 9. Khoảng cách giữa code và spec

Mã trong cột "Review" dẫn tới [tài liệu theo feature](feature-index.md). Cột "Bằng chứng" ghi kết quả kiểm lại ngày 2026-12-23:

- **Code**: đã đọc lại code và lỗi còn đó. Chưa tái hiện trên app đang chạy.
- **Review cũ**: lấy từ đợt review trước, chưa kiểm lại hết.
- **Cần xác nhận**: phụ thuộc cấu hình hoặc dữ liệu thật.

### P0: lộ dữ liệu hoặc mất dữ liệu

| Mã | Vấn đề | Review | Bằng chứng |
|---|---|---|---|
| V-01 | `GET /classes` trả email và số điện thoại của cả lớp cho STUDENT, PARENT. API điểm danh trả ghi chú vắng mặt của cả lớp | 07-1, 10-1 | Code |
| V-23 | Nếu bucket R2 công khai, ai có URL cũng tải được bài nộp và đáp án | 21-3 | Cần xác nhận |
| V-04 | Xóa gia sư kéo theo xóa lớp và chương trình; xóa học sinh kéo theo học phí, bài làm và điểm danh | 03-1, 06-2 | Code |
| V-05 | Schema `users.email` lệch nhau. `user` cho phép trống; `gateway`, `tutor`, `third` khai báo bắt buộc. Ba repo có migration riêng trên cùng database, và tài liệu ghi khác nhau về repo sở hữu. Chạy `db:push` từ `gateway` có thể đặt lại ràng buộc bắt buộc. Đọc lớp có phụ huynh không email có thể lỗi | 00-3, 07-3 | Code; lỗi lúc chạy cần xác nhận |

### P1: chức năng chính bị hỏng

| Mã | Vấn đề | Review | Bằng chứng |
|---|---|---|---|
| V-02 | PARENT luôn nhận danh sách buổi rỗng, nên lịch trống | 09-1, 13-1 | Code |
| V-03 | Đổi gia sư của lớp không cập nhật buổi và bài tập; gia sư mới không chấm được bài cũ | 07-2 | Code |
| V-07 | Thêm phụ huynh từ UI bị 422 vì gateway không nhận `gender`; sửa và xóa bị 404 vì gateway thiếu route | 04-1, 04-2 | Code |
| V-08 | Ba chỗ gateway và service lệch nhau: lưu cài đặt bị 403 vì thiếu `role`; lọc theo lớp bị bỏ qua; bảng điểm gia sư trống vì thiếu route và UI đọc sai trường | 16-1, 06-1, 12-1, 12-2 | Code |
| V-09 | UI hiện chức năng đã tắt: nút Facebook, menu và widget AI | 01-1, 18-1 | Code |
| V-16 | Gia sư giao bài thủ công bị lưu là đã nộp; học sinh nộp lần đầu được với danh sách tệp rỗng | 11-1, 11-2 | Code |
| V-18 | Ba chỉ số báo cáo tính sai công thức | 20-1, 20-2, 20-3 | Code |

### P2: sai lệch và rủi ro vận hành

| Mã | Vấn đề | Review | Bằng chứng |
|---|---|---|---|
| V-06 | Không có kiểm tra hợp đồng tự động; nguyên nhân chung của V-07 và V-08 | 00-1, 00-2 | Code |
| V-10 | Hóa đơn tạo thẳng `PAID` không có ngày đóng nên không vào doanh thu; nhận số tiền 0 và hóa đơn trùng | 15-1, 02-2, 15-5 | Code |
| V-11 | Số hóa đơn quá hạn khác nhau giữa các màn: `/fees` tính theo hạn đóng, còn server chỉ đếm khoản đã lưu là `OVERDUE` | 15-2 | Code |
| V-12 | API tài liệu lớp trả đề bài của buổi chưa kết thúc. Việc lộ tài liệu bài học đã được giới hạn, nhưng tệp gắn trực tiếp vào buổi vẫn lộ | 08-1 | Code |
| V-13 | Buổi đã kết thúc vẫn sửa và đổi ngược trạng thái được qua API, sau đó xóa được | 09-2 | Code |
| V-14 | Dashboard và báo cáo tính mốc thời gian theo giờ máy chủ | 02-1 | Code |
| V-15 | `user` và `tutor` tự ack nên mất message khi dừng giữa chừng; `tutor` dùng `guest:guest` khi thiếu cấu hình | 00-5, 00-6 | Code |
| V-17 | Email tạo tài khoản chứa mật khẩu; PARENT và ADMIN tạo qua `POST /users` không bị buộc đổi mật khẩu | 05-2, 22-1 | Code |
| V-19 | Danh sách lớp phân trang nhưng không sắp xếp | 07-4 | Code |
| V-20 | Yêu cầu làm lại vẫn giữ điểm cũ | 11-3 | Code |
| V-21 | Thiếu ràng buộc duy nhất cho số buổi trong database; điểm danh được cho buổi đã hủy | 09-3, 10-2 | Code |
| V-22 | Swagger bật mặc định trong file compose production | Mới | Code |
| V-24 | `GET /sessions` và `GET /schedules` không có nhánh cho ADMIN nên chỉ trả lớp ADMIN đứng tên; `GET /schedules` luôn rỗng với PARENT | 13-2, mới | Code |

**Khác với review cũ:** 09-3 ghi server không chặn trùng số buổi. Code hiện đã chặn khi tạo và sửa, nên chỉ còn trường hợp hai request đồng thời.

**Kiểm tra tự động ngày 2026-12-23** (gồm cả thay đổi chưa commit): typecheck đạt ở cả 5 repo.

| Repo | Test đạt | Bỏ qua |
|---|---|---|
| gateway | 479 | 5 |
| user | 931 | 2 |
| tutor | 850 | 0 |
| third | 739 | 0 |
| ui | 407 | 1 todo |

Test đạt hết trong khi các lỗi trên vẫn còn, nghĩa là chưa test nào phủ chúng. Chưa chạy lint, e2e hoặc app thật.

## 10. Quyết định cần chốt

| # | Câu hỏi | Hiện tại | Đề xuất |
|---|---|---|---|
| Q1 | Người đăng nhập Google lần đầu có vai trò gì? | `TUTOR`, dùng được ngay | `STUDENT`, giống đăng ký thường |
| Q2 | Repo nào sở hữu schema và migration? | `gateway`, `user` và `tutor` đều có migration | Một repo duy nhất; các repo khác sinh schema từ đó |
| Q3 | Xóa tài khoản có dữ liệu học hoặc học phí thì sao? | Xóa luôn dữ liệu liên quan | Chặn xóa, chỉ cho khóa tài khoản |
| Q4 | Tên lớp duy nhất ở phạm vi nào? | Toàn hệ thống | Theo từng gia sư |
| Q5 | Có cho nộp bài sau hạn không? | Server không kiểm hạn nộp | Cho nộp và đánh dấu nộp trễ |
| Q6 | Phụ huynh nhận những thông báo nào? | Con có tài khoản, con vào lớp | Thêm: buổi hủy hoặc đổi, bài phải làm lại, học phí |
| Q7 | Mục tiêu về tải, thời gian phản hồi và sao lưu? | Chưa có | Chốt trước khi mở cho người dùng thật |
| Q8 | AI và chat có thuộc bản phát hành đầu không? | Đang tắt | Không; ẩn hẳn khỏi UI |
| Q9 | Ai được đọc chương trình học? | Mọi người đã đăng nhập đọc được mọi chương trình; STUDENT và PARENT chỉ bị ẩn tệp bài tập | STUDENT và PARENT chỉ đọc chương trình của lớp mình |

## 11. Thứ tự thực hiện đề xuất

1. **An toàn dữ liệu:** V-01, V-04, V-05, và kiểm cấu hình R2 (V-23). Cần chốt Q2, Q3 trước.
2. **Sửa luồng chính:** V-07, V-08, V-02, V-09, V-03, V-16.
3. **Chặn tái diễn:** thêm kiểm tra hợp đồng (V-06) vào CI của cả 5 repo.
4. **Số liệu đúng:** V-18, V-10, V-11, V-14, V-20.
5. **Vận hành:** V-15, V-17, V-22 và các mục P2 còn lại.

**Điều kiện phát hành bản đầu**

- Không còn mục P0 và P1.
- Mỗi lỗi đã sửa có test tái hiện lỗi đó.
- Bốn vai trò đi hết luồng sau trên môi trường thật: tạo tài khoản → tạo lớp → ghi danh → tạo buổi → điểm danh → kết thúc buổi → nộp bài → chấm → xem điểm → tạo và xác nhận học phí.
