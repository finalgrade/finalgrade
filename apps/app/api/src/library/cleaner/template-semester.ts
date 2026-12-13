import type { TemplateSemester } from '../entites/template-semester/template-semester.js'
import type { TemplateConfig } from '../entites/template-semester/template-semester-config.js'

export const cleanTemplateSemester = (
  template: TemplateSemester
): TemplateSemester => {
  const t = template

  // const cleanSemesterOptionDefinitionConfigs =
  //   t.semesterOptionDefinitions.flatMap((def) => {
  //     const semesterOptionConfig = t.config.semesterOptionConfigs.find(
  //       (config) => config.optionId === def.id
  //     )

  //     let optionTypeConfig: TemplateOptionConfig['optionTypeConfig'] = null

  //     if (def.type === 'text') {
  //       optionTypeConfig =
  //         semesterOptionConfig?.optionTypeConfig ?? DEFAULT_TEXT_OPTION_CONFIG
  //     }

  //     return TemplateOptionConfigSchema.parse({
  //       hidden: semesterOptionConfig?.hidden ?? false,
  //       optionId: def.id,
  //       optionTypeConfig,
  //       override: semesterOptionConfig?.override
  //         ? {
  //             value: semesterOptionConfig.override.value,
  //           }
  //         : null,
  //     } satisfies TemplateOptionConfig)
  //   })

  const cleanDataConfig: TemplateConfig = {
    customPresets: t.config.customPresets,
    defaultPresetsByGradeLevel: t.config.defaultPresetsByGradeLevel,
    enableStudentPromotionComment:
      t.config.enableStudentPromotionComment ?? true,
    semesterOptionConfigs: t.config.semesterOptionConfigs,
    styleOptionConfigs: t.config.styleOptionConfigs,
  }

  return {
    ...t,
    config: cleanDataConfig,
  }
}
