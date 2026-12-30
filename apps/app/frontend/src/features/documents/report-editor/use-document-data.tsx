import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { DocumentData } from '@repo/api/library/entites/document-data/document-data.js'
import { getClassGroupsDocumentData } from '@repo/api/library/entites/document-data/output/create-document-data.js'
import { getDocumentSchoolYearIds } from '@repo/api/library/entites/document-data/output/resolve-student-document-semesters.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { assessmentCollection } from '@/api/db/assessment.js'
import { classGroupCollection } from '@/api/db/class-group.js'
import { classGroupTeacherCollection } from '@/api/db/classgroup-teacher.js'
import { courseConfigCollection } from '@/api/db/course-config.js'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { curriculumItemSemesterCollection } from '@/api/db/curriculum-item-semesters.js'
import { gradeCollection } from '@/api/db/grade.js'
import { semesterCollection } from '@/api/db/semester.js'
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

  const windowSchoolYearIds = useMemo(
    () => getDocumentSchoolYearIds(activeSchoolYear.schoolYearId),
    [activeSchoolYear.schoolYearId]
  )

  const { data: semesters = [] } = useLiveQuery({
    query: (q) =>
      q
        .from({ semester: semesterCollection })
        .where(({ semester }) =>
          inArray(semester.schoolYearId, windowSchoolYearIds)
        )
        .orderBy(({ semester }) => semester.startsAt, 'asc'),
  })

  const { data: classGroup } = useClassGroup()

  const { data: classGroups = [] } = useLiveQuery({
    query: (q) =>
      q
        .from({ cg: classGroupCollection })
        .where(({ cg }) => inArray(cg.schoolYearId, windowSchoolYearIds)),
  })

  const windowClassGroupIds = useMemo(
    () => classGroups.map((windowClassGroup) => windowClassGroup.id),
    [classGroups]
  )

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
        .where(({ ts }) => inArray(ts.schoolYearId, windowSchoolYearIds))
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
        .where(({ ss }) => inArray(ss.schoolYearId, windowSchoolYearIds))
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
            inArray(cis.schoolYearId, windowSchoolYearIds),
            eq(cis.active, true)
          )
        )
    },
  })

  const { data: windowStudentSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!classGroupId || !windowClassGroupIds.length) {
        return undefined
      }

      return q
        .from({ ss: studentSemesterCollection })
        .where(({ ss }) =>
          and(
            inArray(ss.schoolYearId, windowSchoolYearIds),
            inArray(ss.classGroupId, windowClassGroupIds)
          )
        )
    },
  })

  const classGroupStudentIds = useMemo(
    () =>
      windowStudentSemesters
        .filter(
          (studentSemester) =>
            studentSemester.schoolYearId === activeSchoolYear.schoolYearId &&
            studentSemester.classGroupId === classGroupId
        )
        .map((studentSemester) => studentSemester.studentId)
        .sort(),
    [activeSchoolYear.schoolYearId, classGroupId, windowStudentSemesters]
  )

  const studentSemesters = useMemo(() => {
    const classGroupStudentIdSet = new Set(classGroupStudentIds)

    return windowStudentSemesters.filter((studentSemester) =>
      classGroupStudentIdSet.has(studentSemester.studentId)
    )
  }, [classGroupStudentIds, windowStudentSemesters])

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
            inArray(cgt.schoolYearId, windowSchoolYearIds),
            inArray(cgt.classGroupId, windowClassGroupIds)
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
            inArray(s.schoolYearId, windowSchoolYearIds),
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
          inArray(g.schoolYearId, windowSchoolYearIds),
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
            inArray(a.schoolYearId, windowSchoolYearIds),
            inArray(a.classGroupId, windowClassGroupIds)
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
    if (
      !classGroup ||
      !template ||
      !semesters.some((s) => s.id === semesterId)
    ) {
      return { data: [] }
    }

    const documentDataOfClassGroup = getClassGroupsDocumentData({
      activeSemesterId: semesterId,
      assessments,
      calculationSettings,
      classGroups,
      classGroupTeachers,
      courseConfigs,
      curriculumItemSemesters,
      curriculumItems,
      grades,
      semesters,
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
    classGroups,
    grades,
    semesters,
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
