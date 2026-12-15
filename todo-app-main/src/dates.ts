const pad = (n: number) => String(n).padStart(2, '0')

/** Today as a local `YYYY-MM-DD` string. */
export function todayKey(date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** "Today", "Tomorrow", "Yesterday", or a short date such as "Dec 18". */
export function formatDue(key: string, today: string): string {
  const days = Math.round((parseKey(key).getTime() - parseKey(today).getTime()) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  const date = parseKey(key)
  const sameYear = date.getFullYear() === parseKey(today).getFullYear()
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export function formatLongDate(date = new Date()): string {
  return date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
}
