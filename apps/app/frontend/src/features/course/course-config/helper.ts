import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { AchievementLevel } from '@repo/api/library/entites/student-subject-semester/student-subject-semester.js'

type AchievementLevelDisplayState =
  | 'basic'
  | 'extended'
  | 'advanced'
  | 'pending'
  | 'none'

export const getAchievementLevelDisplayState = ({
  enabled,
  achievementLevel,
  educationTrack,
}: {
  enabled: boolean
  achievementLevel: AchievementLevel | null
  educationTrack: EducationTrack
}): AchievementLevelDisplayState => {
  if (!enabled) {
    return 'none'
  }

  if (educationTrack === 'GYMNASIAL') {
    return 'advanced'
  }

  if (achievementLevel === null) {
    return 'pending'
  }

  if (achievementLevel === 'basic') {
    return 'basic'
  }

  if (achievementLevel === 'extended') {
    return 'extended'
  }

  return 'none'
}
