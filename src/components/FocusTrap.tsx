import { useEffect, useRef, type ReactNode } from 'react'

interface FocusTrapProps {
  active: boolean
  children: ReactNode
  className?: string
}

const FOCUSABLE_SELECTORS = [
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'a[href]',
  '[tabindex]:not([tabindex="-1"])'
].join(', ')

/** Trappola il focus all'interno di un elemento quando active è true. */
function FocusTrap({ active, children, className }: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!active || !containerRef.current) return
    const container = containerRef.current

    const focusable = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (first) first.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      if (focusable.length === 0) return

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }

    container.addEventListener('keydown', onKeyDown)
    return () => container.removeEventListener('keydown', onKeyDown)
  }, [active])

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  )
}

export default FocusTrap
