import type { Brand } from '@repo/utils'
import z from 'zod'
import type { Semester } from '../semester/semester.js'
import type { Template } from '../templates/template.js'

export type TemplateSemesterId = Brand<string, 'TemplateSemesterId'>

export const TemplateSemesterIdSchema = z
  .string()
  .transform((val) => val as TemplateSemesterId)
  .refine(
    (val) => {
      const [semesterId, templateName] = val.split('/')
      return !!templateName && !!semesterId
    },
    {
      message:
        'Invalid TemplateSemesterId format. Expected format: semesterId/templateName',
    }
  )

export const createTemplateSemesterId = ({
  semesterId,
  templateName,
}: {
  semesterId: Semester['id']
  templateName: Template['name']
}): TemplateSemesterId => {
  return `${semesterId}/${templateName}` as TemplateSemesterId
}
