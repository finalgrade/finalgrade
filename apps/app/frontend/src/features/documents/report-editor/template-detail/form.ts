import type { TemplateSemesterOutput } from '@repo/api/library/services/template-semesters/dto/output.js'

export interface TemplateReportFormFields {
  semesterOptionsConfigs: TemplateSemesterOutput['config']['semesterOptionConfigs']
  styleOptionConfig: TemplateSemesterOutput['config']['styleOptionConfigs']
  customPresets: TemplateSemesterOutput['config']['customPresets']
  defaultBaseSettingsPresetsByGradeLevel: TemplateSemesterOutput['config']['defaultPresetsByGradeLevel']
}
