import { cleanCalculationSetting } from '#api/library/cleaner/calculation-setting.js'
import type { Context } from '#api/library/context/index.js'
import type { CalculationSetting } from '#api/library/entites/calculation-settings/calculation-settings.js'
import type { UpsertCalculationSettingsInput } from './dto/inputs.js'
import type { CalculationSettingOutput } from './dto/output.js'

export class CalculationSettingsService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async list(): Promise<CalculationSettingOutput[]> {
    const calculationSettings =
      await this.ctx.store.calculationSettings.getAll()

    return calculationSettings.map((item) => ({
      config: item.config,
      displayName: item.displayName,
      gradeScaleId: item.gradeScaleId,
      id: item.id,
    }))
  }

  public async upsert(
    inputs: UpsertCalculationSettingsInput[]
  ): Promise<CalculationSetting['id'][]> {
    const settings = await this.ctx.store.calculationSettings.getAll()

    const upsertedSettings = await this.ctx.store.calculationSettings.upsert(
      await Promise.all(
        inputs.map(async (input) => {
          const existing = settings.find((s) => s.id === input.id)

          const now = new Date()

          return cleanCalculationSetting({
            config: input.config,
            createdAt: existing ? existing.createdAt : now,
            deletedAt: null,
            displayName: input.displayName,
            gradeScaleId: input.gradeScaleId,
            id: input.id,
            updatedAt: now,
          })
        })
      )
    )

    return upsertedSettings.map((setting) => setting.id)
  }

  public async delete(id: CalculationSetting['id']): Promise<void> {
    const settings = await this.ctx.store.calculationSettings.getById(id)

    if (!settings) {
      return
    }

    await this.ctx.store.calculationSettings.delete(id)
  }
}
