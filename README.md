# ticketnow-frontend

Giao diện web của ticketnow, hệ thống đặt vé sự kiện trực tuyến có chọn ghế.
Phần backend nằm ở repo riêng `ticketnow-backend`.

Hiện tại đây là khung dự án: có một trang cho biết frontend đã gọi được ba service của backend hay chưa. Chưa có chức năng nghiệp vụ.

## Công nghệ

React 19, TypeScript, Vite 8, Tailwind CSS 4.

## Cần cài trước

Node.js bản LTS, từ 22.12 trở lên. Trên Windows cài bằng `winget install OpenJS.NodeJS.LTS`, mở lại PowerShell rồi kiểm tra bằng `node -v`.

## Cách chạy (Windows, PowerShell)

1. Chạy ba service trước, theo README của `ticketnow-backend`.

2. Mở một cửa sổ PowerShell khác trong thư mục này:

   ```powershell
   npm install
   npm run dev
   ```

3. Mở <http://localhost:5173>. Cả ba dòng đều ghi "Hoạt động" là đã chạy đúng.

Trang web vẫn mở được khi chưa chạy backend, khi đó cả ba dòng ghi "Không kết nối được".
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
  App.tsx          trang trạng thái các service
  api/health.ts    gọi API kiểm tra của từng service
  index.css        nạp Tailwind CSS
vite.config.ts     cổng 5173 và chuyển API sang đúng service
```

## Lỗi thường gặp

- **PowerShell báo `npm.ps1 cannot be loaded`:** dùng `npm.cmd install` và `npm.cmd run dev`, hoặc chạy bằng Command Prompt.
- **Cổng 5173 đã bị dùng:** tắt cửa sổ frontend đang chạy trước đó.
