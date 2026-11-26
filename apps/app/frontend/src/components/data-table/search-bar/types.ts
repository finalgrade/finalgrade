import type { DataType, FilterType } from '../data-table-filter/types.js'

export interface FilterProperty {
  name: string
  label: string
  type: FilterType
  values: Array<{
    value: DataType
  }>
}

export type Operator = '=' | '<>' | '>' | '>=' | '<' | '<=' | '~'

export interface FilterValue {
  property: string
  operator: Operator | null
  value: string | number | null
}

// The operator holds raw user input until the filter is committed
export type FilterValueDraft = Omit<FilterValue, 'operator'> & {
  operator: string | null
}

export type SearchBarValue =
  | { type: 'searchTerm'; searchTerm: string }
  | { type: 'filter'; filter: FilterValue[] }
