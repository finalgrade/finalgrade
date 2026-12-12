import type { SchoolYearId } from '../../semester/school-year-id.js'
import type { TemplateRelease } from '../template.js'

export const getTemplateReleaseBySemester = <
  T extends {
    validFromSemester: TemplateRelease['validFromSemester']
  },
>({
  schoolYearId,
  semesterIndex,
  templateReleases,
}: {
  templateReleases: readonly T[]
  semesterIndex: number
  schoolYearId: SchoolYearId
}): T | null => {
  const release = templateReleases
    .toSorted(
      (a, b) =>
        b.validFromSemester.schoolYearId - a.validFromSemester.schoolYearId ||
        b.validFromSemester.semesterIndex - a.validFromSemester.semesterIndex
    )
    .find(
      ({ validFromSemester }) =>
        validFromSemester.schoolYearId < schoolYearId ||
        (validFromSemester.schoolYearId === schoolYearId &&
          validFromSemester.semesterIndex <= semesterIndex)
    )

  if (!release) {
    return null
  }

  return release
}
