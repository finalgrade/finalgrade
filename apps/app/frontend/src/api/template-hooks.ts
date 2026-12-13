import { getDefaultTemplateOptionValues } from '@repo/api/library/contracts/document-data/v1/helper.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { OptionValueOverrideMap } from '@repo/api/library/entites/templates/options/option-override.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { getTemplateOptionConfigsOverrideMap } from '@repo/api/library/services/document/helper/option-helper.js'
import {
  resolveSemesterOptions,
  type SemesterOptionLayer,
} from '@repo/api/library/services/document/helper/resolve-semester-options.js'
import {
  resolveStyleOptions,
  type StyleOptionLayer,
} from '@repo/api/library/services/document/helper/resolve-style-options.js'
import type { ResolvedOptionValueDetailsMap } from '@repo/api/library/services/document/helper/types.js'
import { getPersistentTemplateOptionsPerSemester } from '@repo/api/library/services/student-semester/helper/parse-template-options.js'
import { getByKey } from '@repo/utils'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { first } from 'remeda'
import { templateCollection } from '@/api/db/template.js'
import { studentSemesterCollection } from './db/student-semester.js'
import { templateContentCollection } from './db/template-content.js'
import { templateSemesterCollection } from './db/template-semester.js'
import { useActiveSchoolYear } from './queries.jsx'

export const useTemplateByName = ({
  templateName,
  semesterId,
}: {
  templateName: Template['name']
  semesterId: Semester['id'] | null
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    query: (q) => {
      if (!templateName || !semesterId) {
        return undefined
      }

      return q
        .from({ template: templateCollection })
        .where(({ template }) =>
          and(
            eq(template.name, templateName),
            eq(template.semesterId, semesterId),
            eq(template.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .findOne()
    },
  })
}

export const useTemplateContent = ({
  templateName,
  semesterId,
}: {
  templateName: Template['name']
  semesterId: Semester['id'] | null
}) => {
  const activeSchoolYear = useActiveSchoolYear()
  return useLiveQuery({
    query: (q) => {
      if (!templateName || !semesterId) {
        return undefined
      }

      return q
        .from({ template: templateContentCollection })
        .where(({ template }) =>
          and(
            eq(template.name, templateName),
            eq(template.semesterId, semesterId),
            eq(template.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .findOne()
    },
  })
}

export const useTemplateSemester = ({
  templateName,
}: {
  templateName: Template['name']
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    query: (q) => {
      // we just save the config for the school year for now
      // so we take the first semester
      const firstSemesterId = first(activeSchoolYear.semesters)?.id

      if (!templateName || !firstSemesterId) {
        return undefined
      }

      return q
        .from({ templateSemester: templateSemesterCollection })
        .where(({ templateSemester }) =>
          and(
            eq(templateSemester.templateName, templateName),
            eq(templateSemester.semesterId, firstSemesterId),
            eq(templateSemester.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .findOne()
    },
  })
}

const usePersistentTemplateOptions = ({
  studentId,
  templateName,
  semesterId,
}: {
  studentId: Student['id'] | null
  templateName: Template['name']
  semesterId: Semester['id'] | null
}): OptionValueOverrideMap => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: studentSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear || !studentId) {
        return undefined
      }

      return q
        .from({ ss: studentSemesterCollection })
        .where(({ ss }) =>
          and(
            eq(ss.schoolYearId, activeSchoolYear.schoolYearId),
            eq(ss.studentId, studentId)
          )
        )
    },
  })

  const { data: template } = useTemplateByName({
    semesterId,
    templateName,
  })

  return useMemo(() => {
    if (
      activeSchoolYear.semesters.length === 0 ||
      !template ||
      studentSemesters.length === 0 ||
      !semesterId
    ) {
      return {} as OptionValueOverrideMap
    }

    const acticeSemester = activeSchoolYear.semesters.find(
      (s) => s.id === semesterId
    )

    const activeSemesterEndsAt =
      acticeSemester?.endsAt ?? new Date().toISOString()

    return (
      getPersistentTemplateOptionsPerSemester({
        semesters: activeSchoolYear.semesters.map((s) => ({
          endsAt: s.endsAt,
          id: s.id,
          startsAt: s.startsAt,
        })),
        studentSemesterTemplateOverrides: studentSemesters.map((s) => ({
          semesterId: s.semesterId,
          studentId: s.studentId,
          templateOptionValueOverrides:
            getByKey(
              s.config.templateSemesterOptionsOverrideMap,
              templateName
            ) || {},
        })),
        templateRelease: {
          name: template.name,
          semesterOptionDefinitions: template.semesterOptionDefinitions,
        },
      }).get(semesterId) ?? ({} as OptionValueOverrideMap)
    )
  }, [
    template,
    activeSchoolYear.semesters,
    studentSemesters,
    semesterId,
    templateName,
  ])
}

export interface SemesterOptionsResolverResult {
  resolvedSemesterOptions: ResolvedOptionValueDetailsMap<SemesterOptionLayer>
}

export const useSemesterOptionsResolver = ({
  templateName,
  semesterId,
  studentId,
}: {
  templateName: Template['name']
  semesterId: Semester['id'] | null
  studentId: Student['id'] | null
}): SemesterOptionsResolverResult => {
  const { data: template } = useTemplateByName({ semesterId, templateName })

  const { data: templateSemester } = useTemplateSemester({
    templateName,
  })

  const defaults = useMemo(
    () =>
      getDefaultTemplateOptionValues({
        optionDefinitions: template?.semesterOptionDefinitions ?? [],
      }),
    [template]
  )

  const templateDefaultsOverrides = useMemo(
    () =>
      getTemplateOptionConfigsOverrideMap(
        templateSemester?.config.semesterOptionConfigs ?? []
      ),
    [templateSemester]
  )

  const persistedSemesterOptionOverrides = usePersistentTemplateOptions({
    semesterId,
    studentId,
    templateName,
  })

  const resolvedSemesterOptions = useMemo(() => {
    return resolveSemesterOptions({
      defaultOptionValues: defaults,
      persistedSemesterOptionOverrides,
      studentOptionValueOverrides: undefined,
      templateDefaultsOverrides,
    })
  }, [defaults, templateDefaultsOverrides, persistedSemesterOptionOverrides])

  return { resolvedSemesterOptions }
}

export interface StyleOptionsResolverResult {
  resolvedStyleOptions: ResolvedOptionValueDetailsMap<StyleOptionLayer>
}

export const useStyleOptionsResolver = (
  templateName: Template['name']
): StyleOptionsResolverResult => {
  const activeSchoolYear = useActiveSchoolYear()
  const { data: template } = useTemplateByName({
    semesterId: activeSchoolYear.semesterId || null,
    templateName,
  })

  const { data: templateSemester } = useTemplateSemester({
    templateName,
  })

  const defaults = useMemo(
    () =>
      getDefaultTemplateOptionValues({
        optionDefinitions: template?.styleOptionDefinitions ?? [],
      }),
    [template]
  )

  const templateDefaultsOverrides = useMemo(
    () => templateSemester?.config.styleOptionConfigs ?? {},
    [templateSemester]
  )

  const resolvedStyleOptions = useMemo(
    () =>
      resolveStyleOptions({
        classgroupStylePresetOverride: {},
        defaultOptionValues: defaults,
        gradeLevelStylePresetOverrides: {},
        templateDefaultsOverrides,
      }),
    [defaults, templateDefaultsOverrides]
  )

  return { resolvedStyleOptions }
}
