import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { FormError } from './form'
import { useSubmit } from './useSubmit'

type ConfirmDialogProps = {
  title: string
  confirmLabel: string
  /** Lỗi thì hộp thoại vẫn mở và hiện lỗi. */
  onConfirm: (data: FormData) => Promise<void>
  onClose: () => void
  children: ReactNode
}

/** Hộp thoại hỏi xác nhận. Ô nhập trong children được gửi vào onConfirm. */
export function ConfirmDialog({ title, confirmLabel, onConfirm, onClose, children }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const { error, pending, handleSubmit } = useSubmit(onConfirm)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        // Phím Esc: để React tự đóng, và không đóng khi đang gửi.
        event.preventDefault()
        if (!pending) onClose()
      }}
      onClose={() => {
        // Nhấn Esc hai lần thì trình duyệt vẫn đóng, phải báo lại cho React.
        if (!ref.current?.open) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-black/50"
    >
      <form method="post" noValidate onSubmit={handleSubmit} className="space-y-4">
        <h2 id="confirm-title" className="text-xl font-bold">
          {title}
        </h2>
        {children}
        <FormError message={error?.message} />
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="rounded-lg border border-slate-400 px-4 py-2 font-medium disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-50"
          >
            {pending ? 'Đang gửi…' : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
