import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import type { OptionScope } from '@repo/api/library/entites/templates/options/option-config.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { and, eq, inArray, not, useLiveQuery } from '@tanstack/react-db'
import { useSearch } from '@tanstack/react-router'
import { first } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { semesterCollection } from '@/api/db/semester.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { useActiveSchoolYear, useHiddenStudents } from '@/api/queries.js'
import { useTemplateByName, useTemplateSemester } from '@/api/template-hooks.js'
import type { TabName } from './const.js'

export const useDocumentPageParams = (): {
  semesterId: Semester['id']
  isUiCollapsed: boolean
  studentId: Student['id']
  templateName: Template['name']
  pagesPerRow: number
  mode: 'document' | 'template'
  templateDetailsIsOpen: boolean
  activeBatchDialogTab: TabName
  classGroupId: ClassGroup['id']
  batchDialogIsOpen: boolean
  studentDetailsIsOpen: boolean
  printDialogIsOpen: boolean
} => {
  const {
    classGroupId,
    semesterId,
    isUiCollapsed,
    studentId,
    templateName,
    pagesPerRow,
    activeBatchDialogTab,
    mode,
    templateDetailsIsOpen,
    batchDialogIsOpen,
    studentDetailsIsOpen,
    printDialogIsOpen,
  } = useSearch({
    from: '/_authenticated/documents',
  })

  const { data: semester } = useLiveQuery({
    query: (q) =>
      q
        .from({ s: semesterCollection })
        .where(({ s }) => eq(s.id, semesterId))
        .findOne(),
  })

  const activeSchoolYear = useActiveSchoolYear()

  // if (
  //   semester?.schoolYearId &&
  //   activeSchoolYear.schoolYearId !== semester?.schoolYearId
  // ) {
  //   throw new Error('Semester does not belong to the active school year')
  // }

  return {
    activeBatchDialogTab,
    batchDialogIsOpen,
    classGroupId,
    isUiCollapsed,
    mode: mode || 'document',
    pagesPerRow,
    printDialogIsOpen,
    semesterId,
    studentDetailsIsOpen,
    studentId,
    templateDetailsIsOpen,
    templateName,
  }
}

export const useTemplateSemesterOptions = ({
  scope,
  semesterId,
  templateName,
}: {
  templateName: Template['name']
  scope: OptionScope
  semesterId: Semester['id']
}): OptionDefinition[] => {
  const { data: template } = useTemplateByName({ semesterId, templateName })

  const { data: templateSemester } = useTemplateSemester({
    templateName,
  })

  const hiddenOptionIds = templateSemester?.config.semesterOptionConfigs
    .filter((o) => o.hidden === true)
    .map((o) => o.optionId)

  return (
    template?.semesterOptionDefinitions.filter(
      (o) => !hiddenOptionIds?.includes(o.id)
    ) || []
  )
}

export const useStudents = ({
  classGroupId,
  semesterId,
}: {
  classGroupId: ClassGroup['id']
  semesterId: Semester['id']
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  const hiddenStudentIds = useHiddenStudents({ semesterId })

  return useLiveQuery({
    query: (q) => {
      if (!classGroupId || !semesterId) {
        return undefined
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin(
          { student: studentCollection },
          ({ student, studentSemester }) =>
            eq(studentSemester.studentId, student.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.semesterId, semesterId),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(studentSemester.classGroupId, classGroupId),
            not(inArray(studentSemester.studentId, hiddenStudentIds))
          )
        )
        .orderBy(({ student }) => student.lastName, 'asc')
    },
  })
}

export const useStudent = (studentId: Student['id']) => {
  const activeSchoolYear = useActiveSchoolYear()

  const { semesterId } = useDocumentPageParams()

  return useLiveQuery({
    query: (q) =>
      q
        .from({ student: studentCollection })
        .innerJoin(
          { studentSemester: studentSemesterCollection },
          ({ student, studentSemester }) =>
            eq(student.id, studentSemester.studentId)
        )
        .where(({ student }) => eq(student.id, studentId))
        .where(({ studentSemester }) =>
          eq(studentSemester.semesterId, semesterId)
        )
        .where(({ studentSemester }) =>
          eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId)
        )
        .findOne(),
  })
}

export const useClassGroup = () => {
  const { classGroupId: classgroupId } = useDocumentPageParams()
  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    query: (q) => {
      if (!classgroupId) {
        return undefined
      }

      return q
        .from({ classGroup: classGroupCollection })
        .where(({ classGroup }) => eq(classGroup.id, classgroupId))
        .where(({ classGroup }) =>
          eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
        )
        .findOne()
    },
  })
}

export const useIsLastSemester = (semesterId: Semester['id']) => {
  const { data: classGroup } = useClassGroup()

  const schoolYearId = classGroup?.schoolYearId

  const { data: semesters = [] } = useLiveQuery({
    query: (q) => {
      if (!schoolYearId) {
        return undefined
      }

      return q
        .from({ semester: semesterCollection })
        .where(({ semester }) => eq(semester.schoolYearId, schoolYearId))
        .orderBy(({ semester }) => semester.startsAt, 'desc')
    },
  })

  const lastSemester = first(semesters)

  if (!lastSemester) {
    return false
  }

  return lastSemester.id === semesterId
}
