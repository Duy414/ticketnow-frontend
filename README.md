# ticketnow-frontend

Giao diện web của ticketnow, hệ thống đặt vé sự kiện trực tuyến có chọn ghế.
Phần backend nằm ở repo riêng `ticketnow-backend`.

Hiện có đăng ký, đăng nhập, quên mật khẩu, hồ sơ cá nhân và quản lý người dùng.

| Đường dẫn | Trang | Ai xem được |
|---|---|---|
| `/` | Trang chủ (tạm) | Mọi người |
| `/dang-ky` | Đăng ký | Mọi người |
| `/dang-nhap` | Đăng nhập | Mọi người |
| `/quen-mat-khau` | Xin link đặt lại mật khẩu | Mọi người |
| `/dat-lai-mat-khau` | Đặt mật khẩu mới, mở từ link trong email | Mọi người |
| `/ho-so` | Xem, sửa hồ sơ và đổi mật khẩu | Đã đăng nhập |
| `/he-thong` | Kiểm tra frontend đã gọi được ba service của backend chưa | Mọi người |
| `/quan-tri` | Quản lý người dùng | `ADMIN` |

## Công nghệ

React 19, React Router 8, TypeScript, Vite 8, Tailwind CSS 4.

## Cần cài trước

Node.js bản LTS, từ 22.12 trở lên. Trên Windows cài bằng `winget install OpenJS.NodeJS.LTS`, mở lại PowerShell rồi kiểm tra bằng `node -v`.

## Cách chạy (Windows, PowerShell)

1. Chạy ba service trước, theo README của `ticketnow-backend`.

2. Mở một cửa sổ PowerShell khác trong thư mục này:

   ```powershell
   npm install
   npm run dev
   ```

3. Mở <http://localhost:5173/he-thong>. Cả ba dòng đều ghi "Hoạt động" là đã chạy đúng.

Trang web vẫn mở được khi chưa chạy backend, khi đó cả ba dòng ở `/he-thong` ghi "Không kết nối được".
Dừng bằng `Ctrl + C`.

Nếu các service không chạy ở cổng 8081, 8082, 8083, sao chép `.env.example` thành `.env`, sửa địa chỉ rồi chạy lại.

## Lệnh khác

| Lệnh | Việc |
|---|---|
| `npm run build` | Kiểm tra kiểu TypeScript và đóng gói vào thư mục `dist` |
| `npm run lint` | Kiểm tra lỗi thường gặp trong code |

## Cấu trúc

```
src/
  main.tsx         điểm khởi động
  App.tsx          khai báo đường dẫn các trang
  pages/           mỗi file là một trang
  components/      khung trang, menu, ô nhập liệu
  auth/            phiên đăng nhập, vai trò, chặn trang theo vai trò
  api/client.ts    apiFetch: gọi API cần đăng nhập, tự làm mới token khi gặp 401
  api/http.ts      gửi request và đọc lỗi của backend
  api/account.ts   hồ sơ, đổi và đặt lại mật khẩu
  api/adminUsers.ts  quản lý người dùng
  api/health.ts    gọi API kiểm tra của từng service
  index.css        nạp Tailwind CSS
vite.config.ts     cổng 5173 và chuyển API sang đúng service
```

## Đăng nhập

- Access token chỉ nằm trong bộ nhớ. Refresh token nằm trong cookie HttpOnly do backend quản lý. Mở lại trang thì frontend gọi `/api/account/refresh` để giữ đăng nhập.
- Khách chưa đăng nhập mở trang thì tab Network có một dòng `refresh` trả 401. Đó là bình thường.
- Chặn trang theo vai trò: đặt trang trong `<Route element={<RequireRole roles={['ADMIN']} />}>` ở `App.tsx`. Bỏ `roles` thì chỉ cần đăng nhập. Đây chỉ là phần hiển thị, backend vẫn phải kiểm tra quyền.
- Token đặt lại mật khẩu được xóa khỏi thanh địa chỉ ngay khi mở link và chỉ nằm trong bộ nhớ, nên tải lại trang thì phải mở lại link trong email.

## Lỗi thường gặp

- **PowerShell báo `npm.ps1 cannot be loaded`:** dùng `npm.cmd install` và `npm.cmd run dev`, hoặc chạy bằng Command Prompt.
- **Cổng 5173 đã bị dùng:** tắt cửa sổ frontend đang chạy trước đó.
