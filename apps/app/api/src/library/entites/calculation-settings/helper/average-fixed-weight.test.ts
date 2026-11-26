import { describe, expect, it } from 'vitest'
import type { AssessmentType } from '../../assessment/assessment-type.js'
import type { CalculationConfig } from '../calculation-config.js'
import { calculateConfiguredAverage } from './calculate-average-grade.js'

const cat = (name: AssessmentType) => name

const createConfig = (
  categories: Array<{
    type: AssessmentType
    displayName: string
    weight: number
  }>
): CalculationConfig => ({
  categories: categories.reduce(
    (acc, category) => {
      acc[cat(category.type)] = {
        displayName: category.displayName,
        id: cat(category.type),
        locked: false,
        weights: [
          {
            minCount: 0,
            weight: category.weight,
          },
        ],
      }
      return acc
    },
    {} as Record<AssessmentType, any>
  ),
  countedAssessmentType:
    categories.length > 0 ? cat(categories[0].type) : cat('default'),
  rounding: { decimalPlaces: 2, method: 'nearest' },
  suffixes: {
    affectCalculation: false,
    allowInput: false,
  },
  weightInputMode: 'weighted',
})

describe('calculateConfiguredAverage – fixed weights', () => {
  it('returns null when there are no grades', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([
        { displayName: 'Klausur', type: 'klausur', weight: 1 },
      ]),
      grades: [],
    })

    expect(result).toBeNull()
  })

  it('returns plain avg of all grades when categories list is empty', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([]),
      grades: [
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'klausur', value: 3 },
      ],
    })

    expect(result).toBeCloseTo(2)
  })

  it('returns null when no grade matches any category', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([
        { displayName: 'Klausur', type: 'klausur', weight: 1 },
      ]),
      grades: [{ assessmentType: 'default', value: 2 }],
    })

    expect(result).toBeNull()
  })

  it('normalizes integer weights into proportional shares', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([
        { displayName: 'Klausur', type: 'klausur', weight: 1 },
        { displayName: 'Hausaufgabe', type: 'default', weight: 2 },
        { displayName: 'Mitarbeit', type: 'participation', weight: 4 },
      ]),
      grades: [
        { assessmentType: 'klausur', value: 1 },
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'participation', value: 4 },
      ],
    })

    expect(result).toBeCloseTo(19 / 7, 5)
  })

  it('re-normalizes over active categories when some have no grades', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([
        { displayName: 'Klausur', type: 'klausur', weight: 1 },
        { displayName: 'Hausaufgabe', type: 'default', weight: 2 },
        { displayName: 'Mitarbeit', type: 'participation', weight: 4 },
      ]),
      grades: [
        { assessmentType: 'klausur', value: 1 },
        { assessmentType: 'default', value: 4 },
      ],
    })

    expect(result).toBeCloseTo(3)
  })

  it('averages multiple grades per category before weighting', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([
        { displayName: 'Klausur', type: 'klausur', weight: 1 },
        { displayName: 'Mitarbeit', type: 'participation', weight: 2 },
      ]),
      grades: [
        { assessmentType: 'klausur', value: 1 },
        { assessmentType: 'klausur', value: 3 },
        { assessmentType: 'participation', value: 2 },
        { assessmentType: 'participation', value: 4 },
      ],
    })

    expect(result).toBeCloseTo(8 / 3, 5)
  })

  it('use default as fallback for unknown assessment types', () => {
    const result = calculateConfiguredAverage({
      config: createConfig([
        { displayName: 'sonstige', type: 'default', weight: 1 },
        { displayName: 'Klausur', type: 'klausur', weight: 2 },
      ]),
      grades: [
        { assessmentType: 'default', value: 2 },
        { assessmentType: 'unknown' as any, value: 4 },
      ],
    })

    expect(result).toBeCloseTo(3)
  })
})
