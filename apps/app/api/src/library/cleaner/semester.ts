import { SystemError } from '@repo/utils'
import { isSameDay } from 'date-fns'
import type { GradeLevel } from '../entites/gradelevel/gradelevel.js'
import type { Semester } from '../entites/semester/semester.js'
import type { SemesterGradeLevelConfig } from '../entites/semester/semester-config.js'
import { cleanDisplayName } from './helper/clean-display-name.js'
import { cleanGradeLevels } from './helper/clean-grade-levels.js'

export const cleanSemester = (semester: Semester): Semester => {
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

  const displayName = cleanDisplayName(semester.displayName)

  const startAt = semester.startsAt
  const endAt = semester.endsAt

  const cleanGradeLevelConfigByTrack: Semester['gradeLevelConfigByTrack'] = {}

  Object.entries(semester.gradeLevelConfigByTrack).forEach(
    ([educationTrack, educationTrackConfig]) => {
      Object.entries(educationTrackConfig).forEach(([gradeLevel, config]) => {
        const gradeLevelNumber = Number(gradeLevel) as GradeLevel

        if (!semester.settings.gradeLevels.includes(gradeLevelNumber)) {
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

        if (!cleanGradeLevelConfigByTrack[educationTrack]) {
          cleanGradeLevelConfigByTrack[educationTrack] = {}
        }

        cleanGradeLevelConfigByTrack[educationTrack][gradeLevelNumber] = {
          overrides: {
            dateOfReportIssue: configDateOfReportIssue || null,
            displayName: configDisplayName || null,
            endsAt:
              configEndsAt && !isSameDay(configEndsAt, endAt)
                ? configEndsAt
                : null,
            startsAt:
              configStartsAt && !isSameDay(configStartsAt, startAt)
                ? configStartsAt
                : null,
          },
        } satisfies SemesterGradeLevelConfig
      })
    }
  )

  return {
    ...semester,
    deletedAt: semester.deletedAt || null,
    displayName,
    endsAt: end,
    gradeLevelConfigByTrack: cleanGradeLevelConfigByTrack,
    settings: {
      ...semester.settings,
      gradeLevels: cleanGradeLevels(semester.settings.gradeLevels),
    },
    startsAt: start,
  }
}
