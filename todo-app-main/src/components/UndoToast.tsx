import { useEffect } from 'react'
import type { Removed } from '../types'

interface Props {
  removed: Removed[]
  onUndo: () => void
  onDismiss: () => void
}

const TIMEOUT_MS = 6000

export function UndoToast({ removed, onUndo, onDismiss }: Props) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [removed, onDismiss])

  const message =
    removed.length === 1 ? `Deleted “${removed[0].todo.text}”` : `Deleted ${removed.length} tasks`

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-6 z-10 mx-auto flex max-w-md animate-rise items-center gap-4 bg-ink py-3 pr-3 pl-5 text-paper shadow-[6px_6px_0_var(--line)]"
    >
      <span className="min-w-0 flex-1 truncate">{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="shrink-0 border-2 border-paper px-4 py-1.5 font-semibold transition-colors hover:bg-paper hover:text-ink"
      >
        Undo
      </button>
    </div>
  )
}
