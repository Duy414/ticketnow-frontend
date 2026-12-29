import { useSyncExternalStore } from 'react'
import { ApiError, sendRequest, toApiError } from '../api/http'
import { isRole, type Role } from './roles'

export type Session =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'user'; role: Role }
  /** Chưa biết đã đăng nhập hay chưa, vì lúc mở trang không gọi được backend. */
  | { status: 'error'; message: string }

type TokenResponse = { accessToken: string }

export type RegisterForm = {
  email: string
  password: string
  fullName: string
  phone?: string
}

// Access token chỉ nằm trong biến này: không lưu localStorage, không đưa vào state của React.
let accessToken: string | null = null
let session: Session = { status: 'loading' }
let refreshing: Promise<void> | null = null
const listeners = new Set<() => void>()

export function getAccessToken() {
  return accessToken
}

export function useSession(): Session {
  return useSyncExternalStore(subscribe, () => session)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function setSession(token: string | null, next: Session) {
  accessToken = token
  session = next
  listeners.forEach((listener) => listener())
}

function startSession({ accessToken: token }: TokenResponse) {
  setSession(token, { status: 'user', role: readRole(token) })
}

/** Vai trò trong JWT chỉ dùng để hiển thị. Backend mới là nơi kiểm tra quyền thật. */
function readRole(token: string): Role {
  let role: unknown
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    role = JSON.parse(atob(payload)).role
  } catch {
    // Để role trống, báo lỗi ở dưới.
  }
  if (!isRole(role)) throw new ApiError(0, 'Phiên đăng nhập không hợp lệ. Vui lòng thử lại sau.')
  return role
}

/**
 * Các thao tác đổi cookie refresh token phải chạy lần lượt, kể cả giữa các tab:
 * mỗi refresh token chỉ dùng được một lần, hai tab gửi cùng lúc thì một tab bị đăng xuất.
 */
function runExclusive(task: () => Promise<void>): Promise<void> {
  // Trình duyệt chỉ có navigator.locks trên HTTPS hoặc localhost.
  return navigator.locks ? navigator.locks.request('ticketnow-session', task) : task()
}

/** Làm mới access token. Nhiều nơi gọi cùng lúc thì dùng chung một request. */
export function refreshSession(): Promise<void> {
  refreshing ??= runExclusive(async () => {
    try {
      startSession(await sendRequest<TokenResponse>('/api/account/refresh', { method: 'POST' }))
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error
      setSession(null, { status: 'guest' })
    }
  }).finally(() => {
    refreshing = null
  })
  return refreshing
}

/** Khôi phục đăng nhập khi mở trang. */
export async function restoreSession() {
  setSession(null, { status: 'loading' })
  try {
    await refreshSession()
  } catch (error) {
    // Người dùng có thể đã đăng nhập xong trong lúc chờ, khi đó giữ nguyên.
    if (session.status === 'loading') {
      setSession(null, { status: 'error', message: toApiError(error).message })
    }
  }
}

export function login(email: string, password: string) {
  return runExclusive(async () => {
    startSession(
      await sendRequest<TokenResponse>('/api/account/login', {
        method: 'POST',
        body: { email, password },
      }),
    )
  })
}

/** Nếu lỗi thì vẫn giữ đăng nhập, vì cookie chưa bị hủy. */
export function logout() {
  return runExclusive(async () => {
    await sendRequest('/api/account/logout', { method: 'POST' })
    setSession(null, { status: 'guest' })
  })
}

export async function register(form: RegisterForm) {
  await sendRequest('/api/account/register', { method: 'POST', body: form })
}
