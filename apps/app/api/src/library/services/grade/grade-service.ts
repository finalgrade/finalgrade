import { cleanGrade } from '#api/library/cleaner/grade.js'
import type { Context } from '#api/library/context/index.js'
import { createGradeId } from '#api/library/entites/grade/grade-id.js'
import type { GradeInput } from './dto/input.js'
import type { GradeOutput, ListGradeArgs } from './dto/output.js'

export class GradeService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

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

    const upsertedGrades = await this.ctx.store.grades.upsert(
      inputs.map((input) => {
        const existing = grades.find(
          (g) =>
            g.assessmentId === input.assessmentId &&
            g.studentId === input.studentId
        )

        return cleanGrade({
          assessmentId: input.assessmentId,
          createdAt: existing ? existing.createdAt : now,
          id: createGradeId({
            assessmentId: input.assessmentId,
            studentId: input.studentId,
          }),
          studentId: input.studentId,
          suffix: input.suffix,
          type: input.type,
          updatedAt: now,
          value: input.value,
        })
      })
    )

    return upsertedGrades.map((grade) => ({
      ...grade,
      createdAt: grade.createdAt.toISOString(),
      updatedAt: grade.updatedAt.toISOString(),
    }))
  }
}
