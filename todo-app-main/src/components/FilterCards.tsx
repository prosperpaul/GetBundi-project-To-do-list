import { filterHref } from '../hooks/useHashFilter'
import type { Filter } from '../types'
import { ArrowIcon } from './icons'

const CARDS: Array<{ filter: Filter; label: string }> = [
  { filter: 'all', label: 'Everything' },
  { filter: 'active', label: 'To do' },
  { filter: 'completed', label: 'Done' },
]

interface Props {
  current: Filter
  counts: Record<Filter, number>
}

export function FilterCards({ current, counts }: Props) {
  const progress = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100)

  return (
    <div>
      <nav aria-label="Filter tasks" className="grid grid-cols-3 gap-2 sm:gap-4">
        {CARDS.map(({ filter, label }) => {
          const active = filter === current
          return (
            <a
              key={filter}
              href={filterHref(filter)}
              aria-current={active ? 'page' : undefined}
              className={`group relative border-2 border-ink p-3 transition-colors duration-200 sm:p-5 ${
                active ? 'bg-ink text-paper' : 'hover:bg-paper-2'
              }`}
            >
              <span className="block text-3xl leading-none font-semibold tabular-nums sm:text-5xl">
                {counts[filter]}
              </span>
              <span className="mt-2 block text-sm font-medium sm:text-base">{label}</span>
              <ArrowIcon className="absolute top-3 right-3 size-3.5 transition-transform duration-300 ease-soft group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:top-5 sm:right-5" />
            </a>
          )
        })}
      </nav>

      <div className="mt-5 flex items-center gap-4">
        <div
          role="progressbar"
          aria-label="Tasks done"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 flex-1 bg-paper-2"
        >
          <div className="h-full bg-ink transition-[width] duration-500 ease-soft" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm text-ink-2">
          <span className="tabular-nums">{progress}%</span> done
        </span>
      </div>
    </div>
  )
}
