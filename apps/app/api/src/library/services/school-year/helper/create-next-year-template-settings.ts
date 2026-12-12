import { getByKey } from '@repo/utils'
import { first } from 'remeda'
import type { Semester } from '#api/library/entites/semester/semester.js'
import type { StudentSemesterConfig } from '#api/library/entites/student-semester/student-semester-config.js'
import { getTemplateReleaseBySemester } from '#api/library/entites/templates/helper/get-template-by-date.js'
import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import type { Template } from '#api/library/entites/templates/template.js'
import type { StudentSemsterTemplateOptionOverrides } from '../../student-semester/helper/parse-template-options.js'

export const createNextYearTemplateOptionValues = ({
  semesterMap,
  studentSemesterTemplateOverrideMap,
  templateMap,
}: {
  templateMap: Map<Template['name'], Template>
  studentSemesterTemplateOverrideMap: Map<
    Template['name'],
    StudentSemsterTemplateOptionOverrides[]
  >
  semesterMap: Map<Semester['id'], Semester>
}): StudentSemesterConfig['templateSemesterOptionsOverrideMap'] => {
  const nextTemplateSemesterOptionsOverrideMap: StudentSemesterConfig['templateSemesterOptionsOverrideMap'] =
    {}

  const schoolYearId = first(Array.from(semesterMap.values()))?.schoolYearId

  if (!schoolYearId) {
    throw new Error('No semesters found in semesterMap')
  }

  const lastSemesterIndex = semesterMap.size - 1

  studentSemesterTemplateOverrideMap.forEach(
    (studentSemesterTemplateOverrides, templateId) => {
      const template = templateMap.get(templateId)

      if (!template) {
        return
      }

      const templateRelease = getTemplateReleaseBySemester({
        schoolYearId,
        semesterIndex: lastSemesterIndex,
        templateReleases: template.releases,
      })

      const sortedStudentSemesterTemplateOverrides =
        studentSemesterTemplateOverrides.toSorted((a, b) => {
          const semesterA = semesterMap.get(a.semesterId)
          const semesterB = semesterMap.get(b.semesterId)

          if (!semesterA || !semesterB) {
            return 0
          }

          return (
            new Date(semesterA.startsAt).getTime() -
            new Date(semesterB.startsAt).getTime()
          )
        })

      const finaleTemplateOptionMap =
        sortedStudentSemesterTemplateOverrides.reduce((acc, next) => {
          Object.entries(next.templateOptionValueOverrides).forEach(
            ([optionId, value]) => {
              const optionDefinition =
                templateRelease?.semesterOptionDefinitions.find(
                  (option) => option.id === optionId
                )

              if (optionDefinition?.persistence === 'permanent') {
                acc[optionId] = value
              }
            }
          )
          return acc
        }, {} as OptionValueOverrideMap)

      templateRelease?.semesterOptionDefinitions.forEach((optionDefinition) => {
        const optionValue = getByKey(
          finaleTemplateOptionMap,
          optionDefinition.id
        )

        if (!optionValue) {
          return
        }

        if (optionDefinition.persistence === 'permanent') {
          if (!nextTemplateSemesterOptionsOverrideMap[templateId]) {
            nextTemplateSemesterOptionsOverrideMap[templateId] = {}
          }

          nextTemplateSemesterOptionsOverrideMap[templateId] = {
            ...nextTemplateSemesterOptionsOverrideMap[templateId],
            [optionDefinition.id]: optionValue,
          }
        }
      })
    }
  )

  return nextTemplateSemesterOptionsOverrideMap
}
