import type { DataType } from '../data-table-filter/types.js'
import type { FilterProperty, Operator } from './types.js'

export const getDefaultValueByFilterType = (type: FilterProperty['type']) => {
  switch (type) {
    case 'string':
      return ''
    case 'number':
      return 0
    case 'boolean':
      return ''
    case 'date':
      return new Date().toISOString()
    default:
      return ''
  }
}

export const setCursorToEnd = (input?: HTMLInputElement | null) => {
  if (!input) {
    return
  }
  const length = input.value.length
  input.setSelectionRange(length, length)
}

export const OPERATORS: Record<Operator, string> = {
  '<': 'Kleiner als',
  '<=': 'Kleiner oder gleich',
  '<>': 'Ist ungleich',
  '=': 'Ist gleich',
  '>': 'Größer als',
  '>=': 'Größer oder gleich',
  '~': 'Enthält',
}

export const isOperator = (value: string | null): value is Operator =>
  value !== null && Object.keys(OPERATORS).includes(value)

export const getOperatorsByDataType = (
  type: FilterProperty['type']
): Array<{
  label: string
  value: Operator
}> => {
  const operators: Operator[] = []

  if (type === 'string') {
    operators.push('=', '<>', '~')
  } else if (type === 'number' || type === 'date') {
    operators.push('=', '<>', '>', '>=', '<', '<=')
  } else if (type === 'boolean') {
    operators.push('=', '<>')
  }

  return operators.map((operator) => ({
    label: OPERATORS[operator],
    value: operator,
  }))
}

export const parseValueByDataType = (
  value: DataType | null,
  type: FilterProperty['type']
): DataType | null => {
  if (value === null) {
    return null
  }

  switch (type) {
    case 'string':
      return String(value)
    case 'number':
      return Number(value)
    case 'boolean':
      return String(value)
    case 'date':
      if (typeof value === 'boolean') {
        return null
      }
      return new Date(value).toISOString()
    default:
      return value
  }
}
