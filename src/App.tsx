import { BrowserRouter, Route, Routes } from 'react-router'
import { RequireRole } from './auth/RequireRole'
import { Layout } from './components/Layout'
import { AdminPage } from './pages/AdminPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SystemPage } from './pages/SystemPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="dang-ky" element={<RegisterPage />} />
          <Route path="dang-nhap" element={<LoginPage />} />
          <Route path="quen-mat-khau" element={<ForgotPasswordPage />} />
          <Route path="dat-lai-mat-khau" element={<ResetPasswordPage />} />
          <Route path="he-thong" element={<SystemPage />} />
          <Route element={<RequireRole />}>
            <Route path="ho-so" element={<ProfilePage />} />
          </Route>
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="quan-tri" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
