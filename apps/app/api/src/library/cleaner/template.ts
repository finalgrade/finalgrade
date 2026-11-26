import {
  DEFAULT_TEXT_OPTION_CONFIG,
  type TemplateOptionConfig,
  TemplateOptionConfigSchema,
} from '../entites/templates/options/option-config.js'
import type { Template } from '../entites/templates/template.js'
import type { TemplateConfig } from '../entites/templates/template-config.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanTemplate = (template: Template): Template => {
  const t = template

  const cleanSemesterOptionDefinitionConfigs =
    t.semesterOptionDefinitions.flatMap((def) => {
      const semesterOptionConfig = t.config.semesterOptionConfigs.find(
        (config) => config.optionId === def.id
      )

      let optionTypeConfig: TemplateOptionConfig['optionTypeConfig'] = null

      if (def.type === 'text') {
        optionTypeConfig =
          semesterOptionConfig?.optionTypeConfig ?? DEFAULT_TEXT_OPTION_CONFIG
      }

      return TemplateOptionConfigSchema.parse({
        hidden: semesterOptionConfig?.hidden ?? false,
        optionId: def.id,
        optionTypeConfig,
        override: semesterOptionConfig?.override
          ? {
              value: semesterOptionConfig.override.value,
            }
          : null,
      } satisfies TemplateOptionConfig)
    })

  const cleanDataConfig: TemplateConfig = {
    customPresets: t.config.customPresets,
    defaultPresetsByGradeLevel: t.config.defaultPresetsByGradeLevel,
    enableStudentPromotionComment:
      t.config.enableStudentPromotionComment ?? true,
    isVisible: t.config.isVisible ?? true,
    semesterOptionConfigs: cleanSemesterOptionDefinitionConfigs,
    styleOptionConfigs: t.config.styleOptionConfigs,
  }

  return {
    ...t,
    config: cleanDataConfig,
    description: t.description.trim(),
    displayName: cleanDisplayName(t.displayName) || 'Unbekanntes Template',
  }
}
