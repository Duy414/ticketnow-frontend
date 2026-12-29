import { restoreSession } from '../auth/session'
import { LoadError } from './LoadError'

export function SessionError({ message }: { message: string }) {
  return <LoadError message={message} onRetry={() => void restoreSession()} />
}
