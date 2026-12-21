import { ensureArray, SystemError, tryCatch } from '@repo/utils'
import type { DeepPartial } from '@trpc/server'
import { XMLParser } from 'fast-xml-parser'
import { first, unique } from 'remeda'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import type {
  ImporterClassGroup,
  ImporterCourse,
  ImporterCourseSemester,
  ImporterParsingResult,
  ImporterStudent,
  ImporterStudentSemester,
  ImporterSubject,
  ImporterTeacher,
  ImporterTeachingGroup,
  ImportSchoolYear,
  SourceClassGroupId,
  SourceCourseId,
  SourceCourseSemesterId,
  SourceStudentId,
  SourceSubjectId,
  SourceTeacherId,
  SourceTeachingGroupId,
} from '../types.js'

const parser = new XMLParser({
  parseAttributeValue: false,
  parseTagValue: false,
})

interface IndiwareData {
  klassen: {
    kl: Array<{
      kl_kurzform: string
      kl_klassenstufe: string
      kl_jahrgangsstufe: string
      kl_schueler: string
      kl_schuelerm: string
      kl_lehrer: string
      kl_lehrer2: string
      kl_lehrer3: string
      kl_raum: string
      grundraster1: string
    }>
  }
  lehrer: {
    le: Array<{
      le_kurzform: string
      le_nachname: string
      le_vorname: string
      le_geschlecht: string
      le_teilzeit?: string
      le_pflichstunden: string
      le_ermaessigungen?: {
        le_ermaessigung: Array<{
          leer_grund: string
          leer_stunden: string
          leer_bem: string
        }>
      }
      le_faecher: {
        lefa_fach: string | Array<string>
      }
      le_tagstmax: string
      le_tagstmaxmuss: string
      le_freistmax?: string
      le_freietage?: string
      le_freietagemuss?: string
    }>
  }
  faecher: {
    fa: Array<{
      fa_kurzform: string
      fa_langform: string
    }>
  }
  schueler: {
    su: Array<{
      su_nachname: string
      su_vorname: string
      su_geschlecht: 'm' | 'w'
      su_klasse: string
      su_stufe: string
      su_unterricht: {
        suun_nr: Array<string> | string
      }
    }>
  }
  unterricht: {
    un: Array<{
      un_nummer: string
      un_fach: string
      un_stunden: string
      un_lehrer: {
        un_le: string | Array<string>
      }
      un_klassen: {
        un_kl: string | Array<string>
      }
      un_stufe: string
      un_gruppe: string
      un_kopplung: string
      un_schueler: string
      un_doppelstunden: string
      un_zeitraum_von: string
      un_zeitraum_bis: string
    }>
  }
  raeume?: {
    ra: Array<{
      ra_kurzform: string
      ra_maxsc: string
    }>
  }
  gruppen?: {
    gr: Array<{
      gr_kurzform: string
      gr_langform: string
    }>
  }
}

interface Lesson {
  id: string
  subjectId: SourceSubjectId
  gradeLevels: GradeLevel[]
  groupingMode: ImporterCourse['groupingMode']
  classGroupId: SourceClassGroupId | null
  teachingGroupId: SourceTeachingGroupId | null
}

interface TeachingGroup {
  id: SourceTeachingGroupId
  lessonIds: string[]
  displayName: string
  gradeLevels: GradeLevel[]
  studentIds: SourceStudentId[]
}

const createTeachingGroupId = ({
  gradeLevels,
  groupNumber,
}: {
  groupNumber: string
  gradeLevels: number[]
}): SourceTeachingGroupId => {
  return `${groupNumber}-${gradeLevels.map((gradeLevel) => String(gradeLevel).padStart(2, '0')).join('_')}` as SourceTeachingGroupId
}

export const parseIndiwareData = async (
  xml: string,
  schoolYear: ImportSchoolYear
): Promise<ImporterParsingResult> => {
  const parsingResult = await tryCatch(() => {
    const result = parser.parse(xml) as { upsp: DeepPartial<IndiwareData> }
    if (!result.upsp) {
      throw new SystemError('Invalid XML structure', 'BAD_REQUEST')
    }
    return result.upsp
  })

  if (parsingResult.error) {
    throw new SystemError('Failed to parse XML', 'BAD_REQUEST')
  }

  const { value } = parsingResult

  const classGroupMap = new Map<string, ImporterClassGroup>()
  const lessonMap = new Map<string, Lesson>()

  const courseMap = new Map<string, ImporterCourse>()
  const subjectsMap = new Map<string, ImporterSubject>()
  const studentMap = new Map<string, ImporterStudent>()
  const studentSemesterMap = new Map<string, ImporterStudentSemester>()
  const teacherMap = new Map<string, ImporterTeacher>()
  const teachingGroupMap = new Map<string, TeachingGroup>()

  const classGroupsByGradeLevel = new Map<
    number,
    Partial<IndiwareData['klassen']['kl'][number]>[]
  >()

  value.klassen?.kl?.forEach((kl) => {
    if (!kl) {
      return
    }

    const gradeLevel = Number.parseInt(kl?.kl_klassenstufe || '', 10)

    if (Number.isNaN(gradeLevel)) {
      return
    }

    if (!classGroupsByGradeLevel.has(gradeLevel)) {
      classGroupsByGradeLevel.set(gradeLevel, [])
    }

    const classIsInList = classGroupsByGradeLevel
      .get(gradeLevel)
      ?.some((k) => k.kl_kurzform === kl.kl_kurzform)

    if (classIsInList) {
      return
    }

    classGroupsByGradeLevel.get(gradeLevel)?.push(kl)
  })

  value.lehrer?.le?.forEach((le) => {
    if (!le?.le_kurzform) {
      return
    }

    teacherMap.set(le.le_kurzform, {
      academicTitle: '',
      alias: [le.le_kurzform.trim()],
      firstName: le.le_vorname?.trim() || '',
      id: le.le_kurzform as SourceTeacherId,
      lastName: le.le_nachname?.trim() || '',
      salutation: le?.le_geschlecht === 'm' ? 'mr' : 'ms',
    })
  })

  classGroupsByGradeLevel.forEach((classGroups) => {
    const sortedClassGroups = classGroups.sort((a, b) =>
      String(a.kl_kurzform).localeCompare(String(b.kl_kurzform))
    )

    sortedClassGroups.forEach((kl, index) => {
      if (!kl?.kl_kurzform || !kl.kl_klassenstufe) {
        return
      }

      const indiwareGradeLevel = Number.parseInt(kl.kl_klassenstufe, 10)
      if (Number.isNaN(indiwareGradeLevel)) {
        return
      }

      const classTeacherIds = unique(
        [
          kl.kl_lehrer,
          kl.kl_lehrer2, // sometimes there are multiple class teachers stored here
          kl.kl_lehrer3,
        ]
          .flatMap((lehrerId) =>
            lehrerId ? (lehrerId.trim() as SourceTeacherId) : []
          )
          .filter((lehrerId) => lehrerId && teacherMap.has(lehrerId))
      )

      classGroupMap.set(kl.kl_kurzform, {
        classTeacherIds,
        gradeLevel: Number.parseInt(kl.kl_klassenstufe, 10) as GradeLevel,
        id: kl.kl_kurzform.trim() as SourceClassGroupId,
        index,
        schoolYearId: schoolYear.id,
      })
    })
  })

  value.faecher?.fa?.forEach((fa) => {
    if (!fa?.fa_kurzform) {
      return
    }

    subjectsMap.set(fa.fa_kurzform, {
      displayName: fa.fa_langform?.trim() || fa.fa_kurzform.trim(),
      id: fa.fa_kurzform as SourceSubjectId,
    })
  })

  const lessonTeacherMap = new Map<
    string, // lessonId
    SourceTeacherId[] // teacherIds
  >()

  value.unterricht?.un?.forEach((un) => {
    if (!un) {
      return
    }

    const lessonId = un.un_nummer
    if (!lessonId) {
      return
    }

    const teachers = ensureArray(un.un_lehrer?.un_le).flatMap((le) => {
      return teacherMap.get(le || '') || []
    })

    teachers.forEach((t) => {
      if (!lessonTeacherMap.has(lessonId)) {
        lessonTeacherMap.set(lessonId, [])
      }
      if (!lessonTeacherMap.get(lessonId)?.includes(t.id)) {
        lessonTeacherMap.get(lessonId)?.push(t.id)
      }
    })

    const classGroups = ensureArray(un.un_klassen?.un_kl).flatMap((kl) => {
      return classGroupMap.get(kl || '') || []
    })

    const subject = subjectsMap.get(un.un_fach || '')

    if (!subject) {
      console.warn(
        `Subject name not found for lesson ID ${lessonId}, skipping subject...`
      )
      return
    }

    if (un.un_gruppe) {
      // groupingMode 'course' -> create teaching group
      const gradeLevelOfGroup = Number.parseInt(un.un_stufe || '', 10)

      const gradeLevelsOfClassGroups = unique(
        classGroups.map((cg) => cg.gradeLevel)
      )

      const teachingGroupId = createTeachingGroupId({
        gradeLevels: gradeLevelsOfClassGroups,
        groupNumber: un.un_gruppe,
      })

      const displayName =
        value.gruppen?.gr?.find((g) => g?.gr_kurzform === un.un_gruppe)
          ?.gr_langform || un.un_gruppe

      teachingGroupMap.set(teachingGroupId, {
        displayName,
        gradeLevels: gradeLevelsOfClassGroups,
        id: teachingGroupId,
        lessonIds: unique([
          ...(teachingGroupMap.get(teachingGroupId)?.lessonIds || []),
          lessonId,
        ]),
        studentIds: [], // filled later
      })
    }

    if (!lessonMap.has(lessonId)) {
      const indiwareGradeLevel = Number.parseInt(un.un_stufe || '', 10)

      const groupsGradeLevels = unique(classGroups.map((cg) => cg.gradeLevel))

      // we suggest to treat lessons without a group
      // or with a group but only one class as 'class' lessons
      const isClassLesson = !un.un_gruppe || classGroups.length === 1

      if (isClassLesson) {
        // groupingMode 'class'

        lessonMap.set(lessonId, {
          classGroupId: first(classGroups)?.id || null,
          gradeLevels: groupsGradeLevels,
          groupingMode: 'class',
          id: lessonId,
          subjectId: subject.id,
          teachingGroupId: null,
        })
      } else {
        const teachingGroupId = createTeachingGroupId({
          gradeLevels: groupsGradeLevels,
          groupNumber: un.un_gruppe || '0',
        })

        lessonMap.set(lessonId, {
          classGroupId: null,
          gradeLevels: groupsGradeLevels,
          groupingMode: 'group',
          id: lessonId,
          subjectId: subject.id,
          teachingGroupId,
        })
      }
    }
  })

  const teachingGroupsByLessonIdMap = new Map<
    string, // lessonId
    string[] // teachingGroupIds
  >()

  Array.from(teachingGroupMap.values()).forEach((tGroup) => {
    tGroup.lessonIds.forEach((lessonId) => {
      if (!teachingGroupsByLessonIdMap.has(lessonId)) {
        teachingGroupsByLessonIdMap.set(lessonId, [])
      }
      teachingGroupsByLessonIdMap.get(lessonId)?.push(tGroup.id)
    })
  })

  value.schueler?.su?.forEach((su, index) => {
    if (!su) {
      return
    }

    const classGroup = classGroupMap.get(su.su_klasse || '')

    const studentId =
      `${su.su_nachname}_${su.su_vorname}_${index}` as SourceStudentId

    const lessonsOfStudent = ensureArray(su.su_unterricht?.suun_nr).flatMap(
      (suun) => {
        const lesson = lessonMap.get(suun || '')
        return lesson ? [lesson] : []
      }
    )

    const relevantLessons = lessonsOfStudent.filter(
      (s) =>
        s.groupingMode === 'group' &&
        s.gradeLevels.includes(classGroup?.gradeLevel || (-1 as GradeLevel))
      // theoretically this should always be true, but just to be sure
    )

    const teachingGroupIdsOfStudent = relevantLessons.flatMap((lesson) => {
      const teachingGroupsOfCourse =
        teachingGroupsByLessonIdMap.get(lesson.id) || []

      if (teachingGroupsOfCourse.length === 0) {
        console.warn(
          `No teaching groups found for lesson ${lesson.id} for student ${studentId}`
        )
      }

      const teachingGroups = teachingGroupsOfCourse.flatMap((tgId) => {
        const group = teachingGroupMap.get(tgId)

        if (!group) {
          console.warn(
            `Teaching group ${tgId} not found for lesson ${lesson.id} for student ${studentId}`
          )

          return []
        }

        return group
      })

      return teachingGroups.map((t) => t.id) || []
    })

    teachingGroupIdsOfStudent.forEach((tgId) => {
      const teachingGroup = teachingGroupMap.get(tgId)
      if (!teachingGroup) {
        return
      }

      if (!teachingGroup.studentIds.includes(studentId)) {
        teachingGroup.studentIds.push(studentId)
      }
    })

    studentMap.set(studentId, {
      birthCountry: null,
      birthDate: null,
      birthPlace: null,
      firstName: su.su_vorname?.trim() || '',
      id: studentId,
      lastName: su.su_nachname?.trim() || '',
      nationality: null,
    })

    schoolYear.semesters.forEach((semester) => {
      const studentSemesterId = `${studentId}_${semester.id}`

      studentSemesterMap.set(studentSemesterId, {
        classGroupId: classGroup?.id || null,
        educationTrack: null,
        semesterId: semester.id,
        studentId,
      })
    })
  })

  const lessonIdToCourseIdMap = new Map<string, SourceCourseId[]>()

  Array.from(lessonMap.values()).forEach((lesson) => {
    if (lesson.groupingMode === 'class') {
      lesson.gradeLevels.forEach((gradeLevel) => {
        const courseId =
          `${lesson.subjectId}_${schoolYear.id}_gradelevel_${gradeLevel}_class_${lesson.classGroupId}` as SourceCourseId

        courseMap.set(courseId, {
          classGroupId: lesson.classGroupId,
          gradeLevel,
          groupingMode: lesson.groupingMode,
          id: courseId,
          schoolYearId: schoolYear.id,
          subjectId: lesson.subjectId,
          teachingGroupId: lesson.teachingGroupId,
        })

        lessonIdToCourseIdMap.set(lesson.id, [
          ...(lessonIdToCourseIdMap.get(lesson.id) || []),
          courseId,
        ])
      })

      return
    }

    if (!lesson.teachingGroupId) {
      console.warn(
        `lesson ${lesson.id} has grouping mode 'course' but no teaching group ID, skipping...`
      )
      return
    }

    lesson.gradeLevels.forEach((gradeLevel) => {
      const courseId =
        `${lesson.subjectId}_${schoolYear.id}_gradelevel_${gradeLevel}_course_${lesson.teachingGroupId}` as SourceCourseId

      courseMap.set(courseId, {
        classGroupId: null,
        gradeLevel,
        groupingMode: 'group',
        id: courseId,
        schoolYearId: schoolYear.id,
        subjectId: lesson.subjectId,
        teachingGroupId: lesson.teachingGroupId,
      })

      lessonIdToCourseIdMap.set(lesson.id, [
        ...(lessonIdToCourseIdMap.get(lesson.id) || []),
        courseId,
      ])
    })
  })

  const courseSemesters: ImporterCourseSemester[] = []

  Array.from(lessonMap.values()).forEach((lesson) => {
    const courseIds = lessonIdToCourseIdMap.get(lesson.id)
    if (!courseIds || courseIds.length === 0) {
      console.warn(`Subject ID not found for course ${lesson.id}, skipping...`)
      return
    }

    const teacherIds = unique(lessonTeacherMap.get(lesson.id) || [])

    if (teacherIds.length === 0) {
      console.warn(
        `No teachers found for course ${courseIds.join(', ')}, skipping...`
      )
      return
    }

    if (lesson.groupingMode === 'class') {
      courseIds.forEach((courseId) => {
        const course = courseMap.get(courseId)

        if (!course) {
          console.warn(`Course with ID ${courseId} not found, skipping...`)
          return
        }

        teacherIds.forEach((teacherId) => {
          schoolYear.semesters.forEach((semester) => {
            courseSemesters.push({
              classGroupId: lesson.classGroupId,
              courseId,
              id: `${courseId}_${semester.id}_${teacherId}_classGroup_${lesson.classGroupId}` as SourceCourseSemesterId,
              semesterId: semester.id,
              teacherId,
              teachingGroupId: null,
            })
          })
        })
      })
      return
    }

    if (!lesson.teachingGroupId) {
      console.warn(
        `lesson ${lesson.id} has grouping mode 'course' but no teaching group ID, skipping...`
      )
      return
    }

    courseIds.forEach((courseId) => {
      const course = courseMap.get(courseId)

      if (!course) {
        console.warn(`Course with ID ${courseId} not found, skipping...`)
        return
      }

      teacherIds.forEach((teacherId) => {
        schoolYear.semesters.forEach((semester) => {
          courseSemesters.push({
            classGroupId: null,
            courseId,
            id: `${courseId}_${semester.id}_${teacherId}_teachingGroup_${lesson.teachingGroupId}` as SourceCourseSemesterId,
            semesterId: semester.id,
            teacherId,
            teachingGroupId: lesson.teachingGroupId,
          })
        })
      })
    })
  })

  const courses = Array.from(courseMap.values())

  // todo: do uniq stuff in importer and not here
  const subjects = unique(courses.flatMap((s) => s.subjectId || [])).flatMap(
    (subjectId) => {
      const subject = subjectsMap.get(subjectId)
      return subject ? [subject] : []
    }
  )

  const teachingGroups = Array.from(teachingGroupMap.values()).flatMap((tg) => {
    if (tg.gradeLevels.length === 0) {
      console.warn(
        `Teaching group ${tg.id} has no grade levels assigned, skipping...`
      )
      return []
    }

    return {
      displayName: tg.displayName,
      gradeLevels: tg.gradeLevels,
      id: tg.id,
      index: 0,
      students: schoolYear.semesters.flatMap((semester) => {
        return tg.studentIds.map((studentId) => ({
          semesterId: semester.id,
          studentId,
        }))
      }),
    } satisfies ImporterTeachingGroup
  })

  return {
    classGroups: Array.from(classGroupMap.values()),
    courseSemesters,
    courses,
    studentSemesters: Array.from(studentSemesterMap.values()),
    students: Array.from(studentMap.values()),
    subjects,
    teachers: Array.from(teacherMap.values()),
    teachingGroups,
  }
}
