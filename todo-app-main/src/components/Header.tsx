import type { Theme } from '../types'

const NEXT: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' }
const LABEL: Record<Theme, string> = { system: 'Auto', light: 'Light', dark: 'Dark' }

interface Props {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

export function Header({ theme, onThemeChange }: Props) {
  return (
    <header className="flex items-center justify-between gap-4 py-4">
      <a href="#/" className="inline-flex min-h-11 items-center text-2xl font-semibold tracking-tight">
        todo<span aria-hidden="true">.</span>
      </a>
      <button
        type="button"
        onClick={() => onThemeChange(NEXT[theme])}
        className="inline-flex min-h-11 items-center gap-2 px-3 font-medium underline-offset-4 hover:underline"
        aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[NEXT[theme]]}`}
      >
        <span aria-hidden="true" className="inline-block size-3 rounded-full border-2 border-ink bg-[linear-gradient(90deg,var(--ink)_50%,transparent_50%)]" />
        {LABEL[theme]}
      </button>
    </header>
  )
}
