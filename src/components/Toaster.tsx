import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { ToastContext } from '../lib/toast'
import type { ToastInput, ToastTone } from '../lib/toast'

interface Toast extends ToastInput {
  id: number
}

const TONE_ICON = {
  success: 'check',
  info: 'sparkles',
  error: 'alert',
} as const

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast
  onDismiss: (id: number) => void
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 3600)
    return () => window.clearTimeout(timer)
  }, [toast.id, onDismiss])

  const tone: ToastTone = toast.tone ?? 'info'

  return (
    <div className={`toast toast-${tone}`} role="status">
      <span className="toast-icon" aria-hidden="true">
        <Icon name={TONE_ICON[tone]} size={15} />
      </span>
      <div className="toast-copy">
        <p className="toast-title">{toast.title}</p>
        {toast.description && <p className="toast-desc">{toast.description}</p>}
      </div>
      <button
        type="button"
        className="toast-close"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <Icon name="x" size={13} />
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const idRef = useRef(0)

  const push = useCallback((toast: ToastInput) => {
    idRef.current += 1
    setToasts((prev) => [...prev.slice(-3), { ...toast, id: idRef.current }])
  }, [])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
