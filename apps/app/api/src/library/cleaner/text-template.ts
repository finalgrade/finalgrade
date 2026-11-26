import type { TextTemplate } from '../entites/text-template/text-template.js'
import { cleanDisplayName } from './helper/clean-display-name.js'
import { cleanGradeLevels } from './helper/clean-grade-levels.js'

export const cleanTextTemplate = (t: TextTemplate): TextTemplate => {
  return {
    ...t,
    delimiter: t.delimiter.trim() || ' ',
    description: t.description.trim(),
    displayName: cleanDisplayName(t.displayName) || 'Neues Template',
    gradeLevels: cleanGradeLevels(t.gradeLevels),
    variants: t.variants.map((v) => ({
      ...v,
      contentRaw: v.content,
      displayName: cleanDisplayName(v.displayName),
    })),
  }
}
