import { SystemError } from '@repo/utils'
import { unique } from 'remeda'
import type { CurriculumItemSemester } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import {
  type CurriculumItemSemesterId,
  createCurriculumItemSemesterId,
} from '#api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { Service } from '../service.js'
import type {
  CurriculumItemSemesterDeleteInput,
  CurriculumItemSemesterUpsertInput,
} from './dto/input.js'
import type { CurriculumItemSemesterOutput } from './dto/output.js'

export class CurriculumItemSemesterService extends Service {
  public async list(): Promise<CurriculumItemSemesterOutput[]> {
    const semesters = await this.ctx.store.semesters.getAll()

    const semesterMap = new Map<Semester['id'], Semester>(
      semesters.map((s) => [s.id, s])
    )

    const curriculumItemSemesters =
      await this.ctx.store.curriculumItemSemesters.getAll({
        semesterIds: semesters.map((s) => s.id),
      })

    return curriculumItemSemesters.flatMap((curriculumItemSemester) => {
      const semester = semesterMap.get(curriculumItemSemester.semesterId)

      if (!semester) {
        return []
      }

      return {
        active: curriculumItemSemester.active,
        category: curriculumItemSemester.category,
        curriculumItemId: curriculumItemSemester.curriculumItemId,
        educationTrack: curriculumItemSemester.educationTrack,
        gradeLevel: curriculumItemSemester.gradeLevel,
        groupingMode: curriculumItemSemester.groupingMode,
        id: curriculumItemSemester.id,
        isMandatory: curriculumItemSemester.isMandatory,
        reportComment: curriculumItemSemester.reportComment,
        schoolYearId: semester.schoolYearId,
        semesterId: curriculumItemSemester.semesterId,
        subjectArea: curriculumItemSemester.subjectArea,
      } satisfies CurriculumItemSemesterOutput
    })
  }

  public async upsert(
    inputs: CurriculumItemSemesterUpsertInput[]
  ): Promise<CurriculumItemSemesterId[]> {
    if (inputs.length === 0) {
      return []
    }

    const [curriculumItems, existing] = await Promise.all([
      this.ctx.store.curriculumItems.getAll(),
      this.ctx.store.curriculumItemSemesters.getAll({
        curriculumItemIds: unique(inputs.map((i) => i.curriculumItemId)),
        includeDeleted: true,
        semesterIds: unique(inputs.map((i) => i.semesterId)),
      }),
    ])

    const existingMap = new Map(existing.map((e) => [e.id, e]))

    const now = new Date()

    const upserted = await this.ctx.store.curriculumItemSemesters.upsert(
      inputs.map((input) => {
        if (!curriculumItems.some((ci) => ci.id === input.curriculumItemId)) {
          throw new SystemError('Curriculum item not found.', 'NOT_FOUND')
        }

        const id = createCurriculumItemSemesterId(input)

        return {
          ...input,
          createdAt: existingMap.get(id)?.createdAt ?? now,
          deletedAt: null,
          id,
          updatedAt: now,
        } satisfies CurriculumItemSemester
      })
    )

    return upserted.map((curriculumItemSemester) => curriculumItemSemester.id)
  }

  public async delete(
    inputs: CurriculumItemSemesterDeleteInput[]
  ): Promise<void> {
    if (inputs.length === 0) {
      return
    }

    await this.ctx.store.curriculumItemSemesters.delete(inputs)
  }
}
