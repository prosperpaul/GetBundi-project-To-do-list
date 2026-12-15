import { useEffect, useState } from 'react'
import type { Filter } from '../types'

function fromHash(): Filter {
  const value = window.location.hash.replace(/^#\/?/, '')
  return value === 'active' || value === 'completed' ? value : 'all'
}

/** The current filter lives in the URL (`#/active`), so it survives reloads and can be linked. */
export function useHashFilter(): Filter {
  const [filter, setFilter] = useState<Filter>(fromHash)

  useEffect(() => {
    const onChange = () => setFilter(fromHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return filter
}

export const filterHref = (filter: Filter) => (filter === 'all' ? '#/' : `#/${filter}`)
