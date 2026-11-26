import type { NestedKeyOf } from '@repo/utils'
import { matchSorter } from 'match-sorter'
import { useMemo } from 'react'

export const useMatchSorter = <T extends Record<string, any>>({
  items,
  keys,
  searchTerm,
}: {
  items: T[]
  keys: NestedKeyOf<T>[]
  searchTerm: string
}): T[] => {
  return useMemo(() => {
    if (!searchTerm) {
      return items
    }

    return matchSorter(items, searchTerm, { keys: keys as string[] })
  }, [items, searchTerm, keys])
}
