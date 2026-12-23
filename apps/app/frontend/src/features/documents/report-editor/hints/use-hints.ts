import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { collectValidationMessages } from '@repo/document-validation'
import { getByKey, isEmptyValue } from '@repo/utils'
import { useMemo, useState } from 'react'
import { unique } from 'remeda'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useTemplateByName } from '@/api/template-hooks.js'
import { optionIsVisble } from '@/components/forms/template-options/helper.js'
import { useClassGroup, useDocumentPageParams, useStudents } from '../hooks.js'
import { useSubscribeToDocumentData } from '../use-subscribe-to-document-data.jsx'
import { getSystemValidations } from './system-hints.js'

export interface Hint {
  level: 'error' | 'warning'
  title: string
  description: string
}

export const useHints = (): Hint[] => {
  const { studentId, semesterId, templateName, classGroupId } =
    useDocumentPageParams()

  const activeSchoolYear = useActiveSchoolYear()

  const { data: template } = useTemplateByName({ semesterId, templateName })

  const { data: classGroup } = useClassGroup()

  const { data: students = [] } = useStudents({
    classGroupId,
    semesterId,
  })

  const educationTracks = useMemo(() => {
    return unique(
      students.map((student) => student.studentSemester.config.educationTrack)
    )
  }, [students])

  const [documentValidationErrors, setDocumentValidationErrors] = useState<
    Hint[]
  >([])

  const semesterIndex = useMemo(() => {
    return (
      activeSchoolYear.semesters.find((semester) => semester.id === semesterId)
        ?.index ?? -1
    )
  }, [activeSchoolYear.semesters, semesterId])

  useSubscribeToDocumentData({
    classGroupId,
    onDocumentDataChange: ({ documentData }) => {
      // make sure this runs after classgroupId change,
      // because some validation errors might be deprecated after classgroupId change,
      // and we want to remove them from the list of errors

      const templateValidationRuleMessages = collectValidationMessages(
        documentData,
        template?.validations ?? []
      )

      const allRequiredAndVisibleTemplateOptions = [
        ...(template?.semesterOptionDefinitions || []).map((option) => ({
          ...option,
          value: getByKey(
            documentData.activeSemester?.semesterOptions,
            option.id
          ),
        })),
        ...(template?.styleOptionDefinitions || []).map((option) => ({
          ...option,
          value: getByKey(documentData.activeSemester?.styleOptions, option.id),
        })),
      ].filter(
        (option) =>
          'required' in option &&
          option.required === true &&
          optionIsVisble(option.visibility, {
            documentData,
            educationTracks,
            gradeLevel: classGroup?.gradeLevel || (0 as GradeLevel),
            semesterIndex,
          })
      )

      const templateRequiredOptionsWarnings: Hint[] =
        allRequiredAndVisibleTemplateOptions
          .filter((option) => {
            if (isEmptyValue(option.value)) {
              return true
            }

            return false
          })
          .map((option) => ({
            description: `Die Einstellung "${option.label}" muss gesetzt werden.`,
            level: 'error',
            title: `Die Option "${option.label}" ist erforderlich.`,
          }))

      const systemHints = getSystemValidations(
        documentData,
        template?.documentType ?? null
      )

      const mergedErrors = [
        ...templateRequiredOptionsWarnings,
        ...templateValidationRuleMessages.map((error) => ({
          description: error.description,
          level: error.level || 'warning',
          title: error.title,
        })),
        ...systemHints,
      ]

      const isEqual =
        mergedErrors.length === documentValidationErrors.length &&
        mergedErrors.every((error, index) => {
          const existingError = documentValidationErrors[index]
          return (
            error.title === existingError.title &&
            error.description === existingError.description &&
            error.level === existingError.level
          )
        })

      if (!isEqual) {
        setDocumentValidationErrors(
          templateRequiredOptionsWarnings
            .concat(
              templateValidationRuleMessages.map((error) => ({
                description: error.description,
                level: error.level || 'warning',
                title: error.title,
              }))
            )
            .concat(systemHints)
        )
      }
    },
    schoolYearId: activeSchoolYear.schoolYearId,
    semesterId,
    studentId,
    templateName,
  })

  return documentValidationErrors
    .map((error) => ({
      description: error.description,
      level: error.level,
      title: error.title,
    }))
    .sort((a, b) => {
      if (a.level === b.level) {
        return 0
      }

      return a.level === 'error' ? -1 : 1
    })
}
