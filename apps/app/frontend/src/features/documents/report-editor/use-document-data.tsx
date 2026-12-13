import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { DocumentData } from '@repo/api/library/entites/document-data/document-data.js'
import { getClassGroupsDocumentData } from '@repo/api/library/entites/document-data/output/create-document-data.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { assessmentCollection } from '@/api/db/assessment.js'
import { classGroupTeacherCollection } from '@/api/db/classgroup-teacher.js'
import { courseConfigCollection } from '@/api/db/course-config.js'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { curriculumItemSemesterCollection } from '@/api/db/curriculum-item-semesters.js'
import { gradeCollection } from '@/api/db/grade.js'
import { useSettings } from '@/api/db/settings.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { studentSubjectAssignmentCollection } from '@/api/db/student-subject-assignment.js'
import { studentSubjectSemesterCollection } from '@/api/db/student-subject-semester.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { templateSemesterCollection } from '@/api/db/template-semester.js'
import {
  useActiveSchoolYear,
  useCalculationSettingList,
  useTeachers,
  useTextTemplates,
} from '@/api/queries.js'
import { useTemplateByName } from '@/api/template-hooks.js'
import { useClassGroup } from './hooks.js'

export const useClassGroupsDocumentData = ({
  classGroupId,
  semesterId,
  templateName,
}: {
  semesterId: Semester['id']
  classGroupId: ClassGroup['id']
  templateName: Template['name']
}): {
  data: DocumentData[]
} => {
  const activeSchoolYear = useActiveSchoolYear()

  const semesters = activeSchoolYear.semesters

  const { data: classGroup } = useClassGroup()

  const { data: calculationSettings = [] } = useCalculationSettingList()

  const { data: textTemplates = [] } = useTextTemplates()

  const { data: template } = useTemplateByName({
    semesterId,
    templateName,
  })

  const { data: templateSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear) {
        return undefined
      }

      return q
        .from({ ts: templateSemesterCollection })
        .where(({ ts }) => eq(ts.schoolYearId, activeSchoolYear.schoolYearId))
    },
  })

  const { data: curriculumItems = [] } = useLiveQuery({
    query: (q) => {
      return q.from({ s: curriculumItemCollection })
    },
  })

  const { data: subjects = [] } = useLiveQuery({
    query: (q) => {
      return q.from({ s: subjectCollection })
    },
  })

  const { data: subjectSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear) {
        return undefined
      }

      return q
        .from({ ss: subjectSemesterCollection })
        .where(({ ss }) => eq(ss.schoolYearId, activeSchoolYear.schoolYearId))
    },
  })

  const { data: curriculumItemSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear) {
        return undefined
      }

      return q
        .from({ cis: curriculumItemSemesterCollection })
        .where(({ cis }) =>
          and(
            eq(cis.schoolYearId, activeSchoolYear.schoolYearId),
            eq(cis.active, true)
          )
        )
    },
  })

  const settings = useSettings()

  const { data: studentSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear || !classGroupId) {
        return undefined
      }

      return q
        .from({ ss: studentSemesterCollection })
        .where(({ ss }) =>
          and(
            eq(ss.schoolYearId, activeSchoolYear.schoolYearId),
            eq(ss.classGroupId, classGroupId)
          )
        )
    },
  })

  const classGroupStudentIds = useMemo(
    () =>
      studentSemesters
        .map((studentSemester) => studentSemester.studentId)
        .sort(),
    [studentSemesters]
  )

  const { data: teachers = [] } = useTeachers()

  const { data: classGroupTeachers = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear || !classGroupId) {
        return undefined
      }

      return q
        .from({ cgt: classGroupTeacherCollection })
        .where(({ cgt }) =>
          and(
            eq(cgt.schoolYearId, activeSchoolYear.schoolYearId),
            eq(cgt.classGroupId, classGroupId)
          )
        )
    },
  })

  const { data: students = [] } = useLiveQuery({
    query: (q) => {
      return q
        .from({ s: studentCollection })
        .where(({ s }) => inArray(s.id, classGroupStudentIds))
    },
  })

  const { data: studentSubjectAssignments = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear || !classGroupId) {
        return undefined
      }

      return q
        .from({ s: studentSubjectAssignmentCollection })
        .where(({ s }) =>
          and(
            eq(s.schoolYearId, activeSchoolYear.schoolYearId),
            inArray(s.studentId, classGroupStudentIds)
          )
        )
    },
  })

  const { data: studentSubjectSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (
        !activeSchoolYear ||
        !classGroupId ||
        !semesters.length ||
        !classGroupStudentIds.length
      ) {
        return undefined
      }

      return q.from({ s: studentSubjectSemesterCollection }).where(({ s }) =>
        and(
          inArray(
            s.semesterId,
            semesters.map((s) => s.id)
          ),
          inArray(s.studentId, classGroupStudentIds),
          inArray(
            s.subjectId,
            subjects.map((s) => s.id)
          )
        )
      )
    },
  })

  const { data: courseConfigs = [] } = useLiveQuery({
    query: (q) => {
      if (
        !activeSchoolYear ||
        !classGroupId ||
        !semesters.length ||
        !classGroupStudentIds.length
      ) {
        return undefined
      }

      return q.from({ g: courseConfigCollection }).where(({ g }) =>
        and(
          eq(g.schoolYearId, activeSchoolYear.schoolYearId),
          // todo: propper filtering
          // or(eq(g.classGroupId, classGroupId), eq(g.classGroupId, null)),
          // or(
          //   inArray(g.teachingGroupId, teachingGroupIds),
          //   eq(g.teachingGroupId, null)
          // ),
          inArray(
            g.subjectId,
            subjects.map((s) => s.id)
          )
        )
      )
    },
  })

  const { data: assessments = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear || !classGroupId) {
        return undefined
      }

      return q
        .from({ a: assessmentCollection })
        .where(({ a }) =>
          and(
            eq(a.schoolYearId, activeSchoolYear.schoolYearId),
            eq(a.classGroupId, classGroupId)
          )
        )
    },
  })

  const { data: grades = [] } = useLiveQuery({
    query: (q) => {
      if (!activeSchoolYear) {
        return undefined
      }

      const assessmentIds = assessments.map((assessment) => assessment.id)

      return q
        .from({ a: gradeCollection })
        .where(({ a }) =>
          and(
            inArray(a.assessmentId, assessmentIds),
            inArray(a.studentId, classGroupStudentIds)
          )
        )
    },
  })

  return useMemo(() => {
    if (!classGroup || !settings || !template) {
      return { data: [] }
    }

    const documentDataOfClassGroup = getClassGroupsDocumentData({
      activeSemesterId: semesterId,
      assessments,
      calculationSettings,
      classGroup,
      classGroupTeachers,
      courseConfigs,
      curriculumItemSemesters,
      curriculumItems,
      grades,
      semesters,
      settings,
      studentSemesters,
      studentSubjectAssignments,
      studentSubjectSemesters,
      students,
      subjectSemesters,
      subjects,
      teachers,
      template: {
        name: template.name,
        release: {
          documentDataVersion: template.documentDataVersion,
          semesterOptionDefinitions: template.semesterOptionDefinitions,
          styleOptionDefinitions: template.styleOptionDefinitions,
          stylePresets: template.stylePresets,
          validFromSemester: template.validFromSemester,
        },
      },
      templateSemesters,
      textTemplates,
    })

    return { data: documentDataOfClassGroup }
  }, [
    assessments,
    calculationSettings,
    curriculumItems,
    curriculumItemSemesters,
    classGroup,
    grades,
    semesters,
    settings,
    studentSemesters,
    studentSubjectAssignments,
    studentSubjectSemesters,
    students,
    subjectSemesters,
    subjects,
    textTemplates,
    template,
    templateSemesters,
    semesterId,
    teachers,
    classGroupTeachers,
    courseConfigs,
  ])
}
