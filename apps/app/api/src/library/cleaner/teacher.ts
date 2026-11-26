import { SystemError } from '@repo/utils'
import { unique } from 'remeda'
import type { Teacher } from '../entites/teacher/teacher.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanTeacher = (teacher: Teacher): Teacher => {
  const firstName = cleanDisplayName(teacher.firstName)
  const lastName = cleanDisplayName(teacher.lastName)

  if (!firstName || !lastName) {
    throw new SystemError(
      'Vorname und Nachname müssen angegeben werden.',
      'BAD_REQUEST'
    )
  }

  return {
    ...teacher,
    academicTitle: cleanDisplayName(teacher.academicTitle),
    alias: unique(teacher.alias.map((a) => a.trim())),
    firstName,
    lastName,
    subjectIds: unique(teacher.subjectIds),
  }
}
