import { isMittlereReifeQualified } from '../components/mv-report/helper/parse-grade.js'
import { getIsAchievementLevelVisible } from './helper.js'
import type { DocumentData } from './types.js'

const getIsSchoolEntryPhase = (documentData: DocumentData): boolean => {
  const activeSemester = documentData.activeSemester

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0

  if (currentGradeLevel === 1 || currentGradeLevel === 2) {
    return true
  }

  return false
}

// Verwaltungsvorschrift 1.11.5
const getIsGymnasialTrackTreadedAsIntermediateSecondarySchool = (
  documentData: DocumentData
): boolean => {
  const { activeSemester } = documentData
  const isIntegratedComprehensiveSchool =
    activeSemester.styleOptions.isIntegratedComprehensiveSchool

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0

  return (
    activeSemester.educationTrack === 'GYMNASIAL' &&
    isIntegratedComprehensiveSchool === true &&
    currentGradeLevel <= 10
  )
}

// Sekundarstufe II Gymnasium
export const getIsGymnasialLevel2 = (documentData: DocumentData): boolean => {
  const { activeSemester } = documentData

  return (
    !!activeSemester.classGroup && activeSemester.classGroup.gradeLevel >= 11
  )
}

export const getIsFörderSchwerpunktLernenReport = (
  documentData: DocumentData
): boolean => {
  const { activeSemester } = documentData
  const { documentType, hasSpecialEducationalNeeds } =
    activeSemester.semesterOptions

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0

  return (
    activeSemester.educationTrack === 'INTERMEDIATE_SECONDARY' &&
    currentGradeLevel === 9 &&
    activeSemester.semester.index === 1 &&
    documentType === 'graduation' &&
    hasSpecialEducationalNeeds
  )
}

export const getIsFinalBerufsreifeReport = (
  ctx: DocumentData,
  isGymnasialTrackTreadedAsIntermediateSecondarySchool: boolean
): boolean => {
  const { activeSemester } = ctx
  const documentType = activeSemester.semesterOptions.documentType
  const hasSpecialEducationalNeeds =
    activeSemester.semesterOptions.hasSpecialEducationalNeeds

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0

  return (
    (activeSemester.educationTrack === 'INTERMEDIATE_SECONDARY' ||
      isGymnasialTrackTreadedAsIntermediateSecondarySchool) &&
    currentGradeLevel === 9 &&
    activeSemester.semester.index === 1 &&
    documentType === 'graduation' &&
    !hasSpecialEducationalNeeds &&
    activeSemester.isPromoted === false
  )
}

// Verwaltungsvorschrift 1.11.5
export const getIsExtraBerufsReifeReport = (
  documentData: DocumentData
): boolean => {
  const { activeSemester } = documentData
  const documentType = activeSemester.semesterOptions.documentType

  if (
    activeSemester.educationTrack === 'INTERMEDIATE_SECONDARY' &&
    activeSemester.classGroup?.gradeLevel === 9 &&
    activeSemester.semester.index === 1 &&
    documentType === 'graduation' &&
    activeSemester.isPromoted === true
  ) {
    return true
  }

  return false
}

export interface ReportContext extends DocumentData {
  isSchoolEntryPhase: boolean
  isGymnasialLevel2: boolean
  isGymnasialTrackTreadedAsIntermediateSecondarySchool: boolean
  isFörderSchwerpunktLernenReport: boolean
  isFinalBerufsreifeReport: boolean
  isExtraBerufsreifeReport: boolean
  mittlereReifeReportState: {
    isMittlereReifeReport: boolean
    isQualified: boolean
    isGymnasial: boolean
  }
  isAchievementLevelVisible: boolean
}

const getGymnasialMittlereReifeReportState = ({
  documentData,
  isGymnasialTrackTreadedAsIntermediateSecondarySchool,
}: {
  documentData: DocumentData
  isGymnasialTrackTreadedAsIntermediateSecondarySchool: boolean
}): {
  isGymnasialMittlereReifeReport: boolean
  isQualified: boolean
} => {
  const { activeSemester } = documentData

  const documentType = activeSemester.semesterOptions.documentType
  const hasMittlereReife = activeSemester.semesterOptions.hasMittlereReife
  const reportOverallGrade = activeSemester.semesterOptions.reportOverallGrade

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0
  let isGymnasialMittlereReifeReport = false

  if (
    activeSemester.educationTrack === 'GYMNASIAL' &&
    // Verwaltungsvorschrift 1.11.4
    !isGymnasialTrackTreadedAsIntermediateSecondarySchool &&
    currentGradeLevel >= 10 &&
    activeSemester.semester.index === 1 &&
    documentType === 'graduation' &&
    hasMittlereReife
  ) {
    isGymnasialMittlereReifeReport = true
  }

  const isQualified = isMittlereReifeQualified(reportOverallGrade)

  return {
    isGymnasialMittlereReifeReport,
    isQualified: isGymnasialMittlereReifeReport && isQualified,
  }
}

const getMittlereReifeReportState = ({
  documentData,
  isGymnasialTrackTreadedAsIntermediateSecondarySchool,
}: {
  documentData: DocumentData
  isGymnasialTrackTreadedAsIntermediateSecondarySchool: boolean
}): {
  isMittlereReifeReport: boolean
  isQualified: boolean
} => {
  const { activeSemester } = documentData

  const documentType = activeSemester.semesterOptions.documentType
  const reportOverallGrade = activeSemester.semesterOptions.reportOverallGrade

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0
  let isMittlereReifeReport = false

  if (
    (activeSemester.educationTrack === 'INTERMEDIATE_SECONDARY' ||
      // Verwaltungsvorschrift 1.11.4
      isGymnasialTrackTreadedAsIntermediateSecondarySchool) &&
    currentGradeLevel === 10 &&
    activeSemester.semester.index === 1 &&
    documentType === 'graduation'
  ) {
    isMittlereReifeReport = true
  }

  const isQualified = isMittlereReifeQualified(reportOverallGrade)

  return {
    isMittlereReifeReport,
    isQualified: isMittlereReifeReport && isQualified,
  }
}

export const getMittlereReifeState = ({
  documentData,
  isGymnasialTrackTreadedAsIntermediateSecondarySchool,
}: {
  documentData: DocumentData
  isGymnasialTrackTreadedAsIntermediateSecondarySchool: boolean
}): {
  isMittlereReifeReport: boolean
  isQualified: boolean
  isGymnasial: boolean
} => {
  const gymnasialMittlereReifeReportState =
    getGymnasialMittlereReifeReportState({
      documentData,
      isGymnasialTrackTreadedAsIntermediateSecondarySchool,
    })
  const mittlereReifeReportState = getMittlereReifeReportState({
    documentData,
    isGymnasialTrackTreadedAsIntermediateSecondarySchool,
  })

  return {
    isGymnasial:
      gymnasialMittlereReifeReportState.isGymnasialMittlereReifeReport,
    isMittlereReifeReport:
      gymnasialMittlereReifeReportState.isGymnasialMittlereReifeReport ||
      mittlereReifeReportState.isMittlereReifeReport,
    isQualified:
      gymnasialMittlereReifeReportState.isQualified ||
      mittlereReifeReportState.isQualified,
  }
}

export const getReportContext = (documentData: DocumentData): ReportContext => {
  const isSchoolEntryPhase = getIsSchoolEntryPhase(documentData)

  const isGymnasialTrackTreadedAsIntermediateSecondarySchool =
    getIsGymnasialTrackTreadedAsIntermediateSecondarySchool(documentData)

  const isGymnasialLevel2 = getIsGymnasialLevel2(documentData)

  const isFörderSchwerpunktLernenReport =
    getIsFörderSchwerpunktLernenReport(documentData)

  const isFinalBerufsreifeReport = getIsFinalBerufsreifeReport(
    documentData,
    isGymnasialTrackTreadedAsIntermediateSecondarySchool
  )

  const isExtraBerufsreifeReport = getIsExtraBerufsReifeReport(documentData)

  const mittlereReifeReportState = getMittlereReifeState({
    documentData,
    isGymnasialTrackTreadedAsIntermediateSecondarySchool,
  })

  const isAchievementLevelVisible = getIsAchievementLevelVisible({
    documentData,
    isGymnasialTrackTreadedAsIntermediateSecondarySchool,
  })

  return {
    isAchievementLevelVisible,
    isExtraBerufsreifeReport,
    isFinalBerufsreifeReport,
    isFörderSchwerpunktLernenReport,
    isGymnasialLevel2,
    isGymnasialTrackTreadedAsIntermediateSecondarySchool,
    isSchoolEntryPhase,
    mittlereReifeReportState,
    ...documentData,
  }
}
