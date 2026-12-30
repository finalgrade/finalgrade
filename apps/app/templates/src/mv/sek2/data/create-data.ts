import { SYMBOLS } from '@repo/utils'
import { formatDate } from '../../helper/date.js'
import {
  getClassGroupTeachersDisplayName,
  getComments,
  getLegalAgeDate,
  getOrganizationData,
  getSemesterInfo,
  getSignatureInfo,
  getSubjectGradeTableEntries,
  getTtitle,
  isCoatOfArmsVisible,
} from './helper.js'
import type { DocumentData, ReportDataSek2 } from './types.js'

export const createReportDataSek2 = (data: DocumentData): ReportDataSek2 => {
  const birthDate = data.student.birthDate
    ? formatDate(data.student.birthDate)
    : SYMBOLS.none

  const legalAgeDate = getLegalAgeDate(data) || SYMBOLS.none

  const currentGradeLevel = data.activeSemester.classGroup?.gradeLevel || 11

  const classGroupTeachers = getClassGroupTeachersDisplayName(data)

  const title = getTtitle(data)

  const comments = getComments(data)

  const schoolYear = data.activeSemester.semester.schoolYearId
  const semesterInfo = getSemesterInfo(data)

  const organizationData = getOrganizationData(data)

  const subjectGradeTableEntries = getSubjectGradeTableEntries(data)

  const signatureInfo = getSignatureInfo(data)

  return {
    classGroup: {
      displayName: data.activeSemester.classGroup?.displayName || '',
      gradeLevel: currentGradeLevel,
      teachers: classGroupTeachers,
    },
    document: {
      dateOfIssue: data.activeSemester.dateOfIssue
        ? formatDate(data.activeSemester.dateOfIssue)
        : '',
      fachhochschulReifeState: {
        isMittlereReifeReport: false,
      },
      signature: signatureInfo,
      title,
      type: data.activeSemester.semesterOptions.documentType,
    },
    graduation: {
      researchPaper: {
        grade: '',
        subject: '',
        topic: '',
      },
      specialLearningAchievement: {
        grade: '',
        subject: '',
        topic: '',
      },
    },
    introductoryPhase: {
      entryDate: organizationData.introductoryPhase.entryDate,
      schoolName: organizationData.introductoryPhase.schoolName,
    },
    performanceComment: comments.performance,
    qualificationPhase: {
      entryDate: organizationData.qualificationPhase.entryDate,
      schoolName: organizationData.qualificationPhase.schoolName,
    },
    school: {
      address: {
        city: data.activeSemester.school.address.city,
      },
      displayName: data.activeSemester.school.displayName,
      principale: {
        displayName: data.activeSemester.school.principale.displayName,
        title:
          data.activeSemester.school.principale.salutation === 'ms'
            ? 'Schulleiterin'
            : 'Schulleiter',
      },
    },
    schoolYear: {
      displayName: `${schoolYear} / ${schoolYear + 1}`,
      schoolYearId: data.activeSemester.semester.schoolYearId,
    },
    semester: {
      displayNumber: semesterInfo.displayNumber,
      index: data.activeSemester.semester.index,
    },
    student: {
      birthCountry: data.student.birthCountry.displayName,
      birthDate,
      birthPlace: data.student.birthPlace,
      firstName: data.student.firstName,
      firstNameShort: data.student.firstNameShort,
      lastName: data.student.lastName,
      legalAgeDate,
      nationality: data.student.nationality.displayName,
    },
    studentComment: comments.student,
    style: {
      isBilingualExamFootNoteVisible: false, // todo
      isCoatOfArmsVisible: isCoatOfArmsVisible(data),
    },
    subjectGradeTableEntries,
  }
}
