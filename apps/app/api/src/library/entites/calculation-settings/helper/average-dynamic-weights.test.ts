import { describe, expect, it } from 'vitest'
import type { AssessmentType } from '../../assessment/assessment-type.js'
import type { CalculationConfig } from '../calculation-config.js'
import { calculateConfiguredAverage } from './calculate-average-grade.js'

const cat = (type: AssessmentType) => type

const createConfig = (
  rules: Array<{ minCount: number; klausurPercentage: number }> = [
    { klausurPercentage: 0.25, minCount: 1 },
    { klausurPercentage: 0.4, minCount: 2 },
    { klausurPercentage: 0.5, minCount: 3 },
  ]
): CalculationConfig => ({
  categories: {
    default: {
      displayName: 'Sonstige',
      id: cat('default'),
      locked: true,
      weights: rules.map((rule) => ({
        minCount: rule.minCount,
        weight: 1 - rule.klausurPercentage,
      })),
    },
    klausur: {
      displayName: 'Klausur',
      id: cat('klausur'),
      locked: true,
      weights: rules.map((rule) => ({
        minCount: rule.minCount,
        weight: rule.klausurPercentage,
      })),
    },
  },
  countedAssessmentType: cat('klausur'),
  rounding: { decimalPlaces: 2, method: 'nearest' },
  suffixes: {
    affectCalculation: false,
    allowInput: false,
  },
  weightInputMode: 'percentage',
})

describe('calculateConfiguredAverage – threshold weights', () => {
  it('returns null when there are no grades', () => {
    const result = calculateConfiguredAverage({
      config: createConfig(),
      grades: [],
    })

    expect(result).toBeNull()
  })

  it('returns avg of other grades when only other grades are present', () => {
    const result = calculateConfiguredAverage({
      config: createConfig(),
      grades: [
        { assessmentType: 'default', value: 2 },
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'default', value: 3 },
      ],
    })

    expect(result).toBeCloseTo(2)
  })

  it('returns avg of klausur grades when only klausur grades are present', () => {
    const result = calculateConfiguredAverage({
      config: createConfig(),
      grades: [
        { assessmentType: 'klausur', value: 2 },
        { assessmentType: 'klausur', value: 3 },
      ],
    })

    expect(result).toBeCloseTo(2.5)
  })

  it('applies correct percentage for klausur count = 1', () => {
    const result = calculateConfiguredAverage({
      config: createConfig(),
      grades: [
        { assessmentType: 'klausur', value: 2 },
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'default', value: 2 },
      ],
    })

    expect(result).toBeCloseTo(1.625)
  })

  it('applies higher weight when klausur count reaches next rule', () => {
    const result = calculateConfiguredAverage({
      config: createConfig(),
      grades: [
        { assessmentType: 'klausur', value: 2 },
        { assessmentType: 'klausur', value: 2 },
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'default', value: 2 },
      ],
    })

    expect(result).toBeCloseTo(1.7)
  })

  it('uses highest matching weight rule when klausur count >= 3', () => {
    const result = calculateConfiguredAverage({
      config: createConfig(),
      grades: [
        { assessmentType: 'klausur', value: 2 },
        { assessmentType: 'klausur', value: 3 },
        { assessmentType: 'klausur', value: 2 },
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'default', value: 3 },
        { assessmentType: 'default', value: 1 },
        { assessmentType: 'default', value: 2 },
      ],
    })

    const expected = 2.3333333333 * 0.5 + 1.75 * 0.5

    expect(result).toBeCloseTo(expected, 5)
  })
})
