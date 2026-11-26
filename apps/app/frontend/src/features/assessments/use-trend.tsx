import type { GradeLevelCalculationConfig } from './hooks.js'

export type Trend = 'up' | 'down' | 'stable' | 'unknown'

// Define a threshold to consider values as stable
const threshold = 0.1

export const getStudentSemesterTrend = (
  current: number | null,
  previous: number | null,
  config: GradeLevelCalculationConfig | null
): Trend => {
  if (!config || current === null || previous === null) {
    return 'unknown'
  }

  if (config.bestGrade < config.worstGrade) {
    if (current - previous > threshold) {
      return 'down'
    }
    if (previous - current > threshold) {
      return 'up'
    }
  } else {
    if (current - previous > threshold) {
      return 'up'
    }
    if (previous - current > threshold) {
      return 'down'
    }
  }
  return 'stable'
}
