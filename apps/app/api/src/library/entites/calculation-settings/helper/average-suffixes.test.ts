import { describe, expect, it } from 'vitest'
import type { AssessmentType } from '../../assessment/assessment-type.js'
import type { CalculationConfig } from '../calculation-config.js'
import { calculateAverageGrade } from './calculate-average-grade.js'

const cat = (name: AssessmentType) => name

const makeConfig = (suffixesAffectCalculation: boolean): CalculationConfig => ({
  categories: {
    default: {
      displayName: 'Sonstige',
      id: cat('default'),
      locked: false,
      weights: [
        {
          minCount: 0,
          weight: 1,
        },
      ],
    },
  },
  countedAssessmentType: cat('default'),
  rounding: { decimalPlaces: 2, method: 'nearest' },
  suffixes: {
    affectCalculation: suffixesAffectCalculation,
    allowInput: true,
  },
  weightInputMode: 'percentage',
})

describe('suffix handling in calculateAverageGrade', () => {
  it('ignores suffixes when allowSuffixes is false', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(false),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: '+',
            type: 'REGULAR',
            value: '2',
          },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('2.00')
  })

  it('applies + suffix as -0.25 when allowSuffixes is true', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(true),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: '+',
            type: 'REGULAR',
            value: '2',
          },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('1.75')
  })

  it('applies - suffix as +0.25 when allowSuffixes is true', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(true),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: '-',
            type: 'REGULAR',
            value: '2',
          },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('2.25')
  })

  it('treats empty suffix as no adjustment', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(true),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: null,
            type: 'REGULAR',
            value: '3',
          },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('3.00')
  })

  it('treats null suffix as no adjustment', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(true),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: null,
            type: 'REGULAR',
            value: '3',
          },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('3.00')
  })

  it('averages multiple grades with mixed suffixes', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(true),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: '+',
            type: 'REGULAR',
            value: '2',
          },
        },
        {
          assessmentType: 'default',
          value: {
            suffix: null,
            type: 'REGULAR',
            value: '2',
          },
        },
        {
          assessmentType: 'default',
          value: {
            suffix: '-',
            type: 'REGULAR',
            value: '2',
          },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('2.00')
  })

  it('excludes grade pushed out of range by suffix', () => {
    const result = calculateAverageGrade({
      bestGrade: 1,
      calculationConfig: makeConfig(true),
      grades: [
        {
          assessmentType: 'default',
          value: {
            suffix: '+',
            type: 'REGULAR',
            value: '1',
          },
        },
        {
          assessmentType: 'default',
          value: { suffix: null, type: 'REGULAR', value: '3' },
        },
      ],
      worstGrade: 6,
    })

    expect(result.asString).toBe('3.00')
  })
})
