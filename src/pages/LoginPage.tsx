import { Link, Navigate, useLocation } from 'react-router'
import { login, useSession } from '../auth/session'
import { FormCard, FormError, FormNotice, SubmitButton, TextField } from '../components/form'
import { useSubmit } from '../components/useSubmit'

/** from: trang cần quay lại sau khi đăng nhập. notice, email: do trang đăng ký, đặt lại mật khẩu gửi sang. */
export type LoginState = { from?: string; notice?: string; email?: string } | null

export function LoginPage() {
  const session = useSession()
  const state = useLocation().state as LoginState
  // Thành công thì session đổi và trang tự chuyển ở dưới.
  const { error, pending, handleSubmit } = useSubmit((data) =>
    login(String(data.get('email')), String(data.get('password'))),
  )

  if (session.status === 'user') return <Navigate to={state?.from ?? '/'} replace />

  return (
    <FormCard title="Đăng nhập">
      {/* noValidate: để hiện lỗi tiếng Việt của backend thay cho lỗi của trình duyệt. */}
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormNotice message={error ? undefined : state?.notice} />
        <FormError message={error?.message} />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          defaultValue={state?.email}
          error={error?.fieldErrors.email}
        />
        <TextField
          name="password"
          label="Mật khẩu"
          type="password"
          autoComplete="current-password"
          error={error?.fieldErrors.password}
        />
        <SubmitButton pending={pending}>Đăng nhập</SubmitButton>
      </form>
      <p className="mt-4 text-center">
        <Link to="/quen-mat-khau" className="font-medium text-indigo-700 underline">
          Quên mật khẩu?
        </Link>
      </p>
      <p className="mt-2 text-center">
        Chưa có tài khoản?{' '}
        <Link to="/dang-ky" state={{ from: state?.from }} className="font-medium text-indigo-700 underline">
          Đăng ký
        </Link>
      </p>
    </FormCard>
  )
}
