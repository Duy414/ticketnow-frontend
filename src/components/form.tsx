import type { ComponentProps, ReactNode } from 'react'

type TextFieldProps = ComponentProps<'input'> & { name: string; label: string; error?: string }

export function TextField({ name, label, error, ...inputProps }: TextFieldProps) {
  const errorId = `${name}-error`
  return (
    <div>
      <label htmlFor={name} className="block font-medium">
        {label}
      </label>
      <input
        {...inputProps}
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-1 w-full rounded-lg border px-3 py-2 text-base ${error ? 'border-red-600' : 'border-slate-400'}`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-50"
    >
      {pending ? 'Đang gửi…' : children}
    </button>
  )
}

type FormCardProps = { title: string; heading?: 'h1' | 'h2'; children: ReactNode }

export function FormCard({ title, heading: Heading = 'h1', children }: FormCardProps) {
  return (
    <section className="mx-auto max-w-md rounded-xl bg-white p-6 shadow sm:p-8">
      <Heading className="mb-6 text-2xl font-bold">{title}</Heading>
      {children}
    </section>
  )
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
      {message}
    </p>
  )
}

export function FormNotice({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
      {message}
    </p>
  )
}
