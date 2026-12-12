import type { SchoolYearId } from '../semester/school-year-id.js'
import type { GermanState } from '../settings/german-states.js'
import type { DocumentType } from '../templates/document-type.js'
import type { DocumentValidation } from '../templates/document-validation.js'
import type { OptionDefinition } from '../templates/options/definitions/index.js'
import type { OptionValueOverrideMap } from '../templates/options/option-override.js'
import type { TemplateName } from '../templates/template.js'

export interface TemplatesManifest {
  files: {
    style: string // path to the CSS file relative to packageRoot
  }
  templates: Record<
    TemplateName,
    {
      name: TemplateName
      displayName: string
      description: string
      documentType: DocumentType
      releases: Array<{
        documentDataVersion: 'v1'
        dir: string // base directory for the template files
        state: GermanState
        files: {
          pages: string[] // paths to additional page files
        }
        styleOptionDefinitions: OptionDefinition[]
        semesterOptionDefinitions: OptionDefinition[]
        stylePresets: Array<{
          name: string
          displayName: string
          description: string
          styleOptions: OptionValueOverrideMap
        }>
        validFromSemester: {
          schoolYearId: SchoolYearId
          semesterIndex: number
        }
        validations: DocumentValidation[]
      }>
    }
  >
}
