import { SystemError } from '@repo/utils'
import type { CurriculumItem } from '../entites/curriculum-item/curriculum-item.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanCurriculumItem = (c: CurriculumItem): CurriculumItem => {
  const displayName = cleanDisplayName(c.displayName)
  if (!displayName) {
    throw new SystemError(
      'Der Name des Lehrplans muss angegeben werden.',
      'BAD_REQUEST'
    )
  }

  return {
    ...c,
    description: c.description.trim(),
    displayName,
  }
}
