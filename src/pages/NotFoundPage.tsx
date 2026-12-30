import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="text-center">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Link to="/" className="mt-2 inline-block font-medium text-indigo-700 underline">
        Về trang chủ
      </Link>
    </section>
  )
}
