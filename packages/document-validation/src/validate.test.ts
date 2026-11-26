import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Validation } from './types.js'
import { collectValidationMessages } from './validate.js'

type TestData = {
  age: number
  country: string
  active: boolean
  birthday: Date
  school: {
    name: string
  }
  tags: string[]
}

const data: TestData = {
  active: true,
  age: 17,
  birthday: new Date('2007-01-01'),
  country: 'Germany',
  school: {
    name: '',
  },
  tags: [],
}

type ValidationWithMessage = Validation<
  TestData,
  { title: string; level?: 'error' | 'warning' }
>

describe('collectValidationMessages', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns messages for matching validations', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'School name is empty',
        when: {
          empty: true,
          path: 'school.name',
        },
      },
      {
        title: 'Student is under age',
        when: {
          lt: 18,
          path: 'age',
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'School name is empty',
      },
      {
        title: 'Student is under age',
      },
    ])
  })

  it('supports eq with typed nested values', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Country is Germany',
        when: {
          eq: 'Germany',
          path: 'country',
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Country is Germany',
      },
    ])
  })

  it('supports lt and gt for numbers', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Age is lower than 18',
        when: {
          lt: 18,
          path: 'age',
        },
      },
      {
        title: 'Age is greater than 16',
        when: {
          gt: 16,
          path: 'age',
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Age is lower than 18',
      },
      {
        title: 'Age is greater than 16',
      },
    ])
  })

  it('supports lt and gt for strings by comparing their length', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Country is longer than 5 characters',
        when: {
          gt: 5,
          path: 'country',
        },
      },
      {
        title: 'Country is shorter than 10 characters',
        when: {
          lt: 10,
          path: 'country',
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Country is longer than 5 characters',
      },
      {
        title: 'Country is shorter than 10 characters',
      },
    ])
  })

  it('supports lt and gt for dates', () => {
    const validations: ValidationWithMessage[] = [
      {
        level: 'warning',
        title: 'Birthday is before 2010',
        when: {
          lt: new Date('2010-01-01'),
          path: 'birthday',
        },
      },
      {
        level: 'warning',
        title: 'Birthday is after 2000',
        when: {
          gt: new Date('2000-01-01'),
          path: 'birthday',
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        level: 'warning',
        title: 'Birthday is before 2010',
      },
      {
        level: 'warning',
        title: 'Birthday is after 2000',
      },
    ])
  })

  it('supports and rules', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Minor student from Germany',
        when: {
          and: [
            {
              lt: 18,
              path: 'age',
            },
            {
              eq: 'Germany',
              path: 'country',
            },
          ],
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Minor student from Germany',
      },
    ])
  })

  it('supports or rules', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Country is France or student is minor',
        when: {
          or: [
            {
              eq: 'France',
              path: 'country',
            },
            {
              lt: 18,
              path: 'age',
            },
          ],
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Country is France or student is minor',
      },
    ])
  })

  it('supports not rules', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Country is not France',
        when: {
          not: {
            eq: 'France',
            path: 'country',
          },
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Country is not France',
      },
    ])
  })

  it('logs an error and ignores boolean lt/gt comparisons at runtime', () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)

    const validations = [
      {
        message: 'active is greater than 0',
        when: {
          gt: 0,
          path: 'active',
        },
      },
    ] as unknown as ValidationWithMessage[]

    expect(collectValidationMessages(data, validations)).toEqual([])
    expect(consoleErrorSpy).toHaveBeenCalledOnce()
  })

  it('does not throw for invalid runtime rules and ignores them', () => {
    const validations = [
      {
        message: 'invalid rule',
        when: null,
      },
      {
        title: 'Invalid AND rule',
        when: {
          and: null,
        },
      },
    ] as unknown as ValidationWithMessage[]

    expect(() => collectValidationMessages(data, validations)).not.toThrow()
    expect(collectValidationMessages(data, validations)).toEqual([])
  })

  it('supports empty arrays', () => {
    const validations: ValidationWithMessage[] = [
      {
        title: 'Tags are empty',
        when: {
          empty: true,
          path: 'tags',
        },
      },
    ]

    expect(collectValidationMessages(data, validations)).toEqual([
      {
        title: 'Tags are empty',
      },
    ])
  })
})
