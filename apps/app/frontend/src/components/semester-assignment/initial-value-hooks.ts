import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { classGroupCollection } from '@/api/db/class-group.js'
import { classGroupTeacherCollection } from '@/api/db/classgroup-teacher.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { studentSubjectAssignmentCollection } from '@/api/db/student-subject-assignment.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { teacherSubjectAssignmentCollection } from '@/api/db/teacher-subject-assignment.js'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import type { SemesterPickerValue } from './types.js'

export const useStudentsPerSemesterOfTeachingGroup = (
  teachingGroupId: TeachingGroup['id'],
  schoolYearId: SchoolYearId
): SemesterPickerValue<Student['id']>[] => {
  const { data: teachingGroup } = useLiveQuery({ query: (q) => {
      if (!teachingGroupId) {
        return undefined
      }

      return q
        .from({ t: teachingGroupCollection })
        .where(({ t }) => eq(t.id, teachingGroupId))
        .findOne()
    } })

  const { data: teachingGroupStudents = [] } = useLiveQuery({ query: (q) => {
      if (!teachingGroupId || !schoolYearId || !teachingGroup?.subjectId) {
        return undefined
      }

      return q
        .from({
          studentSubjectAssignment: studentSubjectAssignmentCollection,
        })
        .innerJoin(
          {
            student: studentCollection,
          },
          ({ student, studentSubjectAssignment }) =>
            eq(student.id, studentSubjectAssignment.studentId)
        )
        .where(({ studentSubjectAssignment }) =>
          and(
            eq(studentSubjectAssignment.teachingGroupId, teachingGroupId),
            eq(studentSubjectAssignment.schoolYearId, schoolYearId),
            eq(studentSubjectAssignment.subjectId, teachingGroup?.subjectId)
          )
        )
        .orderBy(({ student }) => student.lastName, 'asc')
        .orderBy(({ student }) => student.firstName, 'asc')
    } })

  const studentsPerSemester = useMemo(() => {
    const map = new Map<Student['id'], SemesterPickerValue<Student['id']>>()

    teachingGroupStudents.forEach(({ student, studentSubjectAssignment }) => {
      const id = student.id

      map
        .getOrInsert(id, {
          id,
          isNew: false,
          semesterIds: [],
        })
        .semesterIds.push(studentSubjectAssignment.semesterId)
    })

    return Array.from(map.values())
  }, [teachingGroupStudents])

  return studentsPerSemester
}

export const useTeachingGroupsPerSemesterOfStudent = (
  studentId: Student['id'] | null,
  schoolYearId: SchoolYearId
): SemesterPickerValue<TeachingGroup['id']>[] => {
  const { data: studentSubjectAssignments = [] } = useLiveQuery({ query: (q) => {
      if (!studentId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ studentSubjectAssignment: studentSubjectAssignmentCollection })
        .innerJoin(
          { teachingGroup: teachingGroupCollection },
          ({ studentSubjectAssignment, teachingGroup }) =>
            eq(studentSubjectAssignment.teachingGroupId, teachingGroup.id)
        )
        .where(({ studentSubjectAssignment }) =>
          and(
            eq(studentSubjectAssignment.studentId, studentId),
            eq(studentSubjectAssignment.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ teachingGroup }) => teachingGroup.index, 'asc')
    } })

  return useMemo(() => {
    const map = new Map<
      TeachingGroup['id'],
      SemesterPickerValue<TeachingGroup['id']>
    >()

    studentSubjectAssignments.forEach(
      ({ studentSubjectAssignment, teachingGroup }) => {
        map
          .getOrInsert(teachingGroup.id, {
            id: teachingGroup.id,
            isNew: false,
            semesterIds: [],
          })
          .semesterIds.push(studentSubjectAssignment.semesterId)
      }
    )

    return Array.from(map.values())
  }, [studentSubjectAssignments])
}

export const useClassGroupsPerSemesterOfClassGroupTeacher = (
  teacherId: Teacher['id'] | null,
  schoolYearId: SchoolYearId
): SemesterPickerValue<ClassGroup['id']>[] => {
  const { data: classGroupTeachers = [] } = useLiveQuery({ query: (q) => {
      if (!teacherId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ classGroupTeacher: classGroupTeacherCollection })
        .innerJoin(
          { classGroup: classGroupCollection },
          ({ classGroupTeacher, classGroup }) =>
            eq(classGroupTeacher.classGroupId, classGroup.id)
        )
        .where(({ classGroupTeacher }) =>
          and(
            eq(classGroupTeacher.teacherId, teacherId),
            eq(classGroupTeacher.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ classGroup }) => classGroup.gradeLevel, 'asc')
        .orderBy(({ classGroup }) => classGroup.index, 'asc')
    } })

  return useMemo(() => {
    const map = new Map<
      ClassGroup['id'],
      SemesterPickerValue<ClassGroup['id']>
    >()

    classGroupTeachers.forEach(({ classGroupTeacher }) => {
      map
        .getOrInsert(classGroupTeacher.classGroupId, {
          id: classGroupTeacher.classGroupId,
          isNew: false,
          semesterIds: [],
        })
        .semesterIds.push(classGroupTeacher.semesterId)
    })

    return Array.from(map.values())
  }, [classGroupTeachers])
}

export const useClassGroupsPerSemesterOfStudent = (
  studentId: Student['id'] | null,
  schoolYearId: SchoolYearId
): SemesterPickerValue<ClassGroup['id']>[] => {
  const { data: studentSemesters = [] } = useLiveQuery({ query: (q) => {
      if (!studentId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin(
          { classGroup: classGroupCollection },
          ({ studentSemester, classGroup }) =>
            eq(studentSemester.classGroupId, classGroup.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.studentId, studentId),
            eq(studentSemester.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ classGroup }) => classGroup.gradeLevel, 'asc')
        .orderBy(({ classGroup }) => classGroup.index, 'asc')
    } })

  return useMemo(() => {
    const map = new Map<
      ClassGroup['id'],
      SemesterPickerValue<ClassGroup['id']>
    >()

    studentSemesters.forEach(({ studentSemester }) => {
      if (!studentSemester.classGroupId) {
        return
      }

      map
        .getOrInsert(studentSemester.classGroupId, {
          id: studentSemester.classGroupId,
          isNew: false,
          semesterIds: [],
        })
        .semesterIds.push(studentSemester.semesterId)
    })

    return Array.from(map.values())
  }, [studentSemesters])
}

export const useClassGroupTeachersPerSemesterOfClassGroup = (
  classGroupId: ClassGroup['id'] | null,
  schoolYearId: SchoolYearId
): SemesterPickerValue<Teacher['id']>[] => {
  const { data: classGroupTeachers = [] } = useLiveQuery({ query: (q) => {
      if (!classGroupId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ classGroupTeacher: classGroupTeacherCollection })
        .innerJoin(
          { teacher: teacherCollection },
          ({ classGroupTeacher, teacher }) =>
            eq(classGroupTeacher.teacherId, teacher.id)
        )
        .where(({ classGroupTeacher }) =>
          and(
            eq(classGroupTeacher.classGroupId, classGroupId),
            eq(classGroupTeacher.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ teacher }) => teacher.lastName, 'asc')
        .orderBy(({ teacher }) => teacher.firstName, 'asc')
    } })

  return useMemo(() => {
    const map = new Map<Teacher['id'], SemesterPickerValue<Teacher['id']>>()

    classGroupTeachers.forEach(({ classGroupTeacher }) => {
      map
        .getOrInsert(classGroupTeacher.teacherId, {
          id: classGroupTeacher.teacherId,
          isNew: false,
          semesterIds: [],
        })
        .semesterIds.push(classGroupTeacher.semesterId)
    })

    return Array.from(map.values())
  }, [classGroupTeachers])
}

export const useStudentsPerSemesterOfClassGroup = (
  classGroupId: ClassGroup['id'] | null,
  schoolYearId: SchoolYearId
): SemesterPickerValue<Student['id']>[] => {
  const { data: classGroupStudents = [] } = useLiveQuery({ query: (q) => {
      if (!classGroupId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin(
          { student: studentCollection },
          ({ studentSemester, student }) =>
            eq(studentSemester.studentId, student.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.classGroupId, classGroupId),
            eq(studentSemester.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ student }) => student.lastName, 'asc')
        .orderBy(({ student }) => student.firstName, 'asc')
    } })

  return useMemo(() => {
    const map = new Map<Student['id'], SemesterPickerValue<Student['id']>>()

    classGroupStudents.forEach(({ student, studentSemester }) => {
      map
        .getOrInsert(student.id, {
          id: student.id,
          isNew: false,
          semesterIds: [],
        })
        .semesterIds.push(studentSemester.semesterId)
    })

    return Array.from(map.values())
  }, [classGroupStudents])
}

export const useTeachersPerSemesterOfCourse = (
  subjectId: Subject['id'] | null,
  classGroupId: ClassGroup['id'] | null,
  teachingGroupId: TeachingGroup['id'] | null,
  schoolYearId: SchoolYearId
): SemesterPickerValue<Teacher['id']>[] => {
  const { data: teacherAssignments = [] } = useLiveQuery({ query: (q) => {
      if (!subjectId || !schoolYearId) {
        return undefined
      }

      if (teachingGroupId) {
        return q
          .from({ ta: teacherSubjectAssignmentCollection })
          .where(({ ta }) =>
            and(
              eq(ta.subjectId, subjectId),
              eq(ta.schoolYearId, schoolYearId),
              eq(ta.teachingGroupId, teachingGroupId)
            )
          )
      }

      if (classGroupId) {
        return q
          .from({ ta: teacherSubjectAssignmentCollection })
          .where(({ ta }) =>
            and(
              eq(ta.subjectId, subjectId),
              eq(ta.schoolYearId, schoolYearId),
              eq(ta.classGroupId, classGroupId)
            )
          )
      }

      return undefined
    } })

  return useMemo(() => {
    const map = new Map<Teacher['id'], SemesterPickerValue<Teacher['id']>>()

    teacherAssignments.forEach((ta) => {
      map
        .getOrInsert(ta.teacherId, {
          id: ta.teacherId,
          isNew: false,
          semesterIds: [],
        })
        .semesterIds.push(ta.semesterId)
    })

    return Array.from(map.values())
  }, [teacherAssignments])
}
