import type { SortingState } from '@tanstack/react-table'
import z from 'zod'
import type {
  FilterValue,
  SearchBarValue,
} from '@/components/data-table/search-bar/types.js'

export const FilterSchema = z.object({
  operator: z
    .enum([
      '=',
      '<>',
      '>',
      '>=',
      '<',
      '<=',
      '~',
    ] satisfies FilterValue['operator'][])
    .nullable()
    .catch('='),
  property: z.string(),
  value: z.string().or(z.number()).nullable(),
})

export type TableSearchParams = {
  sort?: SortingState
} & {
  filter?: z.infer<typeof FilterSchema>[]
  searchTerm?: string
}

export const searchParamsToSearchBarValue = (
  params: TableSearchParams
): SearchBarValue => {
  if (params.filter && params.filter.length > 0) {
    return { filter: params.filter, type: 'filter' }
  }
  return { searchTerm: params.searchTerm ?? '', type: 'searchTerm' }
}

export const searchBarValueToSearchParams = (
  value: SearchBarValue
): Pick<TableSearchParams, 'filter' | 'searchTerm'> => {
  if (value.type === 'filter') {
    return { filter: value.filter, searchTerm: undefined }
  }
  return { filter: undefined, searchTerm: value.searchTerm }
}

export const parseTableSearchParams = (
  search: Record<string, unknown>
): TableSearchParams => {
  const filters = FilterSchema.array()
    .optional()
    .transform((val) => {
      if (!val || val.length === 0) {
        return undefined
      }
      return val
    })
    .parse(search.filter)

  const sort = (search.sort || []) as SortingState
  const searchTerm = search.searchTerm ?? undefined

  return {
    filter: filters && filters.length > 0 ? filters : undefined,
    searchTerm: searchTerm ? String(searchTerm) : undefined,
    sort: sort.length > 0 ? sort : undefined,
  }
}
