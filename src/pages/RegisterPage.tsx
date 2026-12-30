import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { checkConfirmPassword } from '../api/account'
import { register, useSession } from '../auth/session'
import { FormCard, FormError, SubmitButton, TextField } from '../components/form'
import { useSubmit } from '../components/useSubmit'
import type { LoginState } from './LoginPage'

export function RegisterPage() {
  const session = useSession()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const { error, pending, handleSubmit } = useSubmit(async (data) => {
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    checkConfirmPassword(password, data)
    await register({
      email,
      password,
      fullName: String(data.get('fullName')),
      phone: String(data.get('phone')).trim() || undefined,
    })
    const state: LoginState = { from, email, notice: 'Đăng ký thành công. Mời bạn đăng nhập.' }
    navigate('/dang-nhap', { replace: true, state })
  })

  if (session.status === 'user') return <Navigate to="/" replace />

  return (
    <FormCard title="Đăng ký">
      {/* noValidate: để hiện lỗi tiếng Việt của backend thay cho lỗi của trình duyệt. */}
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormError message={error?.message} />
        <TextField name="fullName" label="Họ tên" autoComplete="name" error={error?.fieldErrors.fullName} />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          error={error?.fieldErrors.email}
        />
        <TextField
          name="phone"
          label="Số điện thoại (không bắt buộc)"
          type="tel"
          autoComplete="tel"
          error={error?.fieldErrors.phone}
        />
        <TextField
          name="password"
          label="Mật khẩu (ít nhất 8 ký tự)"
          type="password"
          autoComplete="new-password"
          error={error?.fieldErrors.password}
        />
        <TextField
          name="confirmPassword"
          label="Nhập lại mật khẩu"
          type="password"
          autoComplete="new-password"
          error={error?.fieldErrors.confirmPassword}
        />
        <SubmitButton pending={pending}>Đăng ký</SubmitButton>
      </form>
      <p className="mt-4 text-center">
        Đã có tài khoản?{' '}
        <Link to="/dang-nhap" state={{ from }} className="font-medium text-indigo-700 underline">
          Đăng nhập
        </Link>
      </p>
    </FormCard>
  )
}
