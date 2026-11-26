import { SystemError } from '@repo/utils'
import type { Assessment } from '../entites/assessment/assessment.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanAssessment = (a: Assessment): Assessment => {
  const classGroupId = a.classGroupId?.trim() || null
  const teachingGroupId = a.teachingGroupId?.trim() || null

  const classGroupIdOrTeachingGroupIdIsSet = !!classGroupId || !!teachingGroupId

  if (!classGroupIdOrTeachingGroupIdIsSet) {
    throw new SystemError('Either classGroupId or teachingGroupId must be set')
  }

  return {
    ...a,
    classGroupId: a.classGroupId || null,
    displayName: cleanDisplayName(a.displayName),
    teachingGroupId: a.teachingGroupId || null,
  }
}
