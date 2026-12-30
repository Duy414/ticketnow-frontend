import { Navigate, Outlet, useLocation } from 'react-router'
import { SessionError } from '../components/SessionError'
import type { Role } from './roles'
import { useSession } from './session'

/**
 * Chặn trang theo vai trò, không truyền roles thì chỉ cần đăng nhập. Đặt làm route cha của các trang cần chặn:
 * `<Route element={<RequireRole roles={['ADMIN']} />}>…</Route>`
 */
export function RequireRole({ roles }: { roles?: Role[] }) {
  const session = useSession()
  const location = useLocation()

  switch (session.status) {
    case 'loading':
      return <p className="text-center text-slate-600">Đang tải…</p>
    case 'error':
      return <SessionError message={session.message} />
    case 'guest':
      return <Navigate to="/dang-nhap" replace state={{ from: location.pathname + location.search }} />
    case 'user':
      // key: đổi tài khoản thì dựng lại trang, để form không giữ dữ liệu của tài khoản cũ.
      return !roles || roles.includes(session.role) ? <Outlet key={session.userId} /> : <Forbidden />
  }
}

function Forbidden() {
  return (
    <section className="text-center">
      <h1 className="text-2xl font-bold">Bạn không có quyền</h1>
      <p className="mt-2 text-slate-600">Tài khoản của bạn không được vào trang này.</p>
    </section>
  )
}
