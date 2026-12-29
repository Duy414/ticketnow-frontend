import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { toApiError, type ApiError } from '../api/http'
import { register, useSession } from '../auth/session'
import { FormCard, FormError, SubmitButton, TextField } from '../components/form'

export function RegisterPage() {
  const session = useSession()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [error, setError] = useState<ApiError | null>(null)
  const [pending, setPending] = useState(false)

  if (session.status === 'user') return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    setPending(true)
    setError(null)
    try {
      await register({
        email,
        password: String(data.get('password')),
        fullName: String(data.get('fullName')),
        phone: String(data.get('phone')).trim() || undefined,
      })
      navigate('/dang-nhap', { replace: true, state: { from, registeredEmail: email } })
    } catch (e) {
      setError(toApiError(e))
      setPending(false)
    }
  }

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
