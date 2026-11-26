import { SystemError } from '@repo/utils'
import type { CalculationConfig } from '../entites/calculation-settings/calculation-config.js'
import type { CalculationSetting } from '../entites/calculation-settings/calculation-settings.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

const cleanConfig = (c: CalculationConfig): CalculationConfig => {
  if (!c.categories.default) {
    throw new SystemError(
      'CalculationConfig must have a default category',
      'BAD_REQUEST'
    )
  }

  return {
    ...c,
    categories: Object.entries(c.categories).reduce(
      (acc, [key, value]) => {
        acc[key] = {
          ...value,
          displayName: cleanDisplayName(value.displayName),
        }
        return acc
      },
      {} as CalculationConfig['categories']
    ),
  }
}

export const cleanCalculationSetting = (
  s: CalculationSetting
): CalculationSetting => ({
  ...s,
  config: cleanConfig(s.config),
  displayName: cleanDisplayName(s.displayName),
})
