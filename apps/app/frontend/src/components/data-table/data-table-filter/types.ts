import type { Brand, MaybeArray } from '@repo/utils'

export interface Data {
  id: string
}

export type FilterLabel = Brand<string, 'FilterLabel'>

export type FilterType = 'string' | 'number' | 'boolean' | 'date'

export type DataType = string | number | boolean

export interface UniqueValue<T extends DataType> {
  uniqueValue: T
  sortingValue?: string
}

interface BaseFilterItem {
  label: string
  sortOrder?: 'asc' | 'desc'
}

interface StringFilterItem<D extends Data> extends BaseFilterItem {
  type: Extract<FilterType, 'string'>
  getUniqueValue: (data: D) => MaybeArray<UniqueValue<string>>
}

interface NumberFilterItem<D extends Data> extends BaseFilterItem {
  type: Extract<FilterType, 'number'>
  getUniqueValue: (data: D) => MaybeArray<UniqueValue<number>>
}

interface BooleanFilterItem<D extends Data> extends BaseFilterItem {
  type: Extract<FilterType, 'boolean'>
  valueLabels?: {
    true: string
    false: string
  }
  getUniqueValue: (data: D) => MaybeArray<UniqueValue<boolean>>
}

interface DateFilterItem<D extends Data> extends BaseFilterItem {
  type: Extract<FilterType, 'date'>
  getUniqueValue: (data: D) => MaybeArray<UniqueValue<string>>
}

export type FilterItemInput<D extends Data> =
  | StringFilterItem<D>
  | NumberFilterItem<D>
  | BooleanFilterItem<D>
  | DateFilterItem<D>

export interface FilterItem {
  label: FilterLabel
  sortOrder: 'asc' | 'desc'
  type: FilterType
  getUniqueValue: (data: Data) => MaybeArray<UniqueValue<DataType>>
  booleanValueLabels: {
    true: string
    false: string
  }
}
