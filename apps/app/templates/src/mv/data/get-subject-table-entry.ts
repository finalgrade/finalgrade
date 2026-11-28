import { gradeToWord } from '../components/mv-report/helper/grade-to-word.js'
import type { ReportContext } from './context.js'
import type { DocumentData, SubjectGradeTableEntry } from './types.js'

type CurriculumItem = DocumentData['activeSemester']['curriculumItems'][number]
type SubjectId = NonNullable<CurriculumItem['subject']>['id']

const getSubjectSuffix = ({
  achievementLevel,
  isAchievementLevelVisible,
  isFörderSchwerpunktLernenReport,
}: {
  achievementLevel: SubjectGradeTableEntry['achievementLevel']
  isAchievementLevelVisible: boolean
  isFörderSchwerpunktLernenReport: boolean
}): string => {
  let subjectSuffix =
    isAchievementLevelVisible && achievementLevel !== null
      ? achievementLevel === 'B'
        ? ' (B)*'
        : ' (M)*'
      : ''

  if (isFörderSchwerpunktLernenReport && achievementLevel !== null) {
    subjectSuffix = achievementLevel === 'B' ? '*' : ''
  }

  return subjectSuffix
}

export const getSubjectsForGradeTable = (
  reportContext: ReportContext
): {
  major: SubjectGradeTableEntry[]
  minor: SubjectGradeTableEntry[]
  flexible: SubjectGradeTableEntry[]
} => {
  const { activeSemester } = reportContext

  const { sportExemption, documentType } =
    reportContext.activeSemester.semesterOptions

  const {
    firstForeignLang: firstForeignLanguageSubject,
    secondForeignLang: secondForeignLanguageSubject,
    thirdForeignLang: thirdForeignLanguageSubject,
    flexibleLessons: flexibleSubjects,
    sport: sportSubject,
  } = reportContext.activeSemester.styleOptions

  const gradeAsWord =
    documentType === 'graduation' ||
    documentType === 'leaving' ||
    documentType === 'transition'

  const major: SubjectGradeTableEntry[] = []
  const minor: SubjectGradeTableEntry[] = []
  const flexible: SubjectGradeTableEntry[] = []

  const hasGymnasialTrack = activeSemester.educationTrack === 'GYMNASIAL'

  activeSemester.curriculumItems.forEach(
    ({ subject, isMandatory, category, displayName, id }) => {
      // if (!subject) {
      //   major.push({
      //     achievementLevel: null,
      //     curriculumItemId: id,
      //     isMajor: false,
      //     // Verwaltungsvorschrift 1.2.5
      //     reportGradeValue: SYMBOLS.none,
      //     subjectDisplayName: displayName,
      //     subjectInfo: '',
      //   })
      //   return
      // }

      const subjectId = subject?.id ?? ('' as SubjectId)

      if (isMandatory === false && !subjectId) {
        return
      }

      const isFirstForeignLanguage = firstForeignLanguageSubject.some(
        (option) => option.subjectIds.includes(subjectId)
      )

      const isSecondForeignLanguage = secondForeignLanguageSubject.some(
        (option) => option.subjectIds.includes(subjectId)
      )

      const isThirdForeignLanguage = thirdForeignLanguageSubject.some(
        (option) => option.subjectIds.includes(subjectId)
      )

      const isFlexibleLesson = flexibleSubjects.some((option) =>
        option.subjectIds.includes(subjectId)
      )

      const isSport = sportSubject.some((option) =>
        option.subjectIds.includes(subjectId)
      )

      let reportGradeValue = subject?.reportGrade?.value ?? ''

      if (gradeAsWord) {
        reportGradeValue = gradeToWord(reportGradeValue)
      }

      if (subject?.reportGrade.type === 'NOT_ASSESSABLE') {
        // Verwaltungsvorschrift 1.2.5
        reportGradeValue = 'nicht beurteilbar'
      }

      if (subject?.isEpochal && activeSemester.semester.index === 0) {
        // Verwaltungsvorschrift 1.2.5
        // Fach wird erst im nächsten Halbjahr unterrichtet
        reportGradeValue = 'epochal im 2. SHJ'
      }

      if (subject?.isCancelled) {
        // Verwaltungsvorschrift 1.2.5
        // Ist eine Schülerin oder ein Schüler vom Religionsunterricht
        // abgemeldet und kann kein Unterricht im Fach „Philosophieren mit Kindern“
        // angeboten werden, so ist der Vermerk „nicht teilgenommen“ einzutragen.
        if (subject.displayName.toLowerCase().includes('philosop')) {
          reportGradeValue = 'nicht teilgenommen'
        } else {
          // Verwaltungsvorschrift 1.2.5
          // Fach wurde aus schulorganisatorischen Gründen nicht erteilt
          reportGradeValue = 'nicht erteilt'
        }
      }

      let subjectInfo = ''

      if (isFirstForeignLanguage) {
        if (
          activeSemester.educationTrack === 'PRIMARY' &&
          !secondForeignLanguageSubject
        ) {
          subjectInfo = 'Fremdsprache'
        } else {
          subjectInfo = '1. Fremdsprache'
        }
      } else if (isSecondForeignLanguage) {
        subjectInfo = '2. Fremdsprache'
      } else if (isThirdForeignLanguage) {
        subjectInfo = '3. Fremdsprache'
      }

      const isSportExempted = isSport && sportExemption

      if (isSportExempted) {
        // Verwaltungsvorschrift 1.2.5
        reportGradeValue = 'befreit'
      }

      const isMajor =
        category === 'major' ||
        isFirstForeignLanguage ||
        isSecondForeignLanguage ||
        isThirdForeignLanguage

      const achievementLevel =
        subject?.achievementLevel === 'extended'
          ? 'M'
          : subject?.achievementLevel === 'basic'
            ? 'B'
            : null

      const finalAchievementLevel =
        achievementLevel && hasGymnasialTrack ? 'G' : null

      const subjectDisplayName = subject?.displayName ?? displayName

      const subjectSuffix = getSubjectSuffix({
        achievementLevel: finalAchievementLevel,
        isAchievementLevelVisible: reportContext.isAchievementLevelVisible,
        isFörderSchwerpunktLernenReport:
          reportContext.isFörderSchwerpunktLernenReport,
      })

      if (isMajor) {
        major.push({
          achievementLevel: finalAchievementLevel,
          curriculumItemId: id,
          displayName: subjectDisplayName,
          info: subjectInfo,
          isMajor: true,
          reportGradeValue,
          suffix: subjectSuffix,
        })
        return
      }

      if (isFlexibleLesson) {
        flexible.push({
          achievementLevel: finalAchievementLevel,
          curriculumItemId: id,
          displayName: subjectDisplayName,
          info: subjectInfo,
          isMajor: false,
          // Verwaltungsvorschrift 1.5.6.3
          reportGradeValue: reportGradeValue || 'ohne Benotung',
          suffix: subjectSuffix,
        })

        return
      }

      minor.push({
        achievementLevel: finalAchievementLevel,
        curriculumItemId: id,
        displayName: subjectDisplayName,
        info: subjectInfo,
        isMajor: false,
        reportGradeValue,
        suffix: subjectSuffix,
      })
    }
  )

  return {
    flexible: flexible.toSorted(
      (a, b) => a.displayName.localeCompare(b.displayName) || 0
    ),
    major: major.toSorted(
      (a, b) => a.displayName.localeCompare(b.displayName) || 0
    ),
    minor: minor.toSorted(
      (a, b) => a.displayName.localeCompare(b.displayName) || 0
    ),
  }
}
