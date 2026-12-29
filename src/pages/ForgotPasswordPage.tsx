import { Link } from 'react-router'
import { forgotPassword } from '../api/account'
import { FormCard, FormError, FormNotice, SubmitButton, TextField } from '../components/form'
import { useSubmit } from '../components/useSubmit'

export function ForgotPasswordPage() {
  // Backend luôn trả cùng một câu, dù email có tài khoản hay không.
  const { error, notice, pending, handleSubmit } = useSubmit(
    async (data) => (await forgotPassword(String(data.get('email')).trim())).message,
  )

  return (
    <FormCard title="Quên mật khẩu">
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormNotice message={notice} />
        <FormError message={error?.message} />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          error={error?.fieldErrors.email}
        />
        <SubmitButton pending={pending}>Gửi link đặt lại mật khẩu</SubmitButton>
      </form>
      <p className="mt-4 text-center">
        <Link to="/dang-nhap" className="font-medium text-indigo-700 underline">
          Về trang đăng nhập
        </Link>
      </p>
    </FormCard>
  )
}
