import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { changeRole, changeStatus, listUsers, type AdminUser, type UserPage } from '../api/adminUsers'
import { toApiError } from '../api/http'
import { isRole, ROLE_LABELS, type Role } from '../auth/roles'
import { useSession } from '../auth/session'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { FormNotice } from '../components/form'
import { LoadError } from '../components/LoadError'

const ROLES = Object.keys(ROLE_LABELS) as Role[]

type Action = { type: 'role' | 'lock' | 'unlock'; user: AdminUser }
type Result = { key: string; data?: UserPage; error?: string }

export function AdminPage() {
  const session = useSession()
  const myId = session.status === 'user' ? session.userId : null

  // Bộ lọc nằm trên địa chỉ, nên tải lại trang hay bấm Quay lại vẫn giữ. Trên địa chỉ, trang đầu là 1.
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1)
  const search = params.get('search') ?? ''
  const roleParam = params.get('role')
  const role = isRole(roleParam) ? roleParam : ''

  const [reloads, setReloads] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [action, setAction] = useState<Action | null>(null)
  const [notice, setNotice] = useState('')

  const key = JSON.stringify([page, search, role, reloads])
  const loading = result?.key !== key

  useEffect(() => {
    let ignore = false
    listUsers({ page: page - 1, search, role }).then(
      (data) => {
        if (!ignore) setResult({ key, data })
      },
      (error: unknown) => {
        if (!ignore) setResult({ key, error: toApiError(error).message })
      },
    )
    return () => {
      ignore = true
    }
  }, [key, page, search, role])

  function show(next: { page?: number; search?: string; role?: string }) {
    const merged = { search, role, page: 1, ...next }
    const query = new URLSearchParams()
    if (merged.search) query.set('search', merged.search)
    if (merged.role) query.set('role', merged.role)
    if (merged.page > 1) query.set('page', String(merged.page))
    setNotice('')
    setParams(query)
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    show({ search: String(new FormData(event.currentTarget).get('search')).trim() })
  }

  function handleDone(message: string) {
    setAction(null)
    setNotice(message)
    setReloads((n) => n + 1)
  }

  const data = result?.data
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Quản lý người dùng</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <form role="search" onSubmit={handleSearch} className="flex flex-1 items-end gap-2">
          <label className="min-w-0 flex-1 font-medium">
            Tìm theo email hoặc họ tên
            <input
              key={search}
              type="search"
              name="search"
              defaultValue={search}
              className="mt-1 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base font-normal"
            />
          </label>
          <button type="submit" className="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800">
            Tìm
          </button>
        </form>
        <label className="font-medium">
          Vai trò
          <RoleSelect value={role} onChange={(event) => show({ role: event.target.value })}>
            <option value="">Tất cả</option>
          </RoleSelect>
        </label>
      </div>

      <FormNotice message={notice} />
      {loading && (
        <p role="status" className="text-slate-600">
          Đang tải…
        </p>
      )}
      {!loading && result.error && (
        <LoadError message={result.error} onRetry={() => setReloads((n) => n + 1)} />
      )}
      {data && (
        // Trong lúc tải trang mới vẫn giữ danh sách cũ, nhưng không cho bấm.
        <div inert={loading} className={`space-y-4 ${loading ? 'opacity-50' : ''}`}>
          {data.items.length > 0 ? (
            <UserTable users={data.items} myId={myId} onAction={setAction} />
          ) : (
            <p className="rounded-xl bg-white p-6 text-center text-slate-600 shadow">
              {data.totalItems === 0 ? 'Không tìm thấy người dùng nào.' : 'Trang này không có người dùng nào.'}
            </p>
          )}
          <Pagination page={page} data={data} onChange={(next) => show({ page: next })} />
        </div>
      )}

      {action && <ActionDialog action={action} onClose={() => setAction(null)} onDone={handleDone} />}
    </section>
  )
}

type RoleSelectProps = {
  value?: string
  defaultValue?: string
  name?: string
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void
  children?: ReactNode
}

function RoleSelect({ children, ...selectProps }: RoleSelectProps) {
  return (
    <select
      {...selectProps}
      className="mt-1 block w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base font-normal"
    >
      {children}
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {ROLE_LABELS[role]}
        </option>
      ))}
    </select>
  )
}

type UserTableProps = { users: AdminUser[]; myId: number | null; onAction: (action: Action) => void }

/** Màn hình nhỏ: mỗi dòng thành một thẻ, tên cột hiện trước giá trị. */
function UserTable({ users, myId, onAction }: UserTableProps) {
  return (
    <table className="w-full text-left max-md:block md:rounded-xl md:bg-white md:shadow">
      <thead className="border-b border-slate-200 max-md:sr-only">
        <tr>
          {['Người dùng', 'Số điện thoại', 'Vai trò', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map((title) => (
            <th key={title} scope="col" className="p-3">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block max-md:space-y-3 md:divide-y md:divide-slate-200">
        {users.map((user) => (
          <tr key={user.id} className="max-md:block max-md:rounded-xl max-md:bg-white max-md:p-4 max-md:shadow">
            <td className="wrap-anywhere max-md:block md:p-3">
              <p className="font-medium">{user.fullName}</p>
              <p className="text-sm text-slate-600">{user.email}</p>
            </td>
            <Cell label="Số điện thoại">{user.phone ?? '—'}</Cell>
            <Cell label="Vai trò">{ROLE_LABELS[user.role]}</Cell>
            <Cell label="Trạng thái">
              <StatusText user={user} />
            </Cell>
            <Cell label="Ngày tạo">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</Cell>
            <td className="max-md:mt-2 max-md:block md:p-3">
              {user.id === myId ? (
                <span className="text-slate-600">Tài khoản của bạn</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <ActionButton onClick={() => onAction({ type: 'role', user })}>Đổi vai trò</ActionButton>
                  {user.status === 'ACTIVE' && (
                    <ActionButton onClick={() => onAction({ type: 'lock', user })}>Khóa</ActionButton>
                  )}
                  {(user.status === 'LOCKED' || user.lockedUntil) && (
                    <ActionButton onClick={() => onAction({ type: 'unlock', user })}>Mở khóa</ActionButton>
                  )}
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <td className="max-md:mt-1 max-md:flex max-md:justify-between max-md:gap-4 md:p-3">
      <span aria-hidden="true" className="text-slate-600 md:hidden">
        {label}
      </span>
      <span>{children}</span>
    </td>
  )
}

function ActionButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-slate-400 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
    >
      {children}
    </button>
  )
}

function StatusText({ user }: { user: AdminUser }) {
  if (user.status === 'LOCKED') return <span className="font-medium text-red-700">Đã khóa</span>
  if (user.lockedUntil) {
    const time = new Date(user.lockedUntil).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    return <span className="font-medium text-amber-800">Khóa tạm đến {time}</span>
  }
  return <span className="font-medium text-green-700">Hoạt động</span>
}

type PaginationProps = { page: number; data: UserPage; onChange: (page: number) => void }

function Pagination({ page, data, onChange }: PaginationProps) {
  if (data.totalItems === 0) return null
  const last = data.totalPages
  const buttonClass = 'rounded-lg border border-slate-400 bg-white px-4 py-2 font-medium disabled:opacity-50'
  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(Math.min(page - 1, last))}
        className={buttonClass}
      >
        Trước
      </button>
      <span>
        Trang {page}/{last} ({data.totalItems} người)
      </span>
      <button type="button" disabled={page >= last} onClick={() => onChange(page + 1)} className={buttonClass}>
        Sau
      </button>
    </nav>
  )
}

type ActionDialogProps = { action: Action; onClose: () => void; onDone: (message: string) => void }

function ActionDialog({ action: { type, user }, onClose, onDone }: ActionDialogProps) {
  const who = <strong className="wrap-anywhere">{user.email}</strong>

  if (type === 'role') {
    return (
      <ConfirmDialog
        title="Đổi vai trò"
        confirmLabel="Đổi vai trò"
        onClose={onClose}
        onConfirm={async (data) => {
          const role = data.get('role')
          if (!isRole(role) || role === user.role) return onClose()
          await changeRole(user.id, role)
          onDone(`Đã đổi vai trò của ${user.email} thành ${ROLE_LABELS[role]}.`)
        }}
      >
        <p>Đổi vai trò của {who}? Người này sẽ phải đăng nhập lại.</p>
        <label className="block font-medium">
          Vai trò mới
          <RoleSelect name="role" defaultValue={user.role} />
        </label>
      </ConfirmDialog>
    )
  }

  const locking = type === 'lock'
  const label = locking ? 'Khóa' : 'Mở khóa'
  return (
    <ConfirmDialog
      title={`${label} tài khoản`}
      confirmLabel={label}
      onClose={onClose}
      onConfirm={async () => {
        await changeStatus(user.id, locking ? 'LOCKED' : 'ACTIVE')
        onDone(`Đã ${label.toLowerCase()} ${user.email}.`)
      }}
    >
      <p>
        {label} tài khoản {who}? {locking && 'Người này sẽ không đăng nhập được nữa.'}
      </p>
    </ConfirmDialog>
  )
}
