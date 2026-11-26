import type { SortingState } from '@tanstack/react-table'
import { useState } from 'react'
import type { FilterValue } from '../../search-bar/types.js'

interface TableState {
  sorting: SortingState
  onSortingChange: (sorting: SortingState) => void
  filterValues: FilterValue[]
  onFilterChange: (filterValues: FilterValue[]) => void
}

export const useTableState = (): TableState => {
  const [sorting, setSorting] = useState<SortingState>([])
  const [filterValues, setFilterValues] = useState<FilterValue[]>([])

  return {
    filterValues,
    onFilterChange: setFilterValues,
    onSortingChange: setSorting,
    sorting,
  }
}
