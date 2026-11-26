import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import { resolveOptions } from './resolve-options.js'
import type { ResolvedOptionValueDetailsMap } from './types.js'

export type SemesterOptionLayer =
  | 'definition'
  | 'template'
  | 'student'
  | 'semester-persistence'

export const resolveSemesterOptions = ({
  defaultOptionValues,
  templateDefaultsOverrides,
  studentOptionValueOverrides,
  persistedSemesterOptionOverrides,
}: {
  defaultOptionValues: OptionValueOverrideMap
  templateDefaultsOverrides: OptionValueOverrideMap
  studentOptionValueOverrides?: OptionValueOverrideMap
  persistedSemesterOptionOverrides?: OptionValueOverrideMap // regards the persistence settings of the option definitions
}): ResolvedOptionValueDetailsMap<SemesterOptionLayer> => {
  return resolveOptions(defaultOptionValues, [
    { name: 'definition' as const },
    { name: 'template' as const, overrides: templateDefaultsOverrides },
    {
      name: 'semester-persistence' as const,
      overrides: persistedSemesterOptionOverrides,
    },
    { name: 'student' as const, overrides: studentOptionValueOverrides },
  ])
}
