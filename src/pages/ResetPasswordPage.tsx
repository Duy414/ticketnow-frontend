import { Link, useNavigate } from 'react-router'
import { checkConfirmPassword, resetPassword } from '../api/account'
import { clearResetToken, useResetToken } from '../auth/resetToken'
import { logout } from '../auth/session'
import { FormCard, FormError, SubmitButton, TextField } from '../components/form'
import { useSubmit } from '../components/useSubmit'
import type { LoginState } from './LoginPage'

export function ResetPasswordPage() {
  const token = useResetToken()
  const navigate = useNavigate()
  const { error, pending, handleSubmit } = useSubmit(async (data) => {
    if (!token) return
    const password = String(data.get('password'))
    checkConfirmPassword(password, data)
    await resetPassword({ token, password })

    try {
      // Trình duyệt này có thể đang đăng nhập sẵn, phải thoát ra để đăng nhập bằng mật khẩu mới.
      await logout()
    } catch {
      // Mật khẩu đã đổi xong, không báo lỗi vì bước phụ này.
    }
    const state: LoginState = { notice: 'Đặt lại mật khẩu thành công. Mời bạn đăng nhập.' }
    navigate('/dang-nhap', { replace: true, state })
    clearResetToken()
  })

  return (
    <FormCard title="Đặt lại mật khẩu">
      {token ? (
        <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
          <FormError message={error?.message} />
          <TextField
            name="password"
            label="Mật khẩu mới (ít nhất 8 ký tự)"
            type="password"
            autoComplete="new-password"
            error={error?.fieldErrors.password}
          />
          <TextField
            name="confirmPassword"
            label="Nhập lại mật khẩu mới"
            type="password"
            autoComplete="new-password"
            error={error?.fieldErrors.confirmPassword}
          />
          <SubmitButton pending={pending}>Đặt lại mật khẩu</SubmitButton>
        </form>
      ) : (
        <p>Không có mã đặt lại mật khẩu. Vui lòng mở lại link trong email. Tải lại trang này cũng phải mở lại link.</p>
      )}
      <p className="mt-4 text-center">
        <Link to="/quen-mat-khau" className="font-medium text-indigo-700 underline">
          Gửi link mới
        </Link>
      </p>
    </FormCard>
  )
}
