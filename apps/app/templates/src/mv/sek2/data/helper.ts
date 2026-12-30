import { SYMBOLS } from '@repo/utils'
import { formatDate } from '../../helper/date.js'
import { BILINGUAL_DISPLAY_NAMES } from './bilingual.js'
import type {
  DocumentData,
  ReportDataSek2,
  SubjectGradeTableEntry,
} from './types.js'

export const getClassGroupTeachersDisplayName = (
  documentData: DocumentData
): Array<{
  id: string
  displayName: string
  title: string
}> => {
  return (
    documentData.activeSemester.classGroup?.classGroupTeachers?.map(
      (teacher) => {
        const firstLetter = teacher.firstName?.[0] ?? ''
        const classGroupTeachersDisplayName = `${firstLetter}. ${teacher.lastName}`

        const title = teacher.salutation === 'ms' ? 'Tutorin' : 'Tutor'

        return {
          displayName: classGroupTeachersDisplayName,
          id: teacher.id,
          title,
        }
      }
    ) || []
  )
}

export const isCoatOfArmsVisible = (documentData: DocumentData) => {
  if (
    documentData.activeSemester.semesterOptions.documentType === 'graduation' ||
    documentData.activeSemester.semesterOptions.documentType === 'leaving'
  ) {
    return true
  }

  return false
}

export const getTtitle = (
  documentData: DocumentData
): {
  main: string
  subtitle: string
} => {
  const activeSemester = documentData.activeSemester

  if (activeSemester.semesterOptions.documentType === 'graduation') {
    return {
      main: 'Zeugnis',
      subtitle: 'der allgemeinen Hochschulreife',
    }
  }

  if (activeSemester.semesterOptions.documentType === 'leaving') {
    return {
      main: 'Abgangszeugnis',
      subtitle: '',
    }
  }

  return {
    main: 'Studienbuch',
    subtitle: '',
  }
}

export const getComments = (
  data: DocumentData
): {
  student: string
  performance: string
} => {
  const studentComment = data.activeSemester.narrativeEvaluation || SYMBOLS.none

  const performanceComment =
    data.activeSemester.semesterOptions.performanceComment || SYMBOLS.none

  return {
    performance: performanceComment,
    student: studentComment,
  }
}

export const getLegalAgeDate = (data: DocumentData): string | null => {
  if (!data.student.birthDate) {
    return null
  }

  const birthDate = new Date(data.student.birthDate)

  const year = birthDate.getFullYear() + 18
  const month = birthDate.getMonth()
  const day = birthDate.getDate()

  const legalAgeDate = new Date(year, month, day)

  // special case: 29. Februar
  if (month === 1 && day === 29 && legalAgeDate.getMonth() !== 1) {
    legalAgeDate.setDate(0)
  }

  return formatDate(legalAgeDate.toISOString())
}

export const getSemesterInfo = (
  data: DocumentData
): {
  displayNumber: number
} => {
  const activeSemester = data.activeSemester

  if (activeSemester.classGroup?.gradeLevel === 12) {
    return {
      displayNumber: activeSemester.semester.index + 3,
    }
  }

  return {
    displayNumber: activeSemester.semester.index + 1,
  }
}

export const getOrganizationData = (
  data: DocumentData
): {
  introductoryPhase: {
    entryDate: string
    schoolName: string
  }
  qualificationPhase: {
    entryDate: string
    schoolName: string
  }
} => {
  const defaultSchoolName = data.activeSemester.school.displayName

  const defaultQualificationPhaseEntryDate = data.semesters.find(
    (semester) =>
      semester.classGroup?.gradeLevel === 11 && semester.semester.index === 0
  )?.semester.startDate

  const introductoryPhaseSchoolName =
    data.activeSemester.semesterOptions.schoolNameOfIntroductoryPhase

  const qualificationPhaseEntrySchoolName =
    data.activeSemester.semesterOptions.schoolNameOfQualificationPhase

  const introductoryPhaseEntryDate =
    data.activeSemester.semesterOptions.dateOfIntroductoryPhase || null

  const qualificationPhaseEntryDate =
    data.activeSemester.semesterOptions.dateOfQualificationPhase ||
    defaultQualificationPhaseEntryDate ||
    null

  return {
    introductoryPhase: {
      entryDate: introductoryPhaseEntryDate
        ? formatDate(introductoryPhaseEntryDate)
        : SYMBOLS.none,
      schoolName: defaultSchoolName || introductoryPhaseSchoolName || '',
    },
    qualificationPhase: {
      entryDate: qualificationPhaseEntryDate
        ? formatDate(qualificationPhaseEntryDate)
        : SYMBOLS.none,
      schoolName: defaultSchoolName || qualificationPhaseEntrySchoolName || '',
    },
  }
}

export const getSubjectGradeTableEntries = (
  data: DocumentData
): ReportDataSek2['subjectGradeTableEntries'] => {
  const entries = {
    advanced: [],
    languageArt: [],
    none: [],
    social: [],
    stem: [],
  } as ReportDataSek2['subjectGradeTableEntries']

  data.activeSemester.curriculumItems.forEach((curriculumItem) => {
    const bilingual = curriculumItem.subject?.bilingual
      ? BILINGUAL_DISPLAY_NAMES[curriculumItem.subject.bilingual].shortName
      : ''

    const entry: SubjectGradeTableEntry = {
      bilingual,
      currentSemester: {
        description: curriculumItem.subject?.description || '',
        reportGradeValue:
          curriculumItem.subject?.reportGrade.value.padStart(2, '0') || '',
      },
      curriculumItemId: curriculumItem.id,
      displayName: curriculumItem.subject?.displayName || '',
      semesterGradeValues: data.semesters.map((semester) => {
        const semesterCurriculumItem = semester.curriculumItems.find(
          (item) => item.id === curriculumItem.id
        )
        const reportGradeValue =
          semesterCurriculumItem?.subject?.reportGrade.value || ''

        return {
          excluded: semesterCurriculumItem?.subject?.excluded || false,
          reportGradeValue: reportGradeValue
            ? reportGradeValue.padStart(2, '0')
            : '',
          semesterId: semester.semester.id,
        }
      }),
      subjectArea: curriculumItem.subjectArea?.displayName || '',
    }

    if (curriculumItem.subject?.achievementLevel === 'extended') {
      entries.advanced.push(entry)
    } else if (curriculumItem.subjectArea.name === 'LANGUAGE_ART') {
      entries.languageArt.push(entry)
    } else if (curriculumItem.subjectArea.name === 'SOCIAL') {
      entries.social.push(entry)
    } else if (curriculumItem.subjectArea.name === 'STEM') {
      entries.stem.push(entry)
    } else {
      entries.none.push(entry)
    }
  })

  return entries
}

export const getSignatureInfo = (
  data: DocumentData
): ReportDataSek2['document']['signature'] => {
  const signatureType = data.activeSemester.styleOptions.schoolSignatureType

  if (
    signatureType === 'coordinator' &&
    data.activeSemester.school.sec2Coordinator.displayName
  ) {
    const title =
      data.activeSemester.school.sec2Coordinator.salutation === 'ms'
        ? 'Schulfachliche Koordinatorin'
        : 'Schulfachlicher Koordinator'

    return {
      displayName: data.activeSemester.school.sec2Coordinator.displayName,
      title: `${title} gymnasiale Oberstufe`,
      type: 'coordinator',
    }
  }

  const title =
    data.activeSemester.school.principale.salutation === 'ms'
      ? 'Schulleiterin'
      : 'Schulleiter'

  return {
    displayName: data.activeSemester.school.principale.displayName,
    title,
    type: 'principal',
  }
}
