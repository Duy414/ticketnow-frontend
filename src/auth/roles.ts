export const ROLE_LABELS = {
  CUSTOMER: 'Khách hàng',
  ORGANIZER: 'Ban tổ chức',
  STAFF: 'Nhân viên soát vé',
  ADMIN: 'Quản trị viên',
}

export type Role = keyof typeof ROLE_LABELS

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && Object.hasOwn(ROLE_LABELS, value)
}
