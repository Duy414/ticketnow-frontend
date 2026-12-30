import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { watchResetToken } from './auth/resetToken'
import { restoreSession } from './auth/session'

// Phải chạy trước khi vẽ giao diện, để token rời thanh địa chỉ ngay.
watchResetToken()
void restoreSession()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
