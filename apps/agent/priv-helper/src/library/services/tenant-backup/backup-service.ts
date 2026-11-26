import { AgePublicRecipientSchema } from '#priv-helper/library/helper/age/types.js'
import { Service } from '../service.js'

export class BackupService extends Service {
  public async hasMasterPublicRecipient(): Promise<boolean> {
    return !!(await this.getMasterPublicRecipient())
  }

  protected async getMasterPublicRecipient(): Promise<string | null> {
    const { masterPublicAgeRecipient } = await this.ctx.store.settings.get()

    return masterPublicAgeRecipient?.trim() || null
  }

  protected async setMasterPublicRecipient(
    masterPublicAgeRecipient: string
  ): Promise<void> {
    const key = AgePublicRecipientSchema.parse(masterPublicAgeRecipient.trim())

    await this.ctx.store.settings.update({
      masterPublicAgeRecipient: key,
    })
  }
}
