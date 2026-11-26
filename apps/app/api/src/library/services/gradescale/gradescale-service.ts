import { createNanoId } from '@repo/utils'
import { cleanGradeScale } from '#api/library/cleaner/gradescale.js'
import type { GradeScale } from '#api/library/entites/grade-scale/grade-scale.js'
import { Service } from '../service.js'
import type { UpsertGradeScaleInput } from './dto/input.js'
import type { GradeScaleOutput } from './dto/output.js'

export class GradeScaleService extends Service {
  public async list(): Promise<GradeScaleOutput[]> {
    const gradescales = await this.ctx.store.gradeScales.getAll()

    return gradescales.map((gradescale) => ({
      bestGrade: gradescale.bestGrade,
      gradeLabels: gradescale.gradeLabels,
      id: gradescale.id,
      isDeletable: gradescale.isDeletable,
      worstGrade: gradescale.worstGrade,
    }))
  }

  public async upsert(
    inputs: UpsertGradeScaleInput[]
  ): Promise<GradeScale['id'][]> {
    const gradescales = await this.ctx.store.gradeScales.getAll()

    // insert gradescales
    const upsertedGradeScales = await this.ctx.store.gradeScales.upsert(
      inputs.map((input) => {
        const existing = gradescales.find((s) => s.id === input.id)

        return cleanGradeScale({
          bestGrade: input.bestGrade,
          createdAt: existing?.createdAt ?? new Date(),
          gradeLabels: input.gradeLabels,
          id: existing?.id || input.id || createNanoId(),
          isDeletable: existing?.isDeletable ?? true,
          updatedAt: new Date(),
          worstGrade: input.worstGrade,
        })
      })
    )

    return upsertedGradeScales.map((s) => s.id)
  }

  public async delete(inputs: GradeScale['id'][]): Promise<void> {
    const gradeScales = await this.ctx.store.gradeScales.getAll({
      ids: inputs,
    })

    const deletableIds = gradeScales
      .filter((g) => g.isDeletable === true)
      .map((g) => g.id)

    await this.ctx.store.gradeScales.delete(deletableIds)
  }
}
