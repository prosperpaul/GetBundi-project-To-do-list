import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AddTodo } from './components/AddTodo'
import { FilterCards } from './components/FilterCards'
import { Header } from './components/Header'
import { TodoItem } from './components/TodoItem'
import { UndoToast } from './components/UndoToast'
import { formatLongDate, todayKey } from './dates'
import { useHashFilter } from './hooks/useHashFilter'
import { useTheme } from './hooks/useTheme'
import { useTodos } from './hooks/useTodos'
import type { Filter, Removed, Todo } from './types'

const EMPTY: Record<Filter, string> = {
  all: 'Nothing here yet. Add your first task above.',
  active: 'All clear. Nothing left to do.',
  completed: 'Nothing done yet. You’ll get there.',
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

export default function App() {
  const { todos, dispatch } = useTodos()
  const [theme, setTheme] = useTheme()
  const filter = useHashFilter()
  const [query, setQuery] = useState('')
  const [removed, setRemoved] = useState<Removed[] | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const newRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const today = todayKey()

  const counts = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length
    return { all: todos.length, active: todos.length - completed, completed }
  }, [todos])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return todos.filter(
      (t) =>
        (filter === 'all' || (filter === 'active') === !t.completed) &&
        (!q || t.text.toLowerCase().includes(q)),
    )
  }, [todos, filter, query])

  const remove = useCallback(
    (ids: string[]) => {
      const items = ids
        .map((id) => ({ todo: todos.find((t) => t.id === id), index: todos.findIndex((t) => t.id === id) }))
        .filter((r): r is Removed => r.todo !== undefined)
      if (items.length === 0) return
      dispatch({ type: 'remove', ids })
      setRemoved(items)
    },
    [todos, dispatch],
  )

  const move = (id: string, direction: -1 | 1) => {
    const i = visible.findIndex((t) => t.id === id)
    const neighbour = visible[i + direction]
    if (neighbour) dispatch({ type: 'move', id, overId: neighbour.id })
  }

  const dismissToast = useCallback(() => setRemoved(null), [])

  // Global shortcuts: N = new task, / = search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      if (e.key === 'n') {
        e.preventDefault()
        newRef.current?.focus()
      } else if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const allDone = counts.all > 0 && counts.active === 0

  return (
    <div className="mx-auto max-w-5xl px-[clamp(1rem,0.5rem+2.5vw,3rem)] pb-32">
      <Header theme={theme} onThemeChange={setTheme} />

      <main>
        <section className="pt-12 pb-10 sm:pt-20">
          <p className="text-ink-2">{formatLongDate()}</p>
          <h1 className="mt-2 mb-8 text-[clamp(2.5rem,1.6rem+4vw,5rem)] leading-[1.02] font-semibold tracking-tight text-balance">
            What needs doing?
          </h1>
          <AddTodo inputRef={newRef} onAdd={(text, dueDate) => dispatch({ type: 'add', text, dueDate })} />
        </section>

        <section aria-label="Overview" className="pb-14">
          <FilterCards current={filter} counts={counts} />
        </section>

        <section aria-labelledby="list-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <h2 id="list-heading" className="text-[clamp(1.625rem,1.2rem+2.2vw,3.25rem)] leading-none font-semibold tracking-tight">
              The list
            </h2>
            <label className="flex w-full items-center gap-2 border-b-2 border-ink py-1 sm:w-64">
              <span className="sr-only">Search tasks</span>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
                placeholder="Search"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-2"
              />
              <kbd className="border border-line px-1.5 font-sans text-xs text-ink-2">/</kbd>
            </label>
          </div>

          <ul className="border-t border-ink" onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOverId(null)}>
            {visible.map((todo: Todo, i) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                position={i + 1}
                today={today}
                isDragging={dragId === todo.id}
                isDropTarget={overId === todo.id && dragId !== null && dragId !== todo.id}
                onToggle={(id) => dispatch({ type: 'toggle', id })}
                onUpdate={(id, patch) => dispatch({ type: 'update', id, patch })}
                onDelete={(id) => remove([id])}
                onMove={move}
                onDragStart={setDragId}
                onDragEnter={setOverId}
                onDragEnd={() => {
                  setDragId(null)
                  setOverId(null)
                }}
                onDrop={(target) => {
                  if (dragId) dispatch({ type: 'move', id: dragId, overId: target })
                  setDragId(null)
                  setOverId(null)
                }}
              />
            ))}
          </ul>

          {visible.length === 0 && (
            <p className="border-b border-line py-10 text-center text-lg text-ink-2">
              {query ? `No tasks match “${query}”.` : EMPTY[filter]}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="mr-auto text-ink-2">
              <span className="tabular-nums">{counts.active}</span> {counts.active === 1 ? 'task' : 'tasks'} left
            </span>
            <button
              type="button"
              disabled={counts.all === 0}
              onClick={() => dispatch({ type: 'toggleAll', completed: !allDone })}
              className="font-medium underline decoration-1 underline-offset-4 hover:decoration-2 disabled:opacity-40"
            >
              {allDone ? 'Mark all as to do' : 'Mark all done'}
            </button>
            <button
              type="button"
              disabled={counts.completed === 0}
              onClick={() => remove(todos.filter((t) => t.completed).map((t) => t.id))}
              className="font-medium underline decoration-1 underline-offset-4 hover:decoration-2 disabled:opacity-40"
            >
              Clear done ({counts.completed})
            </button>
          </div>
        </section>
      </main>

      <footer className="mt-24 border-t border-line pt-6 text-sm text-ink-2">
        <p>
          <kbd className="font-semibold text-ink">N</kbd> new task · <kbd className="font-semibold text-ink">/</kbd> search ·
          double-click to edit · drag the number (or <kbd className="font-semibold text-ink">Alt ↑↓</kbd>) to reorder ·
          saved in this browser
        </p>
      </footer>

      {removed && (
        <UndoToast
          removed={removed}
          onDismiss={dismissToast}
          onUndo={() => {
            dispatch({ type: 'restore', items: removed })
            setRemoved(null)
          }}
        />
      )}
    </div>
  )
}
