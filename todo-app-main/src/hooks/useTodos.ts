import { useEffect, useReducer } from 'react'
import type { Removed, Todo } from '../types'

const STORAGE_KEY = 'todo-app.todos.v1'

export type Action =
  | { type: 'add'; text: string; dueDate: string | null }
  | { type: 'toggle'; id: string }
  | { type: 'update'; id: string; patch: Partial<Pick<Todo, 'text' | 'dueDate' | 'important'>> }
  | { type: 'remove'; ids: string[] }
  | { type: 'restore'; items: Removed[] }
  | { type: 'toggleAll'; completed: boolean }
  | { type: 'move'; id: string; overId: string }

function reducer(todos: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case 'add': {
      const text = action.text.trim()
      if (!text) return todos
      return [
        {
          id: crypto.randomUUID(),
          text,
          completed: false,
          important: false,
          dueDate: action.dueDate,
          createdAt: Date.now(),
        },
        ...todos,
      ]
    }
    case 'toggle':
      return todos.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t))
    case 'update':
      return todos.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t))
    case 'remove': {
      const ids = new Set(action.ids)
      return todos.filter((t) => !ids.has(t.id))
    }
    case 'restore': {
      const next = [...todos]
      for (const { todo, index } of [...action.items].sort((a, b) => a.index - b.index)) {
        if (next.some((t) => t.id === todo.id)) continue
        next.splice(Math.min(index, next.length), 0, todo)
      }
      return next
    }
    case 'toggleAll':
      return todos.map((t) => ({ ...t, completed: action.completed }))
    case 'move': {
      const from = todos.findIndex((t) => t.id === action.id)
      const to = todos.findIndex((t) => t.id === action.overId)
      if (from < 0 || to < 0 || from === to) return todos
      const next = [...todos]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    }
  }
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false
  const t = value as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    typeof t.text === 'string' &&
    typeof t.completed === 'boolean' &&
    typeof t.important === 'boolean' &&
    (t.dueDate === null || typeof t.dueDate === 'string') &&
    typeof t.createdAt === 'number'
  )
}

const SAMPLE: Array<[string, boolean]> = [
  ['Drag the number on the left to reorder', false],
  ['Double-click a task to edit it', false],
  ['Star what matters most', false],
  ['Open the app', true],
]

function load(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return SAMPLE.map(([text, completed], i) => ({
        id: crypto.randomUUID(),
        text,
        completed,
        important: false,
        dueDate: null,
        createdAt: Date.now() - i,
      }))
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isTodo) : []
  } catch {
    return []
  }
}

export function useTodos() {
  const [todos, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      // Storage full or blocked (private mode): the app still works for this session.
    }
  }, [todos])

  return { todos, dispatch }
}
