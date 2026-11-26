import { ensureArray } from '@repo/utils'
import { compareItems, rankItem } from '@tanstack/match-sorter-utils'
import {
  type FilterFn,
  type SortFn,
  sortFn_alphanumeric,
} from '@tanstack/react-table'

export interface CustomFilterValue {
  filteredIds: string[] | null
  searchTerm: string
}

export const arrHasSome: FilterFn<any, any> = (
  row,
  columnId,
  filterValue: unknown[]
) => {
  const rowValueArray = ensureArray(row.getValue(columnId))
  return rowValueArray.some((rowValue) => filterValue.includes(rowValue))
}

export const customFilter: FilterFn<any, any> = (
  row,
  columnId,
  filterValue: CustomFilterValue,
  addMeta
) => {
  if (filterValue.filteredIds) {
    return filterValue.filteredIds.includes(row.id)
  }

  const itemRank = rankItem(row.getValue(columnId), filterValue.searchTerm)
  addMeta?.({ itemRank } as any)
  return itemRank.passed
}

export const fuzzySort: SortFn<any, any> = (rowA, rowB, columnId) => {
  const metaA = rowA.columnFiltersMeta[columnId] as any
  const metaB = rowB.columnFiltersMeta[columnId] as any

  let dir = 0
  if (metaA && metaB) {
    dir = compareItems(metaA.itemRank, metaB.itemRank)
  }

  return dir === 0 ? sortFn_alphanumeric(rowA, rowB, columnId) : dir
}

declare module '@tanstack/react-table' {
  interface FilterFns {
    arrHasSome: typeof arrHasSome
    custom: typeof customFilter
  }

  interface SortFns {
    fuzzy: typeof fuzzySort
  }
}
