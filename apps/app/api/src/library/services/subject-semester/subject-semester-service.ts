import { SystemError } from '@repo/utils'
import { unique } from 'remeda'
import { cleanSubjectSemester } from '#api/library/cleaner/subject-semester.js'
import { createCurriculumItemSemesterId } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { createSubjectSemesterId } from '#api/library/entites/subject-semester/subject-semester-id.js'
import { Service } from '../service.js'
import type {
  SubjectSemesterDeleteInput,
  SubjectSemesterUpsertInput,
} from './dto/input.js'
import type { SubjectSemesterOutput } from './dto/output.js'

export class SubjectSemesterService extends Service {
  public async list(): Promise<SubjectSemesterOutput[]> {
    const semesters = await this.ctx.store.semesters.getAll()

    const semesterMap = new Map<Semester['id'], Semester>(
      semesters.map((s) => [s.id, s])
    )

    const semesterIds = semesters.map((s) => s.id)

    const [curriculumItemSemesters, subjectSemesters] = await Promise.all([
      this.ctx.store.curriculumItemSemesters.getAll({ semesterIds }),
      this.ctx.store.subjectSemesters.getAll({ semesterIds }),
    ])

    const existingCurriculumItemSemesterIds = new Set(
      curriculumItemSemesters.map((cis) => cis.id)
    )

    return subjectSemesters.flatMap((subjectSemester) => {
      const semester = semesterMap.get(subjectSemester.semesterId)

      if (!semester) {
        return []
      }

      // subject semesters of deleted curriculum item semesters are not offered
      if (
        !existingCurriculumItemSemesterIds.has(
          createCurriculumItemSemesterId(subjectSemester)
        )
      ) {
        return []
      }

      return {
        active: subjectSemester.active,
        bilingual: subjectSemester.bilingual,
        calculationScope: subjectSemester.calculationScope,
        calculationSettingsId: subjectSemester.calculationSettingsId,
        curriculumItemId: subjectSemester.curriculumItemId,
        educationTrack: subjectSemester.educationTrack,
        examEnabled: subjectSemester.examEnabled,
        graded: subjectSemester.graded,
        gradeLevel: subjectSemester.gradeLevel,
        id: subjectSemester.id,
        reportComment: subjectSemester.reportComment,
        schoolYearId: semester.schoolYearId,
        semesterId: subjectSemester.semesterId,
        subjectId: subjectSemester.subjectId,
      } satisfies SubjectSemesterOutput
    })
  }

  public async upsert(inputs: SubjectSemesterUpsertInput[]): Promise<string[]> {
    if (inputs.length === 0) {
      return []
    }

    const semesterIds = unique(inputs.map((i) => i.semesterId))
    const curriculumItemIds = unique(inputs.map((i) => i.curriculumItemId))

    const [curriculumItemSemesters, existingSubjectSemesters] =
      await Promise.all([
        this.ctx.store.curriculumItemSemesters.getAll({
          curriculumItemIds,
          semesterIds,
        }),
        this.ctx.store.subjectSemesters.getAll({
          curriculumItemIds,
          semesterIds,
        }),
      ])

    const curriculumItemSemesterIds = new Set(
      curriculumItemSemesters.map((cis) => cis.id)
    )

    const existingMap = new Map(existingSubjectSemesters.map((s) => [s.id, s]))

    const now = new Date()

    const upserted = await this.ctx.store.subjectSemesters.upsert(
      inputs.map((input) => {
        if (
          !curriculumItemSemesterIds.has(createCurriculumItemSemesterId(input))
        ) {
          throw new SystemError(
            'Curriculum item semester not found.',
            'NOT_FOUND'
          )
        }

        const id = createSubjectSemesterId(input)

        return cleanSubjectSemester({
          ...input,
          createdAt: existingMap.get(id)?.createdAt ?? now,
          id,
          updatedAt: now,
        })
      })
    )

    return upserted.map((subjectSemester) => subjectSemester.id)
  }

  public async delete(inputs: SubjectSemesterDeleteInput[]): Promise<void> {
    if (inputs.length === 0) {
      return
    }

    await this.ctx.store.subjectSemesters.delete(inputs)
  }
}
