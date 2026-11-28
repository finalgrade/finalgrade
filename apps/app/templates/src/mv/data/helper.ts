import type { ReportContext } from './context.js'
import type { DocumentData, ReportData } from './types.js'

export const getTitle = (
  ctx: ReportContext
): ReportData['document']['title'] => {
  const { activeSemester } = ctx
  const documentType = activeSemester.semesterOptions.documentType
  const isIntegratedComprehensiveSchool =
    activeSemester.styleOptions.isIntegratedComprehensiveSchool

  const { mittlereReifeReportState } = ctx

  const { isFinalBerufsreifeReport, isExtraBerufsreifeReport } = ctx

  const semesterIndex = activeSemester.semester.index
  let schoolYearText =
    semesterIndex === 0 ? 'über das 1. Schulhalbjahr' : 'über das Schuljahr'

  let mainTitle = {
    main: 'Zeugnis',
    subtitle: '',
  }

  let subtitle = 'des Gymnasiums'

  if (activeSemester.educationTrack === 'INTERMEDIATE_SECONDARY') {
    subtitle = 'der Regionalen Schule'
  }

  if (isIntegratedComprehensiveSchool) {
    subtitle = 'der Integrierten Gesamtschule'
  }

  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0

  if (activeSemester.educationTrack === 'PRIMARY' || currentGradeLevel <= 4) {
    subtitle = 'der Grundschule'
  }

  if (currentGradeLevel === 5 || currentGradeLevel === 6) {
    subtitle = 'der Orientierungsstufe'
  }

  if (documentType === 'leaving') {
    mainTitle = {
      main: 'Abgangszeugnis',
      subtitle: '',
    }
  } else if (documentType === 'transition') {
    mainTitle = {
      main: 'Übergangszeugnis',
      subtitle: '',
    }
  }

  if (isFinalBerufsreifeReport) {
    mainTitle = {
      main: 'Abschlusszeugnis',
      subtitle: '',
    }
    subtitle = ''
    schoolYearText = 'Schuljahr'
  }

  if (isExtraBerufsreifeReport) {
    mainTitle = {
      main: 'Zeugnis',
      subtitle: 'der Berufsreife',
    }

    subtitle = ''
    schoolYearText = 'über das Schuljahr'
  }

  if (mittlereReifeReportState.isMittlereReifeReport) {
    mainTitle = {
      main: `Zeugnis ${mittlereReifeReportState.isQualified && 'über den'}`,
      subtitle: mittlereReifeReportState.isQualified
        ? 'Qualifizierten Abschluss der Mittleren Reife'
        : 'der Mittleren Reife',
    }

    subtitle = ''
    schoolYearText = 'Schuljahr'
  }

  const schoolYear = activeSemester.semester.schoolYearId

  return {
    mainTitle,
    schoolYearText: `${schoolYearText} ${schoolYear} / ${schoolYear + 1}`,
    subtitle,
  }
}

export const getIsCoatOfArmsVisible = (documentData: DocumentData): boolean => {
  const { documentType } = documentData.activeSemester.semesterOptions
  const { hideCoatOfArms } = documentData.activeSemester.styleOptions

  // Verwaltungsvorschrift 1.2.1
  if (documentType === 'leaving' || documentType === 'graduation') {
    return true
  }

  if (hideCoatOfArms) {
    return false
  }

  return false
}

export const getIsStudentBehaviorAssessmentVisible = (
  documentData: DocumentData
): boolean => {
  const activeSemester = documentData.activeSemester
  const documentType = activeSemester.semesterOptions.documentType

  // Verwaltungsvorschrift 1.5.2
  if (
    activeSemester.classGroup?.gradeLevel === 10 &&
    activeSemester.semester.index === 2
  ) {
    return false
  }

  // Verwaltungsvorschrift 1.5.2
  if (documentType === 'leaving' || documentType === 'graduation') {
    return false
  }

  return true
}

export const getIsAchievementLevelVisible = ({
  documentData,
  isGymnasialTrackTreadedAsIntermediateSecondarySchool,
}: {
  documentData: DocumentData
  isGymnasialTrackTreadedAsIntermediateSecondarySchool: boolean
}): boolean => {
  const { activeSemester } = documentData
  const hasSpecialEducationalNeeds =
    activeSemester.semesterOptions.hasSpecialEducationalNeeds
  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0

  if (
    (activeSemester.educationTrack === 'INTERMEDIATE_SECONDARY' ||
      isGymnasialTrackTreadedAsIntermediateSecondarySchool) &&
    currentGradeLevel >= 7 &&
    currentGradeLevel <= 9 &&
    !hasSpecialEducationalNeeds
  ) {
    return true
  }

  return false
}

export const getIsSealEmblemVisible = (ctx: ReportContext): boolean => {
  const { activeSemester } = ctx
  const { documentType } = ctx.activeSemester.semesterOptions

  // Verwaltungsvorschrift 1.2.6
  if (documentType === 'default' && activeSemester.semester.index === 0) {
    return false
  }

  return true
}

export const isGradeExplanationVisible = (ctx: ReportContext): boolean => {
  const { activeSemester } = ctx
  const currentGradeLevel = activeSemester.classGroup?.gradeLevel || 0
  const { isSchoolEntryPhase } = ctx

  return (
    !(
      activeSemester.educationTrack === 'GYMNASIAL' && currentGradeLevel > 10
    ) && !isSchoolEntryPhase
  )
}

export const getBehaviorAssessmentType = (
  ctx: ReportContext
): 'narrative' | 'numeric' => {
  const isSchoolEntryPhase = ctx.isSchoolEntryPhase
  const behaviorAssessmentType =
    ctx.activeSemester.styleOptions.behaviorAssessmentType

  const isNarrative =
    behaviorAssessmentType === 'narrative' || isSchoolEntryPhase === true

  return isNarrative ? 'narrative' : 'numeric'
}

export const getIsAbsenceVisible = (ctx: ReportContext): boolean => {
  const { activeSemester } = ctx
  const { documentType } = activeSemester.semesterOptions

  // there is no paragraph for this
  // but the official templates hides this section for graduation and leaving reports
  const isVisible = documentType === 'default' || documentType === 'transition'

  return isVisible
}

export const getClassGroupTeachersDisplayName = (
  ctx: ReportContext
): Array<{
  id: string
  displayName: string
  title: string
}> => {
  return (
    ctx.activeSemester.classGroup?.classGroupTeachers?.map((teacher) => {
      const firstLetter = teacher.firstName?.[0] ?? ''
      const classGroupTeachersDisplayName = `${firstLetter}. ${teacher.lastName}`

      let title =
        teacher.salutation === 'ms' ? 'Klassenlehrerin' : 'Klassenlehrer'

      if (ctx.isGymnasialLevel2) {
        title = teacher.salutation === 'ms' ? 'Tutorin' : 'Tutor'
      }

      return {
        displayName: classGroupTeachersDisplayName,
        id: teacher.id,
        title,
      }
    }) || []
  )
}
