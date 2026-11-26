import type { NestedKeyOf, NestedValueOf } from '@repo/utils'

export type Data = Record<string, any>

export type Validation<
  T extends Data,
  O extends Record<string, unknown> = Record<string, unknown>,
> = {
  when: ValidationRule<T>
} & O

type FieldPath<T extends Data> = NestedKeyOf<T>

type FieldValue<T extends Data, P extends FieldPath<T>> = NestedValueOf<T, P>

type ComparableInput<TValue> = TValue extends number
  ? number
  : TValue extends string
    ? number
    : TValue extends Date
      ? Date
      : never

type SupportsComparison<TValue> = [ComparableInput<TValue>] extends [never]
  ? false
  : true

type EqualityRule<TValue> = {
  eq?: TValue
}

type EmptyRule = {
  empty?: boolean
}

type ComparisonRule<TValue> =
  SupportsComparison<TValue> extends true
    ? {
        lt?: ComparableInput<TValue>
        gt?: ComparableInput<TValue>
      }
    : {
        lt?: never
        gt?: never
      }

type PathRule<T extends Data, P extends FieldPath<T>> = {
  path: P
} & EqualityRule<FieldValue<T, P>> &
  EmptyRule &
  ComparisonRule<FieldValue<T, P>>

export type FieldRule<T extends Data> = {
  [P in FieldPath<T>]: PathRule<T, P>
}[FieldPath<T>]

export type AndRule<T extends Data> = {
  and: ValidationRule<T>[]
}

export type OrRule<T extends Data> = {
  or: ValidationRule<T>[]
}

export type NotRule<T extends Data> = {
  not: ValidationRule<T>
}

export type ValidationRule<T extends Data> =
  | FieldRule<T>
  | AndRule<T>
  | OrRule<T>
  | NotRule<T>
