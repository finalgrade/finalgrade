import type { CalculationConfig } from '#api/library/entites/calculation-settings/calculation-config.js'

export const DEFAULT_CALCULATION_CONFIG: CalculationConfig = {
  categories: {
    default: {
      displayName: 'Sonstige Noten',
      id: 'default',
      locked: false,
      weights: [
        {
          minCount: 0,
          weight: 1,
        },
      ],
    },
  },
  countedAssessmentType: 'default',
  rounding: {
    decimalPlaces: 2,
    method: 'nearest',
  },
  suffixes: {
    affectCalculation: false,
    allowInput: true,
  },
  weightInputMode: 'percentage',
}
