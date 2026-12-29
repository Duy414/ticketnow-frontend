/** Lỗi gọi API. `message` là câu tiếng Việt để hiện cho người dùng. */
export class ApiError extends Error {
  /** Mã HTTP; 0 là không kết nối được. */
  readonly status: number
  /** Lỗi từng ô, khóa là tên trường gửi lên. */
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

/** Dạng lỗi ProblemDetail của backend. */
type Problem = { detail?: string; errors?: Record<string, string> }

const UNREACHABLE = 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
const UNEXPECTED = 'Hệ thống đang gặp lỗi. Vui lòng thử lại sau.'

/** Gửi một request, không tự làm mới token. API cần đăng nhập thì dùng apiFetch. */
export async function sendRequest<T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
  accessToken: string | null = null,
): Promise<T> {
  const headers = new Headers()
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  let response: Response
  let text: string
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    text = await response.text()
  } catch {
    throw new ApiError(0, UNREACHABLE)
  }

  if (!response.ok) {
    const problem = parseJson(text) as Problem | null
    throw new ApiError(response.status, problem?.detail || UNEXPECTED, problem?.errors)
  }
  if (!text) return undefined as T

  const data = parseJson(text)
  if (data === null) throw new ApiError(response.status, UNEXPECTED)
  return data as T
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Đổi lỗi bất kỳ thành ApiError để giao diện hiện được. */
export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, UNEXPECTED)
}
