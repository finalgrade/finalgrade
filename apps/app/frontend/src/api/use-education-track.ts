import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import { eq } from '@tanstack/db'
import { useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { studentSemesterCollection } from './db/student-semester.js'
import { useActiveSchoolYear, useSemester } from './queries.jsx'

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

export const useClassGroupHighestEducationTrack = (): Map<
  ClassGroup['id'],
  EducationTrack
> => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: semester } = useSemester(activeSchoolYear.semesterId)

  const { data } = useLiveQuery({
    query: (q) => {
      return q
        .from({ ss: studentSemesterCollection })
        .where(({ ss }) => eq(ss.schoolYearId, activeSchoolYear.schoolYearId))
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
        semester?.settings.educationTracks || [],
        uniqueEducationTracks
      )

      if (highestEducationTrack) {
        acc.set(classGroupId, highestEducationTrack)
      }

      return acc
    }, new Map<ClassGroup['id'], EducationTrack>())
  }, [data, semester])
}
