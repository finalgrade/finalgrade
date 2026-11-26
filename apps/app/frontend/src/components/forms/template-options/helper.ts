import type { DocumentDataOfAnyVersion } from '@repo/api/library/entites/document-data/output/types.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import { collectValidationMessages } from '@repo/document-validation'

export interface OptionVisibilityValues {
  gradeLevel: GradeLevel
  educationTracks: EducationTrack[]
  semesterIndex: number
  documentData: DocumentDataOfAnyVersion | null
}

export const optionIsVisble = (
  optionVisibility: OptionDefinition['visibility'],
  values: OptionVisibilityValues | undefined
): boolean => {
  if (!optionVisibility || !values) {
    return true
  }

  const { gradeLevel, educationTracks, semesterIndex } = values

  if (
    optionVisibility.gradeLevels &&
    !optionVisibility.gradeLevels.some((level) => gradeLevel === level)
  ) {
    return false
  }

  if (
    optionVisibility.educationTracks &&
    !optionVisibility.educationTracks.some((track) =>
      educationTracks.includes(track)
    )
  ) {
    return false
  }

  if (
    optionVisibility.semesterIndex !== undefined &&
    optionVisibility.semesterIndex !== semesterIndex
  ) {
    return false
  }

  if (
    optionVisibility.rules &&
    optionVisibility.rules.length > 0 &&
    values.documentData
  ) {
    const someRulesMatching =
      collectValidationMessages(
        values.documentData,
        optionVisibility.rules || []
      ).length > 0

    return someRulesMatching
  }

  return true
}
