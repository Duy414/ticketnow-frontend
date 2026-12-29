import type { Profile } from '../auth/session'
import { apiFetch } from './client'
import { ApiError, sendRequest } from './http'

export function getProfile() {
  return apiFetch<Profile>('/api/account/me')
}

/** Bỏ trống phone là xóa số điện thoại. */
export function updateProfile(body: { fullName: string; phone?: string }) {
  return apiFetch<Profile>('/api/account/me', { method: 'PUT', body })
}

export function changePassword(body: { currentPassword: string; newPassword: string }) {
  return apiFetch<void>('/api/account/me/password', { method: 'PUT', body })
}

export function forgotPassword(email: string) {
  return sendRequest<{ message: string }>('/api/account/forgot-password', { method: 'POST', body: { email } })
}

export function resetPassword(body: { token: string; password: string }) {
  return sendRequest<void>('/api/account/reset-password', { method: 'POST', body })
}

/** Ô nhập lại mật khẩu (tên confirmPassword) chỉ có ở giao diện, backend không nhận. */
export function checkConfirmPassword(password: string, data: FormData) {
  if (password !== String(data.get('confirmPassword'))) {
    const message = 'Mật khẩu nhập lại không khớp.'
    throw new ApiError(0, message, { confirmPassword: message })
  }
}
