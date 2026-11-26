import { inRange, SystemError } from '@repo/utils'
import { isSameDay } from 'date-fns'
import { deprecated_createSemesterDisplayName } from '../entites/semester/helper/semester-displayname.js'
import type { Semester } from '../entites/semester/semester.js'
import type { SemesterGradeLevelConfig } from '../entites/semester/semester-config.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanSemester = (
  semester: Semester,
  opts: {
    semesterIndex: number
    minGradeLevel: number
    maxGradeLevel: number
  }
): Semester => {
  const start = semester.startsAt
  const end = semester.endsAt

  if (!start || !end) {
    throw new SystemError(
      'The start and end dates of a semester must be defined.',
      'BAD_REQUEST'
    )
  }

  if (end < start) {
    throw new SystemError(
      'The end date of a semester cannot be before the start date.',
      'BAD_REQUEST'
    )
  }

  const displayName =
    cleanDisplayName(semester.displayName) ||
    deprecated_createSemesterDisplayName(opts.semesterIndex)

  const startAt = semester.startsAt
  const endAt = semester.endsAt

  const cleanGradeLevelConfig: Semester['gradeLevelConfig'] = {}

  Object.entries(semester.gradeLevelConfig).forEach(([gradeLevel, config]) => {
    const gradeLevelNumber = Number(gradeLevel)

    if (
      !inRange(gradeLevelNumber, opts.minGradeLevel, opts.maxGradeLevel + 1)
    ) {
      return
    }

    const configDisplayName = cleanDisplayName(
      config.overrides.displayName || ''
    )
    const configStartsAt = config.overrides.startsAt
    const configEndsAt = config.overrides.endsAt
    const configDateOfReportIssue = config.overrides.dateOfReportIssue

    const allEmpty =
      !configDisplayName &&
      !configStartsAt &&
      !configEndsAt &&
      !configDateOfReportIssue

    if (allEmpty) {
      return
    }

    if (configStartsAt && configEndsAt && configEndsAt < configStartsAt) {
      throw new SystemError(
        'The end date of a grade level cannot be before the start date.',
        'BAD_REQUEST'
      )
    }

    cleanGradeLevelConfig[gradeLevelNumber] = {
      overrides: {
        dateOfReportIssue: configDateOfReportIssue || null,
        displayName: configDisplayName || null,
        endsAt:
          configEndsAt && !isSameDay(configEndsAt, endAt) ? configEndsAt : null,
        startsAt:
          configStartsAt && !isSameDay(configStartsAt, startAt)
            ? configStartsAt
            : null,
      },
    } satisfies SemesterGradeLevelConfig
  })

  return {
    ...semester,
    deletedAt: semester.deletedAt || null,
    displayName,
    endsAt: end,
    gradeLevelConfig: cleanGradeLevelConfig,
    startsAt: start,
  }
}
