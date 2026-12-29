import { useState, type FormEvent } from 'react'
import { toApiError, type ApiError } from '../api/http'

/** Gửi form: chặn bấm hai lần và giữ lỗi. action trả về một câu thì câu đó là notice, báo thành công. */
export function useSubmit(action: (data: FormData, form: HTMLFormElement) => Promise<string | void>) {
  const [error, setError] = useState<ApiError | null>(null)
  const [notice, setNotice] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setPending(true)
    setError(null)
    setNotice(undefined)
    try {
      setNotice((await action(new FormData(form), form)) || undefined)
    } catch (e) {
      setError(toApiError(e))
    } finally {
      setPending(false)
    }
  }

  return { error, notice, pending, handleSubmit }
}
