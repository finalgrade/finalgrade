import type { TemplateOutput } from '@repo/api/library/services/templates/dto/output.js'

export interface TemplateReportFormFields {
  semesterOptionsConfigs: TemplateOutput['config']['semesterOptionConfigs']
  styleOptionConfig: TemplateOutput['config']['styleOptionConfigs']
  customPresets: TemplateOutput['config']['customPresets']
  defaultBaseSettingsPresetsByGradeLevel: TemplateOutput['config']['defaultPresetsByGradeLevel']
}
