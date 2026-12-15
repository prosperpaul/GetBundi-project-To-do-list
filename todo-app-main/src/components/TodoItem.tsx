import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { formatDue } from '../dates'
import type { Todo } from '../types'
import { CheckIcon, CrossIcon, PencilIcon, StarIcon } from './icons'

export interface TodoItemProps {
  todo: Todo
  position: number
  today: string
  isDragging: boolean
  isDropTarget: boolean
  onToggle: (id: string) => void
  onUpdate: (id: string, patch: Partial<Pick<Todo, 'text' | 'dueDate' | 'important'>>) => void
  onDelete: (id: string) => void
  onMove: (id: string, direction: -1 | 1) => void
  onDragStart: (id: string) => void
  onDragEnter: (id: string) => void
  onDragEnd: () => void
  onDrop: (id: string) => void
}

const iconButton =
  'inline-grid size-9 place-items-center text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink'

export function TodoItem({
  todo,
  position,
  today,
  isDragging,
  isDropTarget,
  onToggle,
  onUpdate,
  onDelete,
  onMove,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onDrop,
}: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const [draftDue, setDraftDue] = useState(todo.dueDate ?? '')
  const editRef = useRef<HTMLInputElement>(null)
  const rowRef = useRef<HTMLLIElement>(null)
  // Set while closing the editor, so the blur that follows a submit or Escape doesn't save again.
  const closingRef = useRef(false)

  useEffect(() => {
    if (editing) editRef.current?.select()
  }, [editing])

  const startEditing = () => {
    setDraft(todo.text)
    setDraftDue(todo.dueDate ?? '')
    closingRef.current = false
    setEditing(true)
  }

  const save = () => {
    if (closingRef.current) return
    closingRef.current = true
    const text = draft.trim()
    if (!text) onDelete(todo.id)
    else onUpdate(todo.id, { text, dueDate: draftDue || null })
    setEditing(false)
  }

  const cancel = () => {
    closingRef.current = true
    setEditing(false)
    rowRef.current?.focus()
  }

  const onRowKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (editing || event.target !== event.currentTarget) return
    if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault()
      onMove(todo.id, event.key === 'ArrowUp' ? -1 : 1)
      // Keep focus on this row after React reorders the list.
      requestAnimationFrame(() => rowRef.current?.focus())
    } else if (event.key === 'Enter' || event.key === 'F2') {
      event.preventDefault()
      startEditing()
    } else if (event.key === ' ') {
      event.preventDefault()
      onToggle(todo.id)
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      onDelete(todo.id)
    }
  }

  const overdue = !todo.completed && todo.dueDate !== null && todo.dueDate < today
  const dueToday = !todo.completed && todo.dueDate === today

  return (
    <li
      ref={rowRef}
      tabIndex={0}
      aria-label={`${todo.text}${todo.completed ? ', done' : ''}`}
      onKeyDown={onRowKeyDown}
      draggable={!editing}
      onDragStart={(e: DragEvent) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', todo.id)
        onDragStart(todo.id)
      }}
      onDragEnter={() => onDragEnter(todo.id)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        onDrop(todo.id)
      }}
      onDragEnd={onDragEnd}
      className={`group relative grid animate-rise grid-cols-[auto_auto_1fr_auto] items-center gap-3 border-b border-line py-4 outline-offset-[-2px] sm:gap-5 ${
        isDragging ? 'opacity-30' : ''
      } ${isDropTarget ? 'before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:bg-ink' : ''}`}
    >
      <span
        className="w-8 cursor-grab text-xl font-semibold text-ink-2 tabular-nums select-none active:cursor-grabbing sm:w-12 sm:text-3xl"
        title="Drag to reorder (or Alt + ↑/↓)"
        aria-hidden="true"
      >
        {String(position).padStart(2, '0')}
      </span>

      <label className="relative grid size-7 place-items-center">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="peer absolute inset-0 appearance-none border-2 border-ink transition-colors duration-200 checked:bg-ink"
          aria-label={todo.completed ? `Mark "${todo.text}" as not done` : `Mark "${todo.text}" as done`}
        />
        <CheckIcon className="pointer-events-none relative size-4 scale-50 text-paper opacity-0 transition duration-200 ease-soft peer-checked:scale-100 peer-checked:opacity-100" />
      </label>

      {editing ? (
        <form
          className="col-span-2 flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              cancel()
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) save()
          }}
        >
          <input
            ref={editRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={300}
            aria-label="Edit task"
            className="min-w-0 flex-1 border-b-2 border-ink bg-transparent py-1 text-lg outline-none sm:text-xl"
          />
          <input
            type="date"
            value={draftDue}
            onChange={(e) => setDraftDue(e.target.value)}
            aria-label="Due date"
            className="border-b-2 border-ink bg-transparent py-1 text-sm outline-none"
          />
          <button type="submit" className="bg-ink px-4 py-2 text-sm font-semibold text-paper">
            Save
          </button>
        </form>
      ) : (
        <>
          <div className="min-w-0" onDoubleClick={startEditing}>
            <p
              className={`text-lg break-words transition-colors duration-200 sm:text-xl ${
                todo.completed ? 'text-ink-2 line-through decoration-2' : ''
              }`}
            >
              {todo.text}
            </p>
            {todo.dueDate && (
              <p
                className={`mt-1 text-sm ${
                  overdue ? 'font-semibold text-alert' : dueToday ? 'font-semibold' : 'text-ink-2'
                }`}
              >
                {overdue ? 'Overdue · ' : 'Due '}
                {formatDue(todo.dueDate, today)}
              </p>
            )}
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => onUpdate(todo.id, { important: !todo.important })}
              aria-pressed={todo.important}
              aria-label={todo.important ? 'Unstar' : 'Star'}
              className={`${iconButton} ${todo.important ? 'text-ink' : 'sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100'}`}
            >
              <StarIcon filled={todo.important} className="size-4" />
            </button>
            <button
              type="button"
              onClick={startEditing}
              aria-label="Edit"
              className={`${iconButton} sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100`}
            >
              <PencilIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(todo.id)}
              aria-label="Delete"
              className={`${iconButton} hover:text-alert sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100`}
            >
              <CrossIcon className="size-4" />
            </button>
          </div>
        </>
      )}
    </li>
  )
}
