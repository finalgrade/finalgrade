import { createNanoId } from '@repo/utils'
import { cleanTextTemplate } from '#api/library/cleaner/text-template.js'
import type { TextTemplate } from '#api/library/entites/text-template/text-template.js'
import { Service } from '../service.js'
import type { UpsertTextTemplateInput } from './dto/inputs.js'
import type { TextTemplateOutput } from './dto/output.js'

export class TextTemplateService extends Service {
  public async list(): Promise<TextTemplateOutput[]> {
    const calculationSettings = await this.ctx.store.textTemplates.getAll()

    return calculationSettings.map((template) => ({
      delimiter: template.delimiter,
      description: template.description,
      displayName: template.displayName,
      gradeLevels: template.gradeLevels,
      id: template.id,
      multiSelect: template.multiSelect,
      type: template.type,
      variants: template.variants.map((v) => ({
        content: v.content,
        displayName: v.displayName,
        id: v.id,
      })),
    }))
  }

  public async upsert(
    inputs: UpsertTextTemplateInput[]
  ): Promise<TextTemplate['id'][]> {
    const oldTemplates = await this.ctx.store.textTemplates.getAll()

    const oldTemplateMap = new Map(oldTemplates.map((t) => [t.id, t]))

    const upsertedTemplates = await this.ctx.store.textTemplates.upsert(
      inputs.map((input) => {
        const oldTemplate = oldTemplateMap.get(input.id)

        const now = new Date()

        return cleanTextTemplate({
          createdAt: oldTemplate?.createdAt || now,
          delimiter: input.delimiter,
          description: input.description,
          displayName: input.displayName || oldTemplate?.displayName || '',
          gradeLevels: input.gradeLevels,
          id: oldTemplate?.id || input.id || createNanoId(),
          multiSelect: input.multiSelect,
          type: input.type,
          updatedAt: now,
          variants: input.variants.map((v) => ({
            content: v.content,
            displayName: v.displayName,
            id: v.id || createNanoId(),
          })),
        })
      })
    )

    return upsertedTemplates.map((t) => t.id)
  }

  public async delete(ids: TextTemplate['id'][]): Promise<void> {
    await this.ctx.store.textTemplates.delete(ids)
  }
}
