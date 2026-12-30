import type { Role } from '../auth/roles'
import { apiFetch } from './client'

export type UserStatus = 'ACTIVE' | 'LOCKED'

export type AdminUser = {
  id: number
  email: string
  fullName: string
  phone: string | null
  role: Role
  /** LOCKED là bị quản trị viên khóa. */
  status: UserStatus
  /** Chỉ có giá trị khi đang bị khóa tạm vì nhập sai mật khẩu nhiều lần. */
  lockedUntil: string | null
  createdAt: string
}

/** Trang đầu tiên là trang 0. */
export type UserPage = {
  items: AdminUser[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export function listUsers(query: { page: number; search: string; role: Role | '' }) {
  const params = new URLSearchParams({ page: String(query.page), size: '20' })
  if (query.search) params.set('search', query.search)
  if (query.role) params.set('role', query.role)
  return apiFetch<UserPage>(`/api/account/admin/users?${params}`)
}

export function changeRole(id: number, role: Role) {
  return apiFetch<AdminUser>(`/api/account/admin/users/${id}/role`, { method: 'PATCH', body: { role } })
}

/** ACTIVE cũng xóa khóa tạm. */
export function changeStatus(id: number, status: UserStatus) {
  return apiFetch<AdminUser>(`/api/account/admin/users/${id}/status`, { method: 'PATCH', body: { status } })
}
