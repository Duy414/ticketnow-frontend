import { useEffect, useState } from 'react'
import { changePassword, checkConfirmPassword, getProfile, updateProfile } from '../api/account'
import { toApiError } from '../api/http'
import { ROLE_LABELS } from '../auth/roles'
import { setProfile, type Profile } from '../auth/session'
import { FormCard, FormError, FormNotice, SubmitButton, TextField } from '../components/form'
import { LoadError } from '../components/LoadError'
import { useSubmit } from '../components/useSubmit'

export function ProfilePage() {
  const [profile, setLoadedProfile] = useState<Profile | null>(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    getProfile().then(
      (loaded) => {
        if (ignore) return
        setLoadedProfile(loaded)
        setProfile(loaded)
      },
      (error: unknown) => {
        if (!ignore) setLoadError(toApiError(error).message)
      },
    )
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setLoadError('')
    setAttempt((n) => n + 1)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-center text-2xl font-bold">Hồ sơ của tôi</h1>
      {profile ? (
        <>
          <InfoForm profile={profile} />
          <PasswordForm />
        </>
      ) : loadError ? (
        <LoadError message={loadError} onRetry={retry} />
      ) : (
        <p role="status" className="text-center text-slate-600">
          Đang tải…
        </p>
      )}
    </div>
  )
}

function InfoForm({ profile }: { profile: Profile }) {
  const { error, notice, pending, handleSubmit } = useSubmit(async (data) => {
    setProfile(
      await updateProfile({
        fullName: String(data.get('fullName')).trim(),
        phone: String(data.get('phone')).trim() || undefined,
      }),
    )
    return 'Đã lưu hồ sơ.'
  })

  return (
    <FormCard title="Thông tin" heading="h2">
      <dl className="mb-4 space-y-3">
        <div>
          <dt className="font-medium">Email</dt>
          <dd className="break-words text-slate-600">{profile.email}</dd>
        </div>
        <div>
          <dt className="font-medium">Vai trò</dt>
          <dd className="text-slate-600">{ROLE_LABELS[profile.role]}</dd>
        </div>
      </dl>
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <TextField
          name="fullName"
          label="Họ tên"
          autoComplete="name"
          defaultValue={profile.fullName}
          error={error?.fieldErrors.fullName}
        />
        <TextField
          name="phone"
          label="Số điện thoại (không bắt buộc)"
          type="tel"
          autoComplete="tel"
          defaultValue={profile.phone ?? ''}
          error={error?.fieldErrors.phone}
        />
        <FormNotice message={notice} />
        <FormError message={error?.message} />
        <SubmitButton pending={pending}>Lưu hồ sơ</SubmitButton>
      </form>
    </FormCard>
  )
}

function PasswordForm() {
  const { error, notice, pending, handleSubmit } = useSubmit(async (data, form) => {
    const newPassword = String(data.get('newPassword'))
    checkConfirmPassword(newPassword, data)
    await changePassword({ currentPassword: String(data.get('currentPassword')), newPassword })
    form.reset()
    return 'Đã đổi mật khẩu. Các thiết bị khác phải đăng nhập lại.'
  })

  return (
    <FormCard title="Đổi mật khẩu" heading="h2">
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <TextField
          name="currentPassword"
          label="Mật khẩu hiện tại"
          type="password"
          autoComplete="current-password"
          error={error?.fieldErrors.currentPassword}
        />
        <TextField
          name="newPassword"
          label="Mật khẩu mới (ít nhất 8 ký tự)"
          type="password"
          autoComplete="new-password"
          error={error?.fieldErrors.newPassword}
        />
        <TextField
          name="confirmPassword"
          label="Nhập lại mật khẩu mới"
          type="password"
          autoComplete="new-password"
          error={error?.fieldErrors.confirmPassword}
        />
        <FormNotice message={notice} />
        <FormError message={error?.message} />
        <SubmitButton pending={pending}>Đổi mật khẩu</SubmitButton>
      </form>
    </FormCard>
  )
}
