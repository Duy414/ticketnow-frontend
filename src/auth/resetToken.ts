import { useSyncExternalStore } from 'react'

// Token đặt lại mật khẩu chỉ nằm trong biến này. Tải lại trang là mất, phải mở lại link trong email.
let resetToken: string | null = null
const listeners = new Set<() => void>()

function setResetToken(token: string | null) {
  resetToken = token
  listeners.forEach((listener) => listener())
}

/** Lấy token từ link /dat-lai-mat-khau#token=... rồi xóa ngay khỏi thanh địa chỉ và lịch sử. */
function takeResetToken() {
  const { pathname, search, hash } = window.location
  if (pathname.replace(/\/+$/, '') !== '/dat-lai-mat-khau' || !hash) return
  window.history.replaceState(window.history.state, '', pathname + search)
  setResetToken(new URLSearchParams(hash.slice(1)).get('token'))
}

export function watchResetToken() {
  takeResetToken()
  // Dán link mới vào tab đang mở sẵn trang này thì trình duyệt không tải lại trang.
  window.addEventListener('hashchange', takeResetToken)
}

export function clearResetToken() {
  setResetToken(null)
}

export function useResetToken() {
  return useSyncExternalStore(subscribe, () => resetToken)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
