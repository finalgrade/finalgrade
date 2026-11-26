import type { NestedKeyOf } from '@repo/utils'
import { prop } from 'remeda'
import type {
  AndRule,
  Data,
  FieldRule,
  NotRule,
  OrRule,
  Validation,
} from './types.js'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isDate = (value: unknown): value is Date =>
  value instanceof Date && !Number.isNaN(value.getTime())

const getNestedValue = <T extends Data>(
  data: T,
  path: NestedKeyOf<T>
): unknown =>
  String(path)
    .split('.')
    .reduce<unknown>(
      (current, key) => (isRecord(current) ? prop(current, key) : undefined),
      data
    )

const isEmptyValue = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return true
  }
  if (typeof value === 'string') {
    return value.trim().length === 0
  }
  if (Array.isArray(value)) {
    return value.length === 0
  }
  if (isDate(value)) {
    return false
  }
  if (isRecord(value)) {
    return Object.keys(value).length === 0
  }

  return false
}

const isEqual = (actual: unknown, expected: unknown): boolean => {
  if (isDate(actual) && isDate(expected)) {
    return actual.getTime() === expected.getTime()
  }

  return Object.is(actual, expected)
}

const compare = (
  actual: unknown,
  expected: unknown,
  operator: 'lt' | 'gt',
  path: string
): boolean => {
  if (typeof actual === 'boolean') {
    console.error(
      `Validation comparison error: "${operator}" is not supported for boolean value at path "${path}".`
    )

    return false
  }

  if (typeof actual === 'number' && typeof expected === 'number') {
    return operator === 'lt' ? actual < expected : actual > expected
  }

  if (typeof actual === 'string' && typeof expected === 'number') {
    return operator === 'lt'
      ? actual.length < expected
      : actual.length > expected
  }

  if (isDate(actual) && isDate(expected)) {
    return operator === 'lt'
      ? actual.getTime() < expected.getTime()
      : actual.getTime() > expected.getTime()
  }

  return false
}

const hasKey = <TKey extends string>(
  value: unknown,
  key: TKey
): value is Record<TKey, unknown> => isRecord(value) && key in value

const isFieldRule = <T extends Data>(rule: unknown): rule is FieldRule<T> =>
  hasKey(rule, 'path') && typeof rule.path === 'string'

const isAndRule = <T extends Data>(rule: unknown): rule is AndRule<T> =>
  hasKey(rule, 'and') && Array.isArray(rule.and)

const isOrRule = <T extends Data>(rule: unknown): rule is OrRule<T> =>
  hasKey(rule, 'or') && Array.isArray(rule.or)

const isNotRule = <T extends Data>(rule: unknown): rule is NotRule<T> =>
  hasKey(rule, 'not')

const evaluateFieldRule = <T extends Data>(
  data: T,
  rule: FieldRule<T>
): boolean => {
  const value = getNestedValue(data, rule.path)

  const checks = [
    rule.eq === undefined ? true : isEqual(value, rule.eq),
    rule.empty === undefined ? true : isEmptyValue(value) === rule.empty,
    rule.lt === undefined
      ? true
      : compare(value, rule.lt, 'lt', String(rule.path)),
    rule.gt === undefined
      ? true
      : compare(value, rule.gt, 'gt', String(rule.path)),
  ]

  return checks.every(Boolean)
}

const evaluateRule = <T extends Data>(data: T, rule: unknown): boolean => {
  try {
    if (isFieldRule<T>(rule)) {
      return evaluateFieldRule(data, rule)
    }

    if (isAndRule<T>(rule)) {
      return rule.and.every((childRule) => evaluateRule(data, childRule))
    }

    if (isOrRule<T>(rule)) {
      return rule.or.some((childRule) => evaluateRule(data, childRule))
    }

    if (isNotRule<T>(rule)) {
      return !evaluateRule(data, rule.not)
    }

    return false
  } catch {
    return false
  }
}

export const collectValidationMessages = <
  T extends Data,
  O extends Record<string, unknown>,
>(
  data: T,
  validations: Validation<T, O>[]
): Array<Omit<O, 'when'>> =>
  validations
    .filter((validation) => evaluateRule(data, validation.when))
    .map((validation) => {
      const { when, ...rest } = validation
      return rest
    })
