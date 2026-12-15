export interface Todo {
  id: string
  text: string
  completed: boolean
  important: boolean
  /** Local calendar date, `YYYY-MM-DD`, or null when there is no due date. */
  dueDate: string | null
  createdAt: number
}

export type Filter = 'all' | 'active' | 'completed'

export type Theme = 'system' | 'light' | 'dark'

/** A deleted todo plus where it sat, so it can be put back. */
export interface Removed {
  todo: Todo
  index: number
}
