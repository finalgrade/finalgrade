import { formatDate } from '../components/mv-report/helper/date.js'
import { getReportContext } from './context.js'
import { getStudentComment } from './get-comments.js'
import { getSubjectsForGradeTable } from './get-subject-table-entry.js'
import {
  getBehaviorAssessmentType,
  getClassGroupTeachersDisplayName,
  getIsAbsenceVisible,
  getIsCoatOfArmsVisible,
  getIsSealEmblemVisible,
  getIsStudentBehaviorAssessmentVisible,
  getTitle,
  isGradeExplanationVisible,
} from './helper.js'
import type { DocumentData, ReportData } from './types.js'

export const createReportData = (data: DocumentData): ReportData => {
  const dateOfBirth = data.student.dateOfBirth.date
    ? formatDate(data.student.dateOfBirth.date)
    : '-'

  const reportContext = getReportContext(data)

  const title = getTitle(reportContext)

  const schoolYear = data.activeSemester.semester.schoolYearId

  const isCoatOfArmsVisible = getIsCoatOfArmsVisible(reportContext)

  const isStudentBehaviorAssessmentVisible =
    getIsStudentBehaviorAssessmentVisible(reportContext)

  const isSealEmblemVisible = getIsSealEmblemVisible(reportContext)

  const studentComment = getStudentComment(reportContext)

  const behaviorAssessmentType = getBehaviorAssessmentType(reportContext)

  const semesterOptions = data.activeSemester.semesterOptions
  const styleOptions = data.activeSemester.styleOptions

  const behaviorAssessmentGrades: ReportData['behaviorAssessment']['grades'] = {
    fleiß: semesterOptions.behaviorAssessmentGradeFleiß,
    teamfähigkeit: semesterOptions.behaviorAssessmentGradeTeamfähigkeit,
    umgangsformen: semesterOptions.behaviorAssessmentGradeUmgangsformen,
    zuverlässigkeit: semesterOptions.behaviorAssessmentGradeZuverlässigkeit,
  }

  const isAbsenceVisible = getIsAbsenceVisible(reportContext)

  const classGroupTeachers = getClassGroupTeachersDisplayName(reportContext)

  const currentGradeLevel = data.activeSemester.classGroup?.gradeLevel || 0
  const nextGradeLevel = data.activeSemester.isPromoted
    ? currentGradeLevel + 1
    : currentGradeLevel

  const subjectGradeTableEntry = getSubjectsForGradeTable(reportContext)

  return {
    absence: {
      total: data.activeSemester.absence.total?.toString() || '',
      totalExcused: data.activeSemester.absence.totalExcused?.toString() || '',
    },
    behaviorAssessment: {
      grades: behaviorAssessmentGrades,
      narrative: data.activeSemester.narrativeEvaluation,
    },
    classGroup: {
      displayName: data.activeSemester.classGroup?.displayName || '',
      gradeLevel: currentGradeLevel,
      nextGradeLevel,
      teachers: classGroupTeachers,
    },
    document: {
      dateOfIssue: data.activeSemester.dateOfIssue.date
        ? formatDate(data.activeSemester.dateOfIssue.date)
        : '',
      isExtraBerufsreifeReport: reportContext.isExtraBerufsreifeReport,
      isFinalBerufsreifeReport: reportContext.isFinalBerufsreifeReport,
      isFörderSchwerpunktLernenReport:
        reportContext.isFörderSchwerpunktLernenReport,
      mittlereReifeReportState: reportContext.mittlereReifeReportState,
      title,
      type: semesterOptions.documentType,
    },
    flexibleSubjectsOverallGrade: semesterOptions.flexibleSubjectsOverallGrade,
    isGymnasialLevel2: reportContext.isGymnasialLevel2,
    isSchoolEntryPhase: reportContext.isSchoolEntryPhase,
    nextSchoolAfterTransition: semesterOptions.nextSchoolAfterTransition,
    reportOverallGrade: semesterOptions.reportOverallGrade,
    school: {
      address: {
        city: data.school.address.city,
      },
      displayName: data.school.displayName,
      isIntegratedComprehensiveSchool:
        styleOptions.isIntegratedComprehensiveSchool,
      principale: {
        displayName: data.school.principale.displayName,
        title:
          data.school.principale.salutation === 'ms'
            ? 'Schulleiterin'
            : 'Schulleiter',
      },
    },
    schoolYear: {
      displayName: `${schoolYear} / ${schoolYear + 1}`,
      schoolYearId: schoolYear,
    },
    semester: {
      index: data.activeSemester.semester.index,
    },
    student: {
      dateOfBirth,
      educationTrack: data.activeSemester.educationTrack,
      firstName: data.student.firstName,
      firstNameShort: data.student.firstNameShort,
      lastName: data.student.lastName,
    },
    studentComment,
    style: {
      behaviorAssessmentType,
      isAbsenceVisible,
      isAchievementLevelVisible: reportContext.isAchievementLevelVisible,
      isCoatOfArmsVisible,
      isCommentVisible: !reportContext.isSchoolEntryPhase,
      isGradeExplanationVisible: isGradeExplanationVisible(reportContext),
      isGradeTableVisible: !reportContext.isSchoolEntryPhase,
      isSealEmblemVisible,
      isStudentBehaviorAssessmentVisible,
    },
    subjectGradeTableEntry,
  }
}
