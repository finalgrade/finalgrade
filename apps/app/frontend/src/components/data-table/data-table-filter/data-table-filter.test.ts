import { describe, expect, it } from 'vitest'
import { createDataTableFilterItems, DataTableFilter } from './index.js'

interface TestData {
  id: string
  name: string
  age: number
  active: boolean
  enrolledAt: string
}

const data: TestData[] = [
  {
    active: true,
    age: 17,
    enrolledAt: '2024-01-10T00:00:00.000Z',
    id: '1',
    name: 'Alice',
  },
  {
    active: false,
    age: 19,
    enrolledAt: '2024-02-15T00:00:00.000Z',
    id: '2',
    name: 'Bob',
  },
  {
    active: true,
    age: 21,
    enrolledAt: '2024-03-20T00:00:00.000Z',
    id: '3',
    name: 'Alicia',
  },
]

const filter = new DataTableFilter(
  createDataTableFilterItems<TestData>([
    {
      getUniqueValue: (entry) => ({
        uniqueValue: entry.name,
      }),
      label: 'name',
      type: 'string',
    },
    {
      getUniqueValue: (entry) => ({
        uniqueValue: entry.age,
      }),
      label: 'age',
      type: 'number',
    },
    {
      getUniqueValue: (entry) => ({
        uniqueValue: entry.active,
      }),
      label: 'active',
      type: 'boolean',
    },
    {
      getUniqueValue: (entry) => ({
        uniqueValue: entry.enrolledAt,
      }),
      label: 'enrolledAt',
      type: 'date',
    },
  ]),
  data
)

describe('DataTableFilter', () => {
  it('ignores inactive filters when calculating intersections', () => {
    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: null,
          property: 'name',
          value: null,
        },
        {
          operator: '=',
          property: 'active',
          value: 'true',
        },
      ])
    ).toEqual(['1', '3'])
  })

  it('supports equality and inequality for boolean and date values', () => {
    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '=',
          property: 'active',
          value: 'true',
        },
      ])
    ).toEqual(['1', '3'])

    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '<>',
          property: 'enrolledAt',
          value: '2024-02-15T00:00:00.000Z',
        },
      ])
    ).toEqual(['1', '3'])
  })

  it('supports numeric and date comparisons', () => {
    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '>=',
          property: 'age',
          value: 19,
        },
      ])
    ).toEqual(['2', '3'])

    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '<',
          property: 'enrolledAt',
          value: '2024-03-01T00:00:00.000Z',
        },
      ])
    ).toEqual(['1', '2'])
  })

  it('supports case-insensitive contains queries for string values', () => {
    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '~',
          property: 'name',
          value: 'ali',
        },
      ])
    ).toEqual(['1', '3'])
  })

  it('intersects results across multiple active filters', () => {
    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '~',
          property: 'name',
          value: 'ali',
        },
        {
          operator: '>',
          property: 'age',
          value: 18,
        },
      ])
    ).toEqual(['3'])
  })

  it('intersects results across multiple active filters', () => {
    expect(
      filter.getEntityIdsForFilterValue([
        {
          operator: '=',
          property: 'name',
          value: 'Alice',
        },
        {
          operator: '~',
          property: 'name',
          value: 'bob',
        },
      ])
    ).toEqual(['1', '2'])
  })
})
