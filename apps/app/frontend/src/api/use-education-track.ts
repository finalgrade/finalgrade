import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import { eq } from '@tanstack/db'
import { useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { useSettings } from './db/settings.js'
import { studentSemesterCollection } from './db/student-semester.js'

export const getHighestEducationTrack = (
  educationTrackSettings: EducationTrack[],
  educationTracks: EducationTrack[]
): EducationTrack | null => {
  const uniqueEducationTracks = Array.from(new Set(educationTracks))

  let result: EducationTrack | null = null

  if (educationTrackSettings.length <= 1) {
    return uniqueEducationTracks[0] ?? null
  }

  educationTrackSettings.forEach((educationTrack) => {
    if (result) {
      return
    }

    if (!uniqueEducationTracks.includes(educationTrack)) {
      return
    }

    if (educationTrack === 'GYMNASIAL') {
      result = 'GYMNASIAL'
      return
    }

    if (educationTrack === 'INTERMEDIATE_SECONDARY') {
      result = 'INTERMEDIATE_SECONDARY'
      return
    }

    if (educationTrack === 'LOWER_SECONDARY') {
      result = 'LOWER_SECONDARY'
      return
    }

    result = educationTrack
  })

  return result
}

export const useClassGroupHighestEducationTrack = (
  schoolYearId: SchoolYearId
): Map<ClassGroup['id'], EducationTrack> => {
  const settings = useSettings()

  const { data } = useLiveQuery({
    query: (q) => {
      if (!schoolYearId) {
        return null
      }

      return q
        .from({ ss: studentSemesterCollection })
        .where(({ ss }) => eq(ss.schoolYearId, schoolYearId))
    },
  })

  return useMemo(() => {
    const result = new Map<ClassGroup['id'], EducationTrack[]>()

    data?.forEach((studentSemester) => {
      if (!studentSemester.classGroupId) {
        return
      }

      result
        .getOrInsert(studentSemester.classGroupId, [])
        .push(studentSemester.config.educationTrack)
    })

    return result.entries().reduce((acc, [classGroupId, educationTracks]) => {
      const uniqueEducationTracks = Array.from(new Set(educationTracks))

      const highestEducationTrack = getHighestEducationTrack(
        settings?.educationTracks || [],
        uniqueEducationTracks
      )

      if (highestEducationTrack) {
        acc.set(classGroupId, highestEducationTrack)
      }

      return acc
    }, new Map<ClassGroup['id'], EducationTrack>())
  }, [data, settings?.educationTracks])
}
