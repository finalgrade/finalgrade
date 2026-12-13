import type { Template } from '../entites/templates/template.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanTemplate = (template: Template): Template => {
  const t = template

  return {
    ...t,
    description: t.description.trim(),
    displayName: cleanDisplayName(t.displayName) || 'Unbekanntes Template',
  }
}
