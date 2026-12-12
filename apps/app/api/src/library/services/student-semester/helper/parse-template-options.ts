import { getByKey, SystemError } from '@repo/utils'
import { unique } from 'remeda'
import type { Semester } from '#api/library/entites/semester/semester.js'
import type { StudentSemester } from '#api/library/entites/student-semester/student-semester.js'
import type { OptionId } from '#api/library/entites/templates/options/option-id.js'
import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import type {
  Template,
  TemplateRelease,
} from '#api/library/entites/templates/template.js'

type MinimalSemester = Pick<Semester, 'id' | 'startsAt' | 'endsAt'>

type MinimalTemplateRelease = {
  name: Template['name']
  semesterOptionDefinitions: TemplateRelease['semesterOptionDefinitions']
}

export interface StudentSemsterTemplateOptionOverrides {
  studentId: StudentSemester['studentId']
  semesterId: StudentSemester['semesterId']
  templateOptionValueOverrides: OptionValueOverrideMap
}

// ensure we regard the persistence of the option definitions
export const getPersistentTemplateOptionsPerSemester = ({
  studentSemesterTemplateOverrides,
  templateRelease,
  semesters,
}: {
  studentSemesterTemplateOverrides: StudentSemsterTemplateOptionOverrides[]
  templateRelease: MinimalTemplateRelease
  semesters: MinimalSemester[]
}): Map<Semester['id'], OptionValueOverrideMap> => {
  const semesterMap = new Map<Semester['id'], MinimalSemester>()
  semesters.forEach((semester) => {
    semesterMap.set(semester.id, semester)
  })

  const studentIds = unique(
    studentSemesterTemplateOverrides.map((s) => s.studentId)
  )

  if (studentIds.length > 1) {
    throw new SystemError(
      'this method only supports a single studentId',
      'BAD_REQUEST'
    )
  }

  const createLastDominantTemplateOptionValueMapKey = ({
    optionId,
    studentId,
    templateName,
  }: {
    studentId: StudentSemsterTemplateOptionOverrides['studentId']
    templateName: MinimalTemplateRelease['name']
    optionId: OptionId
  }) => {
    return `${studentId}-${templateName}-${optionId}`
  }

  const lastDominantTemplateOptionValueMap = new Map<
    string,
    OptionValueOverrideMap[OptionId] | null
  >()

  const sortedStudentSemesters = studentSemesterTemplateOverrides.toSorted(
    (a, b) => {
      const semesterA = semesterMap.get(a.semesterId)
      const semesterB = semesterMap.get(b.semesterId)

      if (!semesterA || !semesterB) {
        return 0
      }

      return (
        new Date(semesterA.startsAt).getTime() -
        new Date(semesterB.startsAt).getTime()
      )
    }
  )

  const resultMap = new Map<Semester['id'], OptionValueOverrideMap>()

  sortedStudentSemesters.forEach((studentSemester) => {
    const nextTemplateSemesterOptionsOverrides =
      studentSemester.templateOptionValueOverrides

    const semester = semesterMap.get(studentSemester.semesterId)

    if (!semester) {
      return
    }

    templateRelease.semesterOptionDefinitions.forEach((optionDefinition) => {
      const optionId = optionDefinition.id

      const shouldUseValueOfLastSemesters =
        optionDefinition.persistence === 'reset-schoolyear' ||
        optionDefinition.persistence === 'permanent'

      if (!shouldUseValueOfLastSemesters) {
        // we just handle persistence options
        return
      }

      const overrideValue = getByKey(
        nextTemplateSemesterOptionsOverrides,
        optionId
      )

      const lastDominantOverrideValue = lastDominantTemplateOptionValueMap.get(
        createLastDominantTemplateOptionValueMapKey({
          optionId,
          studentId: studentSemester.studentId,
          templateName: templateRelease.name,
        })
      )

      if (
        !overrideValue &&
        shouldUseValueOfLastSemesters &&
        lastDominantOverrideValue
      ) {
        const optionMap = resultMap.getOrInsert(studentSemester.semesterId, {})

        optionMap[optionId] = lastDominantOverrideValue

        return
      }

      if (overrideValue && shouldUseValueOfLastSemesters) {
        // we dont do
        // optionMap[optionId] = overrideValue
        // here, because we only want those values in the optionMap,
        // that was taken from other semesters

        // else: this is the dominant value
        lastDominantTemplateOptionValueMap.set(
          createLastDominantTemplateOptionValueMapKey({
            optionId,
            studentId: studentSemester.studentId,
            templateName: templateRelease.name,
          }),
          overrideValue
        )
      }
    })
  })

  return resultMap
}
