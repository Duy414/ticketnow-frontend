import { getAccessToken, refreshSession } from '../auth/session'
import { ApiError, sendRequest, type RequestOptions } from './http'

/** Gọi API cần đăng nhập. Gặp 401 thì làm mới token một lần rồi thử lại. */
export async function apiFetch<T>(path: string, options?: RequestOptions): Promise<T> {
  const usedToken = getAccessToken()
  try {
    return await sendRequest<T>(path, options, usedToken)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error

    // Token đã khác tức là request khác vừa làm mới xong, chỉ cần thử lại.
    if (getAccessToken() === usedToken) await refreshSession()

    const newToken = getAccessToken()
    if (!newToken) throw error
    return sendRequest<T>(path, options, newToken)
  }
}
