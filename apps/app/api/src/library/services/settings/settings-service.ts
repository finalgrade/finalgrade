import { mergeDefaults } from '@repo/utils'
import type { SettingsInput } from '#api/library/services/settings/input/settings.js'
import type {
  PublicSettingsOutput,
  SettingsOutput,
} from '#api/library/services/settings/output/settings.js'
import { Service } from '../service.js'
import { parseSettings } from './parse-settings.js'

export class SettingsService extends Service {
  public async get(): Promise<SettingsOutput> {
    const settings = await this.ctx.store.settings.get()

    return settings
  }

  public async update(input: SettingsInput): Promise<SettingsOutput> {
    const oldSettings = await this.ctx.store.settings.get()

    const parsedSettings = parseSettings(mergeDefaults(oldSettings, input))

    await this.ctx.store.settings.update(parsedSettings)

    return this.get()
  }

  public async getPublicSettings(): Promise<PublicSettingsOutput> {
    const settings = await this.ctx.store.settings.get()

    return {
      isInitialSetupCompleted: settings.isInitialSetupCompleted,
      schoolName: settings.school_displayName,
    }
  }
}
