import { SystemError } from '@repo/utils'
import { SemesterAggregate } from '#api/library/aggregates/semester.js'
import { cleanAssessment } from '#api/library/cleaner/assessment.js'
import type { Assessment } from '#api/library/entites/assessment/assessment.js'
import type { UpsertAssessmentInput } from '#api/library/services/assessment/dto/input.js'
import type {
  AssessmentOutput,
  ListAssessmentArgs,
} from '#api/library/services/assessment/dto/output.js'
import { Service } from '../service.js'

export class AssessmentService extends Service {
  public async getById(id: Assessment['id']): Promise<AssessmentOutput | null> {
    const assessment = await this.ctx.store.assessments.getById(id)

    if (!assessment) {
      return null
    }

    const [semester] = await SemesterAggregate.getBySemesterIds(
      this.ctx.store,
      [assessment.semesterId]
    )

    return {
      ...assessment,
      createdAt: assessment.createdAt.toISOString(),
      schoolYearId: semester.raw.schoolYearId,
      updatedAt: assessment.updatedAt.toISOString(),
      writtenAt: assessment.writtenAt || null,
    }
  }

  public async list(input: ListAssessmentArgs): Promise<AssessmentOutput[]> {
    if ('ids' in input) {
      const assessments = await this.ctx.store.assessments.getAll({
        ids: input.ids,
      })

      const semesters = await SemesterAggregate.getBySemesterIds(
        this.ctx.store,
        assessments.map((a) => a.semesterId)
      )

      return assessments.map((assessment) => {
        const semester = semesters.find((s) => s.id === assessment.semesterId)

        if (!semester) {
          throw new SystemError(
            'Semester not found for assessment',
            'NOT_FOUND'
          )
        }

        return {
          ...assessment,
          createdAt: assessment.createdAt.toISOString(),
          schoolYearId: semester.raw.schoolYearId,
          updatedAt: assessment.updatedAt.toISOString(),
          writtenAt: assessment.writtenAt || null,
        }
      })
    }

    const semesters = await SemesterAggregate.getBySchoolYearId(
      this.ctx.store,
      input.schoolYearId
    )
    const semesterIds = semesters.map((s) => s.id)

    const assessments = await this.ctx.store.assessments.getAll({
      classGroupIds:
        input.group?.groupType === 'classGroup'
          ? input.group.groupIds
          : undefined,
      semesterIds,
      subjectIds: input.subjectIds,
      teachingGroupIds:
        input.group?.groupType === 'teachingGroup'
          ? input.group.groupIds
          : undefined,
    })

    return assessments.map((assessment) => {
      const semester = semesters.find((s) => s.id === assessment.semesterId)

      if (!semester) {
        throw new SystemError('Semester not found for assessment', 'NOT_FOUND')
      }

      return {
        ...assessment,
        createdAt: assessment.createdAt.toISOString(),
        schoolYearId: semester.raw.schoolYearId,
        updatedAt: assessment.updatedAt.toISOString(),
        writtenAt: assessment.writtenAt || null,
      }
    })
  }

  public async upsert(
    inputs: UpsertAssessmentInput[]
  ): Promise<Assessment['id'][]> {
    const assessments = await this.ctx.store.assessments.getAll({
      ids: inputs.map((input) => input.id),
    })

    const teacherSubjectAssignments =
      await this.ctx.store.teacherSubjectAssignments.getAll({
        classGroupIds: inputs.flatMap((input) => input.classGroupId || []),
        semesterIds: inputs.map((input) => input.semesterId),
        teachingGroupIds: inputs.flatMap(
          (input) => input.teachingGroupId || []
        ),
      })

    const nextAssessments = inputs.map((input) => {
      const existingAssessment = assessments.find((a) => a.id === input.id)

      const now = new Date()

      const assessment = cleanAssessment({
        classGroupId: input.classGroupId,
        createdAt: existingAssessment ? existingAssessment.createdAt : now,
        displayName: input.displayName,
        id: input.id,
        semesterId: input.semesterId,
        subjectId: input.subjectId,
        teachingGroupId: input.teachingGroupId,
        type: input.type,
        updatedAt: now,
        writtenAt: input.writtenAt || null,
      })

      this.permissions.ensurePermission('assessmentService', 'upsert', {
        assessment,
        teacherSubjectAssignments,
      })

      return assessment
    })

    const upsertedAssessments =
      await this.ctx.store.assessments.upsert(nextAssessments)

    return upsertedAssessments.map((a) => a.id)
  }

  public async delete(ids: Assessment['id'][]): Promise<string[]> {
    const assessments = await this.ctx.store.assessments.getAll({
      ids,
    })

    const teacherSubjectAssignments =
      await this.ctx.store.teacherSubjectAssignments.getAll({
        classGroupIds: assessments.flatMap((input) => input.classGroupId || []),
        semesterIds: assessments.map((input) => input.semesterId),
        teachingGroupIds: assessments.flatMap(
          (input) => input.teachingGroupId || []
        ),
      })

    const assessmentIds = assessments.map((assessment) => {
      this.permissions.ensurePermission('assessmentService', 'upsert', {
        assessment,
        teacherSubjectAssignments,
      })

      return assessment.id
    })

    const filteredAssessmentIds = ids.filter((id) => assessmentIds.includes(id))

    await this.ctx.store.assessments.delete(filteredAssessmentIds)

    return filteredAssessmentIds
  }
}
