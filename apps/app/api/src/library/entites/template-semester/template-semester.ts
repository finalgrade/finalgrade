import type { Semester } from '../semester/semester.js'
import type { Template } from '../templates/template.js'
import type { TemplateConfig } from './template-semester-config.js'

export interface TemplateSemester {
  templateName: Template['name']
  semesterId: Semester['id']
  config: TemplateConfig
  updatedAt: Date
  createdAt: Date
}
