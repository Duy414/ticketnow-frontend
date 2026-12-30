import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { toApiError } from '../api/http'
import { ROLE_LABELS, type Role } from '../auth/roles'
import { dismissSwitched, logout, SWITCHED_MESSAGE, useSession } from '../auth/session'

/** Menu theo vai trò. Thêm trang mới thì thêm một dòng ở đây và một route trong App.tsx. */
const ROLE_MENU: { to: string; label: string; roles: Role[] }[] = [
  { to: '/quan-tri', label: 'Quản trị', roles: ['ADMIN'] },
]

export function Layout() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white shadow">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2">
          <Link to="/" className="py-2 text-xl font-bold text-indigo-700">
            ticketnow
          </Link>
          <Menu />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <SwitchedNotice />
        <Outlet />
      </main>
    </div>
  )
}

/** Báo khi tab khác đã đăng nhập tài khoản khác. Nằm ngoài các trang vì trang được dựng lại lúc đổi tài khoản. */
function SwitchedNotice() {
  const session = useSession()
  if (session.status !== 'user' || !session.switched) return null
  return (
    <div role="alert" className="mb-6 flex items-start justify-between gap-4 rounded-lg bg-amber-50 p-4 text-amber-900">
      <p>{SWITCHED_MESSAGE}</p>
      <button type="button" onClick={dismissSwitched} className="font-medium underline">
        Đóng
      </button>
    </div>
  )
}

function Menu() {
  const session = useSession()

  if (session.status === 'loading') return null
  if (session.status === 'user') return <UserMenu role={session.role} fullName={session.profile?.fullName} />
  return (
    <nav aria-label="Menu chính" className="flex flex-wrap items-center gap-x-4">
      <MenuLink to="/dang-nhap">Đăng nhập</MenuLink>
      <MenuLink to="/dang-ky">Đăng ký</MenuLink>
    </nav>
  )
}

function UserMenu({ role, fullName }: { role: Role; fullName?: string }) {
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setPending(true)
    setError('')
    // Rời trang cần quyền trước, để không bị chuyển sang trang đăng nhập.
    navigate('/')
    try {
      await logout()
    } catch (e) {
      setError(toApiError(e).message)
      setPending(false)
    }
  }

  return (
    <nav aria-label="Menu chính" className="flex flex-wrap items-center gap-x-4">
      {ROLE_MENU.filter(({ roles }) => roles.includes(role)).map(({ to, label }) => (
        <MenuLink key={to} to={to}>
          {label}
        </MenuLink>
      ))}
      <MenuLink to="/ho-so" title="Hồ sơ">
        {fullName ?? ROLE_LABELS[role]}
      </MenuLink>
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        className="py-2 font-medium hover:text-indigo-700 disabled:opacity-50"
      >
        Đăng xuất
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-red-700">
          Chưa đăng xuất được. {error}
        </p>
      )}
    </nav>
  )
}

function MenuLink({ to, title, children }: { to: string; title?: string; children: string }) {
  return (
    <NavLink
      to={to}
      title={title}
      className={({ isActive }) =>
        `max-w-44 truncate py-2 font-medium hover:text-indigo-700 ${isActive ? 'text-indigo-700 underline underline-offset-4' : ''}`
      }
    >
      {children}
    </NavLink>
  )
}
