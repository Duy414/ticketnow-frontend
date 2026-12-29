import { Link } from 'react-router'
import { ROLE_LABELS } from '../auth/roles'
import { useSession } from '../auth/session'
import { SessionError } from '../components/SessionError'

/** Trang chủ tạm, sau này thay bằng danh sách sự kiện. */
export function HomePage() {
  const session = useSession()

  return (
    <section className="space-y-4 text-center">
      <h1 className="text-3xl font-bold text-indigo-700">ticketnow</h1>
      <p className="text-slate-600">Hệ thống đặt vé sự kiện trực tuyến có chọn ghế</p>
      {session.status === 'user' && <p>Bạn đã đăng nhập với vai trò {ROLE_LABELS[session.role]}.</p>}
      {session.status === 'error' && <SessionError message={session.message} />}
      <p>
        <Link to="/he-thong" className="font-medium text-indigo-700 underline">
          Kiểm tra hệ thống
        </Link>
      </p>
    </section>
  )
}
