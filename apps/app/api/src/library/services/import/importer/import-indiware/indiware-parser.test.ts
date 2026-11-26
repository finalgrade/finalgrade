import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { unique } from 'remeda'
import { describe, expect, test } from 'vitest'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { parseXmlBufferAsUtf8 } from '../helper/parse-xml-buffer.js'
import type { ImportSchoolYear } from '../types.js'
import { parseIndiwareData } from './index.js'

const SCHOOL_YEAR = 2025 as SchoolYearId

describe('Indiware Importer', async () => {
  const xmlPath = join(import.meta.dirname, './indiware-test-export.xml')
  const buffer = await readFile(xmlPath)

  const semesters: ImportSchoolYear = {
    id: SCHOOL_YEAR,
    semesters: [
      {
        endsAt: '2024-01-31',
        id: 'sem1' as Semester['id'],
        startsAt: '2023-08-01',
      },
      {
        endsAt: '2024-07-31',
        id: 'sem2' as Semester['id'],
        startsAt: '2024-02-01',
      },
    ],
  }

  const textXml = await parseXmlBufferAsUtf8(buffer)
  const result = await parseIndiwareData(textXml, semesters)

  test('parses students correctly', async () => {
    const students = result.students
    expect(students).toHaveLength(4)

    expect(students[1].firstName).toBe('Peter')
    expect(students[1].lastName).toBe('Alster')

    // Test another student
    expect(students[2].firstName).toBe('Martha')
    expect(students[2].lastName).toBe('Braun')
  })

  test('parses student semesters correctly', async () => {
    const studentSemesters = result.studentSemesters

    expect(studentSemesters[0].classGroupId).toBeOneOf(['08a', '08b'])
    expect(studentSemesters[1].classGroupId).toBeOneOf(['08a', '08b'])
    expect(studentSemesters[2].classGroupId).toBeOneOf(['08a', '08b'])
    expect(studentSemesters[3].classGroupId).toBeOneOf(['08a', '08b'])
    expect(studentSemesters[4].classGroupId).toBeOneOf(['08a', '08b'])
  })

  test('parses teachers correctly', async () => {
    const teachers = result.teachers

    const albTeacher = teachers.find((t) => t.id === 'Alb')
    expect(albTeacher).toBeDefined()
    expect(albTeacher?.firstName).toBe('Tina')
    expect(albTeacher?.lastName).toBe('Albert')
    expect(albTeacher?.alias).toStrictEqual(['Alb'])
    expect(albTeacher?.salutation).toBe('ms')

    const belTeacher = teachers.find((t) => t.id === 'Bel')
    expect(belTeacher).toBeDefined()
    expect(belTeacher?.lastName).toBe('Belingheim')
  })

  test('parses class groups correctly', async () => {
    const classGroups = result.classGroups

    expect(classGroups).toHaveLength(2)

    const class08a = classGroups.find((cg) => cg.id === '08a')
    expect(class08a).toBeDefined()
    expect(class08a?.gradeLevel).toBe(8)
    expect(class08a?.index).toBe(0)

    const class08b = classGroups.find((cg) => cg.id === '08b')
    expect(class08b).toBeDefined()
    expect(class08b?.gradeLevel).toBe(8)
    expect(class08b?.index).toBe(1)
  })

  test('parses subject correctly', async () => {
    expect(result.subjects).toHaveLength(4)

    const subjects = result.subjects.map((s) => ({
      id: s.id,
      name: s.displayName,
    }))

    expect(subjects).toContainEqual({
      id: 'De',
      name: 'Deutsch',
    })
    expect(subjects).toContainEqual({
      id: 'Rel',
      name: 'evangelische Religion',
    })
  })

  test('parses courses correctly', () => {
    const { courses } = result

    expect(courses).toHaveLength(8)
    const subject100 = courses.find(
      (s) => s.id === `De_${SCHOOL_YEAR}_gradelevel_8_class_08a`
    )
    expect(subject100?.groupingMode).toBe('class')
    expect(subject100?.subjectId).toBe('De')

    const subject200 = courses.find((s) => s.id.includes('Rel1-08'))
    expect(subject200?.subjectId).toBe('Rel')
    expect(subject200?.groupingMode).toBe('group')
    expect(subject200?.gradeLevel).toBe(8)
  })

  test('parses teaching groups correctly', () => {
    const { teachingGroups } = result
    expect(teachingGroups).toHaveLength(4)

    expect(teachingGroups.every((g) => g.gradeLevels.length > 0)).toBe(true)

    const rel1 = teachingGroups.find((g) => g.id.includes('Rel1-08'))
    expect(rel1?.gradeLevels).toStrictEqual([8])

    const studentsOfOneSemester =
      rel1?.students.filter((s) => s.semesterId === 'sem1') || []

    expect(studentsOfOneSemester.length).toBe(1)
    expect(studentsOfOneSemester[0].studentId).toBe('Albert_Mirko_0')
  })

  test('parses subject teachers correctly', () => {
    const { courseSemesters, courses } = result
    // every course should have a course teacher assigned
    expect(courseSemesters).toHaveLength(courses.length * 2) // Assuming 2 semesters
    const coursesOfAlb = courseSemesters.filter((st) => st.teacherId === 'Alb')

    expect(coursesOfAlb).toHaveLength(4)

    expect(coursesOfAlb[0].courseId.slice(0, 3)).toBe('De_')
    expect(coursesOfAlb[0].classGroupId).toBe('08a')
    expect(coursesOfAlb[0].teachingGroupId).toBeNull()

    expect(coursesOfAlb[2].courseId.slice(0, 4)).toBe('Rel_')
    expect(coursesOfAlb[2].classGroupId).toBeNull()
    expect(coursesOfAlb[2].teachingGroupId).toContain('Rel1-08')
  })

  test('entities have unique IDs', () => {
    const {
      students,
      teachers,
      classGroups,
      subjects,
      courses,
      teachingGroups,
      courseSemesters,
    } = result

    const uniqueStudents = unique(students.map((s) => s.id))
    expect(uniqueStudents.length).toBe(students.length)

    const uniqueTeachers = unique(teachers.map((t) => t.id))
    expect(uniqueTeachers.length).toBe(teachers.length)

    const uniqueClassGroups = unique(classGroups.map((cg) => cg.id))
    expect(uniqueClassGroups.length).toBe(classGroups.length)

    const uniqueSubjects = unique(subjects.map((sn) => sn.id))
    expect(uniqueSubjects.length).toBe(subjects.length)

    const uniqueCourses = unique(courses.map((c) => c.id))
    expect(uniqueCourses.length).toBe(courses.length)

    const uniqueTeachingGroups = unique(teachingGroups.map((tg) => tg.id))
    expect(uniqueTeachingGroups.length).toBe(teachingGroups.length)

    const uniqueCourseSemesters = unique(courseSemesters.map((ct) => ct.id))
    expect(uniqueCourseSemesters.length).toBe(courseSemesters.length)
  })
})
