import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import { resolveOptions } from './resolve-options.js'
import type { ResolvedOptionValueDetailsMap } from './types.js'

export type StyleOptionLayer =
  | 'definition'
  | 'template'
  | 'gradelevel-style-preset'
  | 'classgroup-style-preset'

export const resolveStyleOptions = ({
  defaultOptionValues,
  templateDefaultsOverrides,
  classgroupStylePresetOverride,
  gradeLevelStylePresetOverrides,
}: {
  defaultOptionValues: OptionValueOverrideMap
  templateDefaultsOverrides: OptionValueOverrideMap
  classgroupStylePresetOverride: OptionValueOverrideMap
  gradeLevelStylePresetOverrides: OptionValueOverrideMap
}): ResolvedOptionValueDetailsMap<StyleOptionLayer> =>
  resolveOptions(defaultOptionValues, [
    { name: 'definition' as const },
    { name: 'template' as const, overrides: templateDefaultsOverrides },
    {
      name: 'gradelevel-style-preset' as const,
      overrides: gradeLevelStylePresetOverrides,
    },
    {
      name: 'classgroup-style-preset' as const,
      overrides: classgroupStylePresetOverride,
    },
  ])
