import type { GermanState } from '../settings/german-states.js'
import type { DocumentType } from '../templates/document-type.js'
import type { DocumentValidation } from '../templates/document-validation.js'
import type { OptionDefinition } from '../templates/options/definitions/index.js'
import type { OptionValueOverrideMap } from '../templates/options/option-override.js'
import type { PaperFormat } from '../templates/paper-sizes.js'
import type { TemplateName } from '../templates/template.js'

export interface TemplatesManifest {
  files: {
    style: string // path to the CSS file relative to packageRoot
  }
  templates: Record<
    TemplateName,
    {
      name: TemplateName // name of the template file
      displayName: string
      description: string
      documentType: DocumentType
      dir: string // base directory for the template files
      state: GermanState
      page: {
        orientation: 'portrait' | 'landscape'
        size: PaperFormat
        overflow: 'visible' | 'hidden'
      }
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
      documentDataVersion: 'v1'
      validations: DocumentValidation[]
    }
  >
}
