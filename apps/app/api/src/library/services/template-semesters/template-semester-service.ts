import { mergeDefaults } from '@repo/utils'
import { cleanTemplateSemester } from '#api/library/cleaner/template-semester.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { TemplateSemester } from '#api/library/entites/template-semester/template-semester.js'
import { DEFAULT_TEMPLATE_SEMESTER_CONFIG } from '#api/library/entites/template-semester/template-semester-config.js'
import { createTemplateSemesterId } from '#api/library/entites/template-semester/template-semester-id.js'
import { Service } from '../service.js'
import type { UpdateTemplateSemesterInput } from './dto/input.js'
import type { TemplateSemesterOutput } from './dto/output.js'

export class TemplateSemesterService extends Service {
  public async list(
    schoolYearIds: SchoolYearId[]
  ): Promise<TemplateSemesterOutput[]> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds,
    })

    const schoolYearBySemesterId = new Map(
      semesters.map((semester) => [semester.id, semester.schoolYearId])
    )

    const templateSemesters = await this.ctx.store.templateSemesters.getAll({
      semesterIds: semesters.map((s) => s.id),
    })

    return templateSemesters.flatMap((templateSemester) => {
      const schoolYearId = schoolYearBySemesterId.get(templateSemester.semesterId)

      if (!schoolYearId) {
        return []
      }

      return {
        config: mergeDefaults(
          DEFAULT_TEMPLATE_SEMESTER_CONFIG,
          templateSemester.config
        ),
        id: createTemplateSemesterId({
          semesterId: templateSemester.semesterId,
          templateName: templateSemester.templateName,
        }),
        schoolYearId,
        semesterId: templateSemester.semesterId,
        templateName: templateSemester.templateName,
      }
    })
  }

  public async update(
    inputs: UpdateTemplateSemesterInput[]
  ): Promise<TemplateSemester['templateName'][]> {
    const templateSemesters = await this.ctx.store.templateSemesters.getAll({
      semesterIds: inputs.map((input) => input.semesterId),
      templateNames: inputs.map((input) => input.templateName),
    })

    const nextTemplates = inputs.flatMap((input) => {
      const existing = templateSemesters.find(
        (t) =>
          t.templateName === input.templateName &&
          t.semesterId === input.semesterId
      )

      const updatedTemplate = cleanTemplateSemester({
        ...existing,
        config: input.config,
        createdAt: existing?.createdAt || new Date(),
        semesterId: input.semesterId,
        templateName: input.templateName,
        updatedAt: new Date(),
      })

      return updatedTemplate
    })

    await this.ctx.store.templateSemesters.upsert(nextTemplates)

    return nextTemplates.map((input) => input.templateName)
  }
}
