import { useSyncExternalStore } from 'react'
import { ApiError, sendRequest, toApiError } from '../api/http'
import { isRole, type Role } from './roles'

/** Hồ sơ của người đang đăng nhập, lấy từ GET /api/account/me. */
export type Profile = {
  id: number
  email: string
  fullName: string
  phone: string | null
  role: Role
}

export type Session =
  | { status: 'loading' }
  | { status: 'guest' }
  /**
   * profile là null khi chưa tải xong hoặc tải lỗi.
   * switched: vừa bị chuyển sang tài khoản này vì tab khác đã đăng nhập, cần báo cho người dùng.
   */
  | { status: 'user'; userId: number; role: Role; profile: Profile | null; switched: boolean }
  /** Chưa biết đã đăng nhập hay chưa, vì lúc mở trang không gọi được backend. */
  | { status: 'error'; message: string }

export const SWITCHED_MESSAGE = 'Bạn đã đăng nhập tài khoản khác ở tab khác. Vui lòng thử lại.'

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

export function getUserId() {
  return session.status === 'user' ? session.userId : null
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
  const { userId, role } = readClaims(token)
  const previous = session.status === 'user' ? session : null
  const profile = previous?.userId === userId ? previous.profile : null
  const switched = previous !== null && previous.userId !== userId
  setSession(token, { status: 'user', userId, role, profile, switched })
  if (!profile) void loadProfile(token)
}

/** Tải họ tên cho menu. Lỗi thì bỏ qua: vẫn giữ đăng nhập, menu tạm hiện vai trò. */
async function loadProfile(token: string) {
  try {
    setProfile(await sendRequest<Profile>('/api/account/me', {}, token))
  } catch {
    // Trang hồ sơ tự tải lại và báo lỗi.
  }
}

/** Cập nhật hồ sơ đang hiện ở menu. Bỏ qua nếu trong lúc chờ đã đổi sang tài khoản khác. */
export function setProfile(profile: Profile) {
  if (session.status === 'user' && session.userId === profile.id) {
    setSession(accessToken, { ...session, profile })
  }
}

/** Người dùng đóng thông báo đã chuyển tài khoản. */
export function dismissSwitched() {
  if (session.status === 'user') setSession(accessToken, { ...session, switched: false })
}

/** Nội dung JWT chỉ dùng để hiển thị. Backend mới là nơi kiểm tra quyền thật. */
function readClaims(token: string): { userId: number; role: Role } {
  let userId: unknown
  let role: unknown
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    ;({ userId, role } = JSON.parse(atob(payload)))
  } catch {
    // Để trống, báo lỗi ở dưới.
  }
  if (typeof userId !== 'number' || !isRole(role)) {
    throw new ApiError(0, 'Phiên đăng nhập không hợp lệ. Vui lòng thử lại sau.')
  }
  return { userId, role }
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
