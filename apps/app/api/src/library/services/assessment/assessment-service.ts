import { SystemError } from '@repo/utils'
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

    const [semester] = await this.ctx.store.semesters.getAll({
      ids: [assessment.semesterId],
    })

    return {
      ...assessment,
      createdAt: assessment.createdAt.toISOString(),
      schoolYearId: semester.schoolYearId,
      updatedAt: assessment.updatedAt.toISOString(),
      writtenAt: assessment.writtenAt || null,
    }
  }

  public async list(input: ListAssessmentArgs): Promise<AssessmentOutput[]> {
    if ('ids' in input) {
      const assessments = await this.ctx.store.assessments.getAll({
        ids: input.ids,
      })

      const semesters = await this.ctx.store.semesters.getAll({
        ids: assessments.map((a) => a.semesterId),
      })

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
          schoolYearId: semester.schoolYearId,
          updatedAt: assessment.updatedAt.toISOString(),
          writtenAt: assessment.writtenAt || null,
        }
      })
    }

    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [input.schoolYearId],
    })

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
        schoolYearId: semester.schoolYearId,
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

    const teacherId = this.getSessionUser()?.teacherId
    const teacherSubjectAssignments = !teacherId
      ? []
      : await this.ctx.store.teacherSubjectAssignments.getAll({
          semesterIds: [
            ...inputs.map((input) => input.semesterId),
            ...assessments.map((assessment) => assessment.semesterId),
          ],
          teacherIds: [teacherId],
        })

    const nextAssessments = inputs.map((input) => {
      const existingAssessment = assessments.find((a) => a.id === input.id)

      if (existingAssessment) {
        // Ensure the user has permission to update the existing assessment
        this.permissions.ensurePermission('assessmentService', 'upsert', {
          assessment: existingAssessment,
          teacherSubjectAssignments,
        })
      }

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

      // Ensure the user has permission to create or update the assessment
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

    const teacherId = this.getSessionUser()?.teacherId
    const teacherSubjectAssignments = !teacherId
      ? []
      : await this.ctx.store.teacherSubjectAssignments.getAll({
          semesterIds: assessments.map((assessment) => assessment.semesterId),
          teacherIds: [teacherId],
        })

    const assessmentIds = assessments.map((assessment) => {
      this.permissions.ensurePermission('assessmentService', 'delete', {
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
