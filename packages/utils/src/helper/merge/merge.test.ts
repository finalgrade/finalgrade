import { describe, expect, it } from 'vitest'
import { mergeDefaults } from './index.js'

describe('merge', () => {
  it('should merge two nested objects', () => {
    const obj1 = {
      classGroup: {
        gradeLevel: 10,
        name: 'A',
      },
      name: 'Alice',
    }

    const obj2 = {
      classGroup: {
        gradeLevel: 11,
        name: 'A',
      },
      name: 'Alice',
    }

    const result = mergeDefaults(obj1, obj2)

    expect(result).toEqual({
      classGroup: { gradeLevel: 11, name: 'A' },
      name: 'Alice',
    })
  })

  it('should not merge arrays', () => {
    const obj1 = {
      name: 'Alice',
      subjects: ['Math', 'Science'],
    }

    const obj2 = {
      name: 'Alice',
      subjects: ['History', 'Art'],
    }

    const result = mergeDefaults(obj1, obj2)

    expect(result).toEqual({
      name: 'Alice',
      subjects: ['History', 'Art'],
    })
  })

  it('should merge undefined values', () => {
    const obj1 = {
      age: undefined,
      gender: 'female',
      name: 'Alice',
    }

    const obj2 = {
      age: 25,
      gender: undefined,
      name: 'Alice',
    }

    const result = mergeDefaults(obj1, obj2)

    expect(result).toEqual({
      age: 25,
      gender: 'female',
      name: 'Alice',
    })
  })

  it('it should override null values', () => {
    const obj1 = {
      age: 25,
      name: 'Alice',
    }

    const obj2 = {
      age: null,
      name: 'Alice',
    }

    const result = mergeDefaults(obj1, obj2)

    expect(result).toEqual({
      age: null,
      name: 'Alice',
    })
  })
})
