import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { toApiError, type ApiError } from '../api/http'
import { login, useSession } from '../auth/session'
import { FormCard, FormError, SubmitButton, TextField } from '../components/form'

/** from: trang cần quay lại sau khi đăng nhập. registeredEmail: email vừa đăng ký xong. */
type LoginState = { from?: string; registeredEmail?: string } | null

export function LoginPage() {
  const session = useSession()
  const state = useLocation().state as LoginState
  const [error, setError] = useState<ApiError | null>(null)
  const [pending, setPending] = useState(false)

  if (session.status === 'user') return <Navigate to={state?.from ?? '/'} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    try {
      // Thành công thì session đổi và trang tự chuyển ở trên.
      await login(String(data.get('email')), String(data.get('password')))
    } catch (e) {
      setError(toApiError(e))
      setPending(false)
    }
  }

  return (
    <FormCard title="Đăng nhập">
      {/* noValidate: để hiện lỗi tiếng Việt của backend thay cho lỗi của trình duyệt. */}
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        {state?.registeredEmail && !error && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
            Đăng ký thành công. Mời bạn đăng nhập.
          </p>
        )}
        <FormError message={error?.message} />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          defaultValue={state?.registeredEmail}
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
        Chưa có tài khoản?{' '}
        <Link to="/dang-ky" state={{ from: state?.from }} className="font-medium text-indigo-700 underline">
          Đăng ký
        </Link>
      </p>
    </FormCard>
  )
}
