import { SystemError } from '@repo/utils'
import { cleanGrade } from '#api/library/cleaner/grade.js'
import { createGradeId } from '#api/library/entites/grade/grade-id.js'
import { Service } from '../service.js'
import type { GradeInput } from './dto/input.js'
import type { GradeOutput, ListGradeArgs } from './dto/output.js'

export class GradeService extends Service {
  public async list(input: ListGradeArgs): Promise<GradeOutput[]> {
    const grades = await this.ctx.store.grades.getAll({
      assessmentIds: input.assessmentIds,
    })

    return grades.map((grade) => ({
      ...grade,
      createdAt: grade.createdAt.toISOString(),
      updatedAt: grade.updatedAt.toISOString(),
    }))
  }

  public async upsert(inputs: GradeInput[]): Promise<GradeOutput[]> {
    const now = new Date()

    const grades = await this.ctx.store.grades.getAll({
      assessmentIds: inputs.map((i) => i.assessmentId),
      studentIds: inputs.map((i) => i.studentId),
    })

    const assessments = await this.ctx.store.assessments.getAll({
      ids: inputs.map((i) => i.assessmentId),
    })

    const teacherId = this.getSessionUser()?.teacherId

    const teacherSubjectAssignments = teacherId
      ? await this.ctx.store.teacherSubjectAssignments.getAll({
          semesterIds: assessments.map((a) => a.semesterId),
          subjectIds: assessments.map((a) => a.subjectId),
          teacherIds: [teacherId],
        })
      : []

    const assessmentMap = new Map(
      assessments.map((assessment) => [assessment.id, assessment])
    )

    const nextGrades = inputs.map((input) => {
      const existing = grades.find(
        (g) =>
          g.assessmentId === input.assessmentId &&
          g.studentId === input.studentId
      )

      const assessment = assessmentMap.get(input.assessmentId)

      if (!assessment) {
        throw new SystemError(
          `Assessment not found for assessmentId: ${input.assessmentId}`,
          'NOT_FOUND'
        )
      }

      this.permissions.ensurePermission('gradeService', 'upsert', {
        assessment,
        teacherSubjectAssignments: teacherSubjectAssignments.filter(
          (tsa) =>
            tsa.semesterId === assessment.semesterId &&
            tsa.subjectId === assessment.subjectId
        ),
      })

      return cleanGrade({
        assessmentId: input.assessmentId,
        createdAt: existing ? existing.createdAt : now,
        id: createGradeId({
          assessmentId: input.assessmentId,
          studentId: input.studentId,
        }),
        studentId: input.studentId,
        updatedAt: now,
        value: input.value,
      })
    })

    const upsertedGrades = await this.ctx.store.grades.upsert(nextGrades)

    return upsertedGrades.map((grade) => ({
      ...grade,
      createdAt: grade.createdAt.toISOString(),
      updatedAt: grade.updatedAt.toISOString(),
    }))
  }
}
