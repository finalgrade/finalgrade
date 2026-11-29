import {
  type AssessmentType,
  AssessmentTypeSchema,
} from '../../assessment/assessment-type.js'
import type { GradeValue } from '../../grade/grade-value.js'
import type { CalculationConfig } from '../calculation-config.js'

type Grade = {
  value: number
  assessmentType: AssessmentType
}

export type AssessmentGrade = {
  value: GradeValue
  assessmentType: AssessmentType
}

const SUFFIX_DELTA = 0.25

const parseGradeValues = (
  grades: AssessmentGrade[],
  min: number,
  max: number,
  allowSuffixes: boolean
): Grade[] => {
  return grades.flatMap(({ value, assessmentType }) => {
    if (value.type !== 'REGULAR') {
      return []
    }

    const parsed = Number.parseFloat(value.value.replace(',', '.'))

    if (Number.isNaN(parsed)) {
      return []
    }

    const num =
      allowSuffixes && value.suffix === '+'
        ? parsed - SUFFIX_DELTA
        : allowSuffixes && value.suffix === '-'
          ? parsed + SUFFIX_DELTA
          : parsed

    if (num < min || num > max) {
      return []
    }

    return {
      assessmentType,
      value: num,
    }
  })
}

const avg = (values: number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length

const groupGradesByCategory = (
  grades: Grade[],
  types: AssessmentType[]
): Map<AssessmentType, number[]> => {
  return grades.reduce((map, grade) => {
    const parsedType = AssessmentTypeSchema.catch('default').parse(grade.assessmentType)

    const type = types.includes(parsedType) ? parsedType : 'default'

    map.getOrInsert(type, []).push(grade.value)

    return map
  }, new Map<AssessmentType, number[]>())
}

const getCategoryCount = (
  categoryValues: Map<AssessmentType, number[]>,
  categoryName?: AssessmentType
): number => {
  if (!categoryName) {
    return 0
  }

  return categoryValues.get(categoryName)?.length ?? 0
}

const getEffectiveWeight = (
  weights: NonNullable<CalculationConfig['categories']['default']>['weights'],
  count: number
): number => {
  if (!weights.length) {
    return 0
  }

  const sortedWeights = [...weights].sort((a, b) => b.minCount - a.minCount)

  const matchingWeight =
    sortedWeights.find((entry) => count >= entry.minCount) ??
    sortedWeights[sortedWeights.length - 1]

  return matchingWeight?.weight ?? 0
}

const getActiveCategoryEntries = ({
  config,
  categoryValues,
}: {
  config: CalculationConfig
  categoryValues: Map<AssessmentType, number[]>
}): Array<{
  assessmentType: AssessmentType
  average: number
  weight: number
}> => {
  const countedCategoryCount = getCategoryCount(
    categoryValues,
    config.countedAssessmentType
  )

  return Object.entries(config.categories).flatMap(
    ([assessmentType, category]) => {
      const values = categoryValues.get(assessmentType as AssessmentType) ?? []

      if (!values?.length) {
        return []
      }

      const weight = getEffectiveWeight(category.weights, countedCategoryCount)

      if (weight <= 0) {
        return []
      }

      return {
        assessmentType: assessmentType as AssessmentType,
        average: avg(values),
        weight,
      }
    }
  )
}

const calculateWeightedCategoryAverage = (
  entries: Array<{
    average: number
    weight: number
  }>
): number | null => {
  if (!entries.length) {
    return null
  }

  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0)

  if (totalWeight === 0) {
    return null
  }

  return entries.reduce(
    (sum, entry) => sum + entry.average * (entry.weight / totalWeight),
    0
  )
}

export const calculateConfiguredAverage = ({
  grades,
  config,
}: {
  grades: Grade[]
  config: CalculationConfig
}): number | null => {
  if (!grades.length) {
    return null
  }

  if (!Object.keys(config.categories).length) {
    return avg(grades.map((grade) => grade.value))
  }

  const assessmentTypesOfConfig = Object.keys(
    config.categories
  ) as AssessmentType[]

  const categoryValues = groupGradesByCategory(grades, assessmentTypesOfConfig)

  const activeEntries = getActiveCategoryEntries({
    categoryValues,
    config,
  })

  return calculateWeightedCategoryAverage(activeEntries)
}

export interface CalculationAverageGradeProps {
  bestGrade: number
  worstGrade: number
  calculationConfig: CalculationConfig
  grades: Array<AssessmentGrade>
}

export interface AverageResult {
  asString: string
  asNumber: number | null
}

const applyRounding = (
  value: number,
  rounding: CalculationConfig['rounding']
): number => {
  const decimalPlaces = rounding?.decimalPlaces ?? 1
  const factor = 10 ** decimalPlaces

  if (rounding?.method === 'none') {
    return Math.trunc(value * factor) / factor
  }

  if (rounding?.method === 'floor') {
    return Math.floor(value * factor) / factor
  }

  if (rounding?.method === 'ceil') {
    return Math.ceil(value * factor) / factor
  }

  return Math.round(value * factor) / factor
}

export const calculateAverageGrade = ({
  bestGrade,
  worstGrade,
  calculationConfig,
  grades,
}: CalculationAverageGradeProps): AverageResult => {
  const regularGrades = grades.filter((grade) => grade.value.type === 'REGULAR')

  if (!regularGrades.length) {
    return {
      asNumber: null,
      asString: '',
    }
  }

  const parsedGrades = parseGradeValues(
    regularGrades,
    bestGrade,
    worstGrade,
    calculationConfig.suffixes.affectCalculation
  )

  if (!parsedGrades.length) {
    return {
      asNumber: null,
      asString: '',
    }
  }

  const result = calculateConfiguredAverage({
    config: calculationConfig,
    grades: parsedGrades,
  })

  if (result == null) {
    return {
      asNumber: null,
      asString: '',
    }
  }

  const decimalPlaces = calculationConfig.rounding?.decimalPlaces ?? 1
  const roundedResult = applyRounding(result, calculationConfig.rounding)

  return {
    asNumber: roundedResult,
    asString: roundedResult.toFixed(decimalPlaces),
  }
}
