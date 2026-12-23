import { memo } from 'react'
import type { Toast } from '../hooks/useToast'

interface ToastContainerProps {
  toasts: Toast[]
  onDismiss: (id: number) => void
}

function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null

  return (
    <div className="toast-container" role="region" aria-label="Notifiche">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          role="alert"
          onClick={() => onDismiss(toast.id)}
        >
          <span className="toast-message">{toast.message}</span>
          <button
            className="toast-close"
            onClick={(e) => {
              e.stopPropagation()
              onDismiss(toast.id)
            }}
            aria-label="Chiudi notifica"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}

export default memo(ToastContainer)
