import type { OptionDefinition } from './options/definitions/index.js'
import type { PaperFormat } from './paper-sizes.js'

export interface TemplateFile {
  name: string // name of the template file
  displayName: string
  description: string
  baseDir: string // base directory for the template files
  package: {
    rootDir: string // root directory of the template package
    name: string
    version: string
    description: string
  }
  page: {
    orientation: 'portrait' | 'landscape'
    size: PaperFormat
    overflow: 'visible' | 'hidden'
  }
  files: {
    style: string // path to the CSS file
    pages: string[] // paths to additional page files
  }
  styleOptionDefinitions: OptionDefinition[]
  semesterOptionDefinitions: OptionDefinition[]
}
