import type { DocumentText } from './document-text.js'
import type { TextTemplate } from './text-template.js'

export type MinimalTextTemplate = Omit<
  TextTemplate,
  'createdAt' | 'updatedAt' | 'description'
>

export class TextTemplateVariantParser {
  private textTemplateMap = new Map<string, MinimalTextTemplate>()

  public constructor(textTemplates: MinimalTextTemplate[]) {
    textTemplates.forEach((ct) => {
      this.textTemplateMap.set(ct.id, ct)
    })
  }

  public getContent(
    id: TextTemplate['id'],
    variantIds: string[]
  ): DocumentText {
    const textTemplate = this.textTemplateMap.get(id)
    if (!textTemplate) {
      return '' as DocumentText
    }

    const variants = textTemplate.variants.filter((v) =>
      variantIds.includes(v.id)
    )
    if (variants.length === 0) {
      return '' as DocumentText
    }

    return variants
      .map((v) => v.content)
      .join(textTemplate.delimiter) as DocumentText
  }
}
