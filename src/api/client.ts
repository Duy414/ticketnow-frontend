import { getAccessToken, getUserId, refreshSession, SWITCHED_MESSAGE } from '../auth/session'
import { ApiError, sendRequest, type RequestOptions } from './http'

/**
 * Gọi API cần đăng nhập. Gặp 401 thì làm mới token một lần rồi thử lại.
 * Cookie dùng chung giữa các tab, nên làm mới có thể ra tài khoản khác. Khi đó không gửi lại,
 * để dữ liệu của tài khoản cũ không ghi vào tài khoản mới.
 */
export async function apiFetch<T>(path: string, options?: RequestOptions): Promise<T> {
  const usedToken = getAccessToken()
  const userId = getUserId()
  try {
    return await sendRequest<T>(path, options, usedToken)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error

    // Token đã khác tức là request khác vừa làm mới xong, chỉ cần thử lại.
    if (getAccessToken() === usedToken) await refreshSession()

    const newToken = getAccessToken()
    if (!newToken) throw error
    if (getUserId() !== userId) throw new ApiError(0, SWITCHED_MESSAGE)
    return sendRequest<T>(path, options, newToken)
  }
}
