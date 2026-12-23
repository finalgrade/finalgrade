import type { SettingsInput } from '#api/library/services/settings/input/settings.js'
import type {
  PublicSettingsOutput,
  SettingsOutput,
} from '#api/library/services/settings/output/settings.js'
import { getCurrentSemester } from '../semesters/helper.js'
import { Service } from '../service.js'

export class SettingsService extends Service {
  public async get(): Promise<SettingsOutput> {
    const settings = await this.ctx.store.settings.get()

    return settings
  }

  public async update(input: SettingsInput): Promise<SettingsOutput> {
    const oldSettings = await this.ctx.store.settings.get()

    await this.ctx.store.settings.update({ ...oldSettings, ...input })

    return this.get()
  }

  public async getPublicSettings(): Promise<PublicSettingsOutput> {
    const settings = await this.ctx.store.settings.get()
    const semesters = await this.ctx.store.semesters.getAll()
    const currentSemester = getCurrentSemester(semesters, new Date())

    return {
      isInitialSetupCompleted: settings.isInitialSetupCompleted,
      schoolName: currentSemester?.settings.school_displayName ?? '',
    }
  }
}
