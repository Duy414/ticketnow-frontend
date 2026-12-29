import { useEffect, useState } from 'react'
import { getServiceHealth, type ServiceHealth } from './api/health'

const SERVICES = [
  { name: 'account', label: 'Tài khoản' },
  { name: 'event', label: 'Sự kiện' },
  { name: 'booking', label: 'Đặt vé' },
]

const STATUS_TEXT: Record<ServiceHealth, string> = {
  UP: 'Hoạt động',
  MYSQL_DOWN: 'Lỗi MySQL',
  REDIS_DOWN: 'Lỗi Redis',
  UNREACHABLE: 'Không kết nối được',
}

function checkAllServices() {
  return Promise.all(SERVICES.map(({ name }) => getServiceHealth(name)))
}

export default function App() {
  // Cùng thứ tự với SERVICES; null là đang kiểm tra.
  const [statuses, setStatuses] = useState<ServiceHealth[] | null>(null)

  useEffect(() => {
    checkAllServices().then(setStatuses)
  }, [])

  function checkAgain() {
    setStatuses(null)
    checkAllServices().then(setStatuses)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-slate-900">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        <h1 className="text-3xl font-bold text-indigo-700">ticketnow</h1>
        <p className="mt-2 text-slate-600">Hệ thống đặt vé sự kiện trực tuyến có chọn ghế</p>

        <h2 className="mt-8 font-semibold">Trạng thái các service</h2>
        <ul className="mt-2 divide-y divide-slate-200" aria-live="polite">
          {SERVICES.map(({ name, label }, index) => (
            <li key={name} className="flex justify-between py-3">
              <span>{label}</span>
              <StatusText status={statuses?.[index]} />
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={checkAgain}
          disabled={statuses === null}
          className="mt-6 w-full rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-50"
        >
          Kiểm tra lại
        </button>
      </section>
    </main>
  )
}

function StatusText({ status }: { status?: ServiceHealth }) {
  if (!status) return <span className="text-slate-500">Đang kiểm tra…</span>
  const color = status === 'UP' ? 'text-green-700' : 'text-red-700'
  return <span className={`font-medium ${color}`}>{STATUS_TEXT[status]}</span>
}
