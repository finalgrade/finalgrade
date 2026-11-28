import { formatDate } from '../components/mv-report/helper/date.js'
import type { ReportContext } from './context.js'

const getPromotionText = (ctx: ReportContext): string => {
  const { activeSemester, student } = ctx
  const { documentType } = ctx.activeSemester.semesterOptions

  const nextGradeLevel = (activeSemester.classGroup?.gradeLevel || 0) + 1

  if (activeSemester.semester.index === 0) {
    return ''
  }

  // Verwaltungsvorschrift 1.6 und 1.7
  if (documentType === 'leaving' || documentType === 'transition') {
    if (activeSemester.isPromoted === true) {
      // Verwaltungsvorschrift 1.6.3
      return `${student.firstNameShort} wurde durch Konferenzbeschluss vom ${formatDate(activeSemester.dateOfClassConferenceDecision.date || '')} in die Jahrgangsstufe ${nextGradeLevel} versetzt.`
    }
  } else if (documentType === 'default') {
    if (activeSemester.isPromoted === true) {
      // Verwaltungsvorschrift 1.5.3.3
      return `${student.firstNameShort} wird in die Jahrgangsstufe ${nextGradeLevel} versetzt.`
    }

    if (activeSemester.isPromoted === false) {
      // Verwaltungsvorschrift 1.5.3.4
      return `${student.firstNameShort} wird nicht in die Jahrgangsstufe ${nextGradeLevel} versetzt.`
    }
  }

  return ''
}

const getForeignLanguageComment = (ctx: ReportContext): string => {
  const {
    hasReachedFirstForeignLanguageLevel,
    hasReachedSecondForeignLanguageLevel,
    documentType,
  } = ctx.activeSemester.semesterOptions

  const { firstForeignLang, secondForeignLang } =
    ctx.activeSemester.styleOptions

  const { activeSemester } = ctx

  if (documentType !== 'graduation') {
    return ''
  }

  // Verwaltungsvorschrift 1.6.5

  const gradeLevel = activeSemester.classGroup?.gradeLevel || 0

  if (gradeLevel !== 9 && gradeLevel !== 10) {
    return ''
  }

  const allSubjects = activeSemester.curriculumItems.flatMap(
    (item) => item.subject || []
  )

  const firstForeignLanguage = allSubjects.find((s) =>
    firstForeignLang.some((option) => option.subjectIds.includes(s.id))
  )

  const gradeOfFirstForeignLanguage = firstForeignLanguage?.reportGrade.value

  const secondForeignLanguage = allSubjects.find((s) =>
    secondForeignLang.some((option) => option.subjectIds.includes(s.id))
  )

  const gradeOfSecondForeignLanguage = secondForeignLanguage?.reportGrade.value

  if (gradeLevel === 9) {
    if (
      hasReachedFirstForeignLanguageLevel &&
      firstForeignLanguage &&
      Number(gradeOfFirstForeignLanguage) <= 4
    ) {
      return `Das erreichte Sprachniveau im Fach ${firstForeignLanguage.displayName} entspricht der Niveaustufe A2 des Gemeinsamen Europäischen Referenzrahmens für Sprachen (GER).`
    }
  }

  if (gradeLevel === 10) {
    let message = ''

    if (
      hasReachedFirstForeignLanguageLevel &&
      firstForeignLanguage &&
      Number(gradeOfFirstForeignLanguage) <= 4
    ) {
      message = `Das erreichte Sprachniveau im Fach ${firstForeignLanguage.displayName} entspricht der Niveaustufe B1 des Gemeinsamen Europäischen Referenzrahmens für Sprachen (GER).`
    }

    if (
      hasReachedSecondForeignLanguageLevel &&
      secondForeignLanguage &&
      Number(gradeOfSecondForeignLanguage) <= 4
    ) {
      if (message.length === 0) {
        message += `Das erreichte Sprachniveau im Fach ${secondForeignLanguage.displayName} entspricht der Niveaustufe A2+ des Gemeinsamen Europäischen Referenzrahmens für Sprachen (GER).`
      } else {
        message += ` Das erreichte Sprachniveau im Fach ${secondForeignLanguage.displayName} entspricht der Niveaustufe A2+ des GER.`
      }
    }

    return message.trim()
  }

  return ''
}

export const getStudentComment = (ctx: ReportContext): string => {
  const { isFörderSchwerpunktLernenReport, activeSemester, student } = ctx

  const {
    documentType,
    hasNotPassedProbationaryPeriod,
    sportExemption,
    educationTrackRecommendation,
    hasMittlereReife,
  } = ctx.activeSemester.semesterOptions

  const promotionText = getPromotionText(ctx)

  // Verwaltungsvorschrift 1.9.3
  const sportExemptionMessage = sportExemption
    ? `${student.firstNameShort} ist befreit vom Sportunterricht.`
    : ''

  // Verwaltungsvorschrift 1.10.1
  const probationaryPeriodMessage =
    activeSemester.classGroup?.gradeLevel === 7 &&
    hasNotPassedProbationaryPeriod
      ? `${student.firstNameShort} hat die Probezeit nicht erfolgreich bestanden und verlässt das Gymnasium.`
      : ''

  // Verwaltungsvorschrift 1.10.2
  let graduationOnGymnasiumMessage = ''

  if (documentType !== 'graduation') {
    if (
      activeSemester.isPromoted &&
      activeSemester.classGroup?.gradeLevel === 9
    ) {
      graduationOnGymnasiumMessage = `${student.firstNameShort} hat einen der Berufsreife gleichwertigen Abschluss.`
    }

    if (hasMittlereReife) {
      graduationOnGymnasiumMessage = `${student.firstNameShort} hat einen der Mittleren Reife gleichwertigen Abschluss.`
    }
  }

  const nextGradeLevel = (activeSemester.classGroup?.gradeLevel || 0) + 1

  const maxGradeLevel = activeSemester.educationTrack === 'GYMNASIAL' ? 12 : 10

  // Verwaltungsvorschrift 1.5.3.1
  let promotionRiskMessage = ''

  if (activeSemester.hasPromotionRisk && activeSemester.semester.index === 0) {
    if (nextGradeLevel < maxGradeLevel) {
      promotionRiskMessage = `Die Versetzung von ${student.firstNameShort} in die Jahrgangsstufe ${nextGradeLevel} ist gefährdet.`
    } else {
      // todo: unclear, what's the message here
      promotionRiskMessage = 'Das Erreichen des Abschlusses ist gefährdet.'
    }
  }

  // Verwaltungsvorschrift 1.5.3.2
  let educationTrackRecommendationMessage = ''

  if (
    activeSemester.classGroup?.gradeLevel === 6 &&
    activeSemester.semester.index === 0
  ) {
    if (educationTrackRecommendation === 'gymnasial') {
      educationTrackRecommendationMessage = `${student.firstNameShort} wird ab der Jahrgangsstufe 7 die Fortführung der Schullaufbahn im gymnasialen Bildungsgang empfohlen.`
    } else if (educationTrackRecommendation === 'non_gymnasial') {
      educationTrackRecommendationMessage = `${student.firstNameShort} wird ab der Jahrgangsstufe 7 die Fortführung der Schullaufbahn im nichtgymnasialen Bildungsgang empfohlen.`
    }
  }

  const foreignLanguageComment = getForeignLanguageComment(ctx)

  let förderSchwerpunktLernenMessage = ''

  if (isFörderSchwerpunktLernenReport) {
    förderSchwerpunktLernenMessage =
      'In den nicht eigens gekennzeichneten Fächern wird das Niveau der Berufsreife erreicht.'
  }

  const comment = [
    promotionText,
    probationaryPeriodMessage,
    sportExemptionMessage,
    graduationOnGymnasiumMessage,
    educationTrackRecommendationMessage,
    promotionRiskMessage,
    foreignLanguageComment,
    förderSchwerpunktLernenMessage,
    activeSemester.comments.student,
    activeSemester.comments.performance,
  ]
    .filter(Boolean)
    .join(' ')
    .trim()

  return comment
}
