import { restoreSession } from '../auth/session'

export function SessionError({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
      <p>{message}</p>
      <button type="button" onClick={() => void restoreSession()} className="mt-2 font-medium underline">
        Thử lại
      </button>
    </div>
  )
}
