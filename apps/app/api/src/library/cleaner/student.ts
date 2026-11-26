import { SystemError } from '@repo/utils'
import type { Student } from '../entites/student/student.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanStudent = (s: Student): Student => {
  const firstName = cleanDisplayName(s.firstName)
  const lastName = cleanDisplayName(s.lastName)

  if (!firstName || !lastName) {
    throw new SystemError(
      'Vorname und Nachname müssen angegeben werden.',
      'BAD_REQUEST'
    )
  }

  return {
    ...s,
    dateOfBirth: s.dateOfBirth || null,
    firstName,
    lastName,
  }
}
