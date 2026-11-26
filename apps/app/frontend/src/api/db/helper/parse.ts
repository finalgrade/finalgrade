import {
  extractSimpleComparisons,
  type LoadSubsetOptions,
} from '@tanstack/react-db'
import { unique } from 'remeda'

type EntityRecord = Record<string, any>

type ArrayifyValues<T> = {
  [K in keyof T]-?: NonNullable<T[K]> extends any[]
    ? NonNullable<T[K]>
    : NonNullable<T[K]>[]
}

export const parseComparsions = <T extends EntityRecord>(
  where: LoadSubsetOptions['where'] | undefined | null
): Partial<ArrayifyValues<T>> => {
  const result: any = {}
  const comparison = extractSimpleComparisons(where)

  comparison.forEach(({ field, value, operator }) => {
    const key = field[0]

    result[key] ??= []

    switch (operator) {
      case 'eq':
        result[key].push(value)
        break
      case 'in':
        result[key].push(...value)
        break
    }
  })

  // Ensure uniqueness and sort the values for consistent query keys
  Object.keys(result).forEach((key) => {
    result[key] = unique(result[key]).sort()
  })

  return result
}
