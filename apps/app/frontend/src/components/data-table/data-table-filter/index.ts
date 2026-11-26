import { ensureArray, intersection } from '@repo/utils'
import { unique } from 'remeda'
import { isOperator } from '../search-bar/helper.js'
import type { FilterProperty, FilterValue } from '../search-bar/types.js'
import type {
  Data,
  DataType,
  FilterItem,
  FilterItemInput,
  FilterLabel,
  FilterType,
  UniqueValue,
} from './types.js'

export const createDataTableFilterItems = <D extends Data>(
  items: FilterItemInput<D>[]
): FilterItemInput<D>[] => {
  return items
}

export interface DataTableFilterProps<D extends Data> {
  items: FilterItemInput<D>[]
}

type IndexedValue<D extends Data> = {
  rawValue: DataType
  ids: Set<D['id']>
}

type ActiveFilterValue = FilterValue & {
  operator: NonNullable<FilterValue['operator']>
  value: NonNullable<FilterValue['value']>
}

type NormalizedValue = string | number | boolean

const defaultBooleanValueLabels = {
  false: 'False',
  true: 'True',
}

export class DataTableFilter<D extends Data> {
  private items: Record<FilterLabel, FilterItem>
  private index: Map<FilterLabel, Map<string, IndexedValue<D>>> = new Map()
  private uniqueValuesCache: Map<FilterLabel, UniqueValue<DataType>[]> =
    new Map()

  private cachesInitialized = false

  public constructor(
    items: FilterItemInput<D>[],
    private data: D[]
  ) {
    this.items = items.reduce(
      (acc, item) => {
        const filterLabel = item.label as FilterLabel

        if (acc[filterLabel]) {
          console.warn(
            `Duplicate filter label "${filterLabel}" found. Filter labels should be unique.`
          )
        }

        acc[filterLabel] = {
          booleanValueLabels:
            item.type === 'boolean'
              ? {
                  false:
                    item.valueLabels?.false ?? defaultBooleanValueLabels.false,
                  true:
                    item.valueLabels?.true ?? defaultBooleanValueLabels.true,
                }
              : {
                  false: '',
                  true: '',
                },
          getUniqueValue: item.getUniqueValue as any,
          label: filterLabel,
          sortOrder: item.sortOrder ?? 'asc',
          type: item.type,
        }
        return acc
      },
      {} as Record<FilterLabel, FilterItem>
    )
    this.data = data

    this.initializeFilterCachesIfNeeded()
  }

  private initializeFilterCachesIfNeeded() {
    if (this.cachesInitialized) {
      return
    }

    this.index = new Map()
    this.uniqueValuesCache = new Map()

    Object.values(this.items).forEach((item) => {
      const filterLabel = item.label
      const valueMap = new Map<string, IndexedValue<D>>()
      const uniqueValuesMap = new Map<string, UniqueValue<DataType>>()

      this.data.forEach((d) => {
        const uniqueValues = ensureArray(item.getUniqueValue(d))

        uniqueValues.forEach((uv) => {
          const uniqueValueKey = this.getValueKey(uv.uniqueValue, item.type)

          if (uniqueValueKey === null) {
            return
          }

          const indexedValue = valueMap.get(uniqueValueKey)

          if (indexedValue) {
            indexedValue.ids.add(d.id)
          } else {
            valueMap.set(uniqueValueKey, {
              ids: new Set<D['id']>([d.id]),
              rawValue: uv.uniqueValue,
            })
          }

          if (!uniqueValuesMap.has(uniqueValueKey)) {
            uniqueValuesMap.set(uniqueValueKey, {
              uniqueValue: uv.uniqueValue,
            })
          }
        })
      })

      this.uniqueValuesCache.set(
        filterLabel,
        Array.from(uniqueValuesMap.values())
      )
      this.index.set(filterLabel, valueMap)
    })

    this.cachesInitialized = true
  }

  public getFilterProperties(): FilterProperty[] {
    this.initializeFilterCachesIfNeeded()

    return Object.values(this.items).map((item) => {
      const values =
        item.type === 'boolean'
          ? [
              {
                sortingValue: 'true',
                value: item.booleanValueLabels.true,
              },
              {
                sortingValue: 'false',
                value: item.booleanValueLabels.false,
              },
            ]
          : this.uniqueValuesCache.get(item.label)?.map((uv) => ({
              sortingValue: uv.sortingValue,
              value: uv.uniqueValue,
            })) || []

      return {
        label: item.label,
        name: item.label,
        type: item.type,
        values: values.sort((a, b) => {
          const aValue =
            a.sortingValue === undefined
              ? this.normalizeValueByType(a.value, item.type)
              : a.sortingValue
          const bValue =
            b.sortingValue === undefined
              ? this.normalizeValueByType(b.value, item.type)
              : b.sortingValue

          if (aValue === null || bValue === null) {
            return 0
          }

          if (typeof aValue === 'string' && typeof bValue === 'string') {
            if (item.sortOrder === 'asc') {
              return aValue.localeCompare(bValue)
            }
            return bValue.localeCompare(aValue)
          }

          if (typeof aValue === 'number' && typeof bValue === 'number') {
            return item.sortOrder === 'asc' ? aValue - bValue : bValue - aValue
          }

          if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
            return item.sortOrder === 'asc'
              ? Number(aValue) - Number(bValue)
              : Number(bValue) - Number(aValue)
          }

          return 0
        }),
      }
    })
  }

  public getEntityIdsForFilterValue(
    filterValue: FilterValue[]
  ): string[] | null {
    this.initializeFilterCachesIfNeeded()

    const activeFilters = filterValue.flatMap((filter): ActiveFilterValue[] => {
      const normalizedValue =
        filter.value === null
          ? null
          : typeof filter.value === 'string'
            ? filter.value.trim()
            : filter.value

      if (!isOperator(filter.operator) || normalizedValue === null) {
        return []
      }

      if (normalizedValue === '') {
        return []
      }

      return [{ ...filter, operator: filter.operator, value: normalizedValue }]
    })

    if (activeFilters.length === 0) {
      return null
    }

    const activeFiltersByProperty = new Map<string, ActiveFilterValue[]>()

    activeFilters.forEach((filter) => {
      activeFiltersByProperty.getOrInsert(filter.property, []).push(filter)
    })

    const relatedIds = Array.from(activeFiltersByProperty.values()).map(
      (filters) => {
        const ids = filters.flatMap((filter) => this.getIdsForFilter(filter))
        return unique(ids)
      }
    )

    const idsInBothFilters = unique(intersection(...relatedIds))

    return Array.from(new Set(idsInBothFilters))
  }

  private getValueKey(
    value: FilterValue['value'] | DataType,
    type: FilterType
  ): string | null {
    const normalizedValue = this.normalizeValueByType(value, type)

    if (normalizedValue === null) {
      return null
    }

    return `${type}:${String(normalizedValue)}`
  }

  private getIdsForFilter(filter: ActiveFilterValue): string[] {
    const filterLabel = filter.property as FilterLabel
    const filterItem = this.items[filterLabel]

    if (!filterItem) {
      return []
    }

    const filterType = filterItem.type
    const value =
      filterItem.type === 'boolean'
        ? filter.value === filterItem.booleanValueLabels.true
          ? true
          : filter.value === filterItem.booleanValueLabels.false
            ? false
            : filter.value
        : filter.value

    switch (filter.operator) {
      case '=':
        return this.getEqualIds(filterLabel, filterType, value)
      case '<>':
        return this.getNotEqualIds(filterLabel, filterType, value)
      case '~':
        return this.getContainsIds(filterLabel, filterType, value)
      case '>':
      case '>=':
      case '<':
      case '<=':
        return this.getComparisonIds(
          filterLabel,
          filterType,
          filter.operator,
          value
        )
      default:
        return []
    }
  }

  private getEqualIds(
    filterLabel: FilterLabel,
    filterType: FilterType,
    value: string | number | boolean
  ): string[] {
    const matches = new Set<string>()
    const propertyIndex = this.index.get(filterLabel)
    const valueKey = this.getValueKey(value, filterType)

    if (valueKey === null) {
      return []
    }

    propertyIndex?.get(valueKey)?.ids.forEach((id) => {
      matches.add(id)
    })

    return Array.from(matches)
  }

  private getNotEqualIds(
    filterLabel: FilterLabel,
    filterType: FilterType,
    value: string | number | boolean
  ): string[] {
    const matches = new Set<string>()
    const propertyIndex = this.index.get(filterLabel)
    const valueKey = this.getValueKey(value, filterType)

    propertyIndex?.forEach((indexedValue) => {
      indexedValue.ids.forEach((id) => {
        matches.add(id)
      })
    })

    if (valueKey === null) {
      return Array.from(matches)
    }

    propertyIndex?.get(valueKey)?.ids.forEach((id) => {
      matches.delete(id)
    })

    return Array.from(matches)
  }

  private getContainsIds(
    filterLabel: FilterLabel,
    filterType: FilterType,
    value: string | number | boolean
  ): string[] {
    const normalizedFilterValue = this.normalizeValueByType(value, filterType)

    if (
      normalizedFilterValue === null ||
      typeof normalizedFilterValue === 'boolean'
    ) {
      return []
    }

    const searchTerm = normalizedFilterValue.toString().toLocaleLowerCase()
    const matches = new Set<string>()

    this.index.get(filterLabel)?.forEach((indexedValue) => {
      const normalizedValue = this.normalizeValueByType(
        indexedValue.rawValue,
        filterType
      )

      if (typeof normalizedValue === 'boolean' || !normalizedValue) {
        return
      }

      const isMatch = normalizedValue
        .toString()
        .toLocaleLowerCase()
        .includes(searchTerm)

      if (!isMatch) {
        return
      }

      indexedValue.ids.forEach((id) => {
        matches.add(id)
      })
    })

    return Array.from(matches)
  }

  private getComparisonIds(
    filterLabel: FilterLabel,
    filterType: FilterType,
    operator: '>' | '>=' | '<' | '<=',
    value: string | number | boolean
  ): string[] {
    const normalizedFilterValue = this.normalizeValueByType(value, filterType)

    if (normalizedFilterValue === null) {
      return []
    }

    const matches = new Set<string>()

    this.index.get(filterLabel)?.forEach((indexedValue) => {
      const normalizedIndexedValue = this.normalizeValueByType(
        indexedValue.rawValue,
        filterType
      )

      if (normalizedIndexedValue === null) {
        return
      }

      const comparison = this.compareDataValues(
        normalizedIndexedValue,
        normalizedFilterValue,
        filterType
      )

      if (comparison === null) {
        return
      }

      const isMatch = (() => {
        switch (operator) {
          case '>':
            return comparison > 0
          case '>=':
            return comparison >= 0
          case '<':
            return comparison < 0
          case '<=':
            return comparison <= 0
          default:
            return false
        }
      })()

      if (!isMatch) {
        return
      }

      indexedValue.ids.forEach((id) => {
        matches.add(id)
      })
    })

    return Array.from(matches)
  }

  private normalizeValueByType(
    value: FilterValue['value'] | DataType,
    type: FilterType
  ): NormalizedValue | null {
    if (value === null) {
      return null
    }

    switch (type) {
      case 'string':
        return String(value)
      case 'number': {
        if (typeof value === 'boolean') {
          return null
        }

        const normalizedNumber = Number(value)

        return Number.isFinite(normalizedNumber) ? normalizedNumber : null
      }
      case 'boolean':
        if (typeof value === 'boolean') {
          return value
        }

        if (value === 'true') {
          return true
        }

        if (value === 'false') {
          return false
        }

        return null
      case 'date': {
        if (typeof value === 'boolean') {
          return null
        }

        const parsedDate = new Date(String(value))

        if (Number.isNaN(parsedDate.getTime())) {
          return null
        }

        return parsedDate.getTime()
      }
      default:
        return null
    }
  }

  private compareDataValues(
    left: NormalizedValue,
    right: NormalizedValue,
    type: FilterType
  ): number | null {
    switch (type) {
      case 'number':
      case 'date':
        return typeof left === 'number' && typeof right === 'number'
          ? left - right
          : null
      case 'string':
        return typeof left === 'string' && typeof right === 'string'
          ? left.localeCompare(right)
          : null
      case 'boolean':
        return typeof left === 'boolean' && typeof right === 'boolean'
          ? Number(left) - Number(right)
          : null
      default:
        return null
    }
  }
}
