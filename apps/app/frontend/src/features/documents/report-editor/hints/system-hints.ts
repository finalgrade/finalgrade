import type { DocumentDataV1 } from '@repo/api/library/contracts/document-data/v1/document-data-schema.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { getAchievementLevelDisplayState } from '@/features/course/course-config/helper.js'
import type { Hint } from './use-hints.js'

type DocumentData = DocumentDataV1

const checkMissingAchivementLevels = (documentData: DocumentData): Hint[] => {
  const hints: Hint[] = []

  const activeSemester = documentData.activeSemester

  if (activeSemester === null) {
    return hints
  }

  activeSemester.curriculumItems.forEach((curriculumItem) => {
    if (!curriculumItem.subject?.enabledAchievementLevel) {
      return
    }

    const achievementLevelDisplayState = getAchievementLevelDisplayState({
      achievementLevel: curriculumItem.subject.achievementLevel,
      educationTrack: activeSemester.educationTrack,
      enabled: curriculumItem.subject.enabledAchievementLevel,
    })

    if (achievementLevelDisplayState === 'pending') {
      hints.push({
        description: `${curriculumItem.subject.displayName} wird differenziert unterrichtet, aber ${documentData.student.firstNameShort} wurde noch kein Anforderungsniveau zugewiesen.`,
        level: 'error',
        title: `Fehlendes Anforderungsniveau für Fach "${curriculumItem.subject.displayName}".`,
      })
    }
  })

  return hints
}

export const getSystemValidations = (
  documentData: DocumentData,
  documentType: Template['documentType'] | null
): Hint[] => {
  if (documentType === null) {
    return []
  }

  if (documentData.activeSemester === null) {
    return [
      {
        description:
          'Für das ausgewählte Halbjahr sind keine Daten für diese Schülerin oder diesen Schüler vorhanden.',
        level: 'error',
        title: 'Daten für das Halbjahr fehlen',
      },
    ]
  }

  if (documentType === 'report_card') {
    const hints = checkMissingAchivementLevels(documentData)

    if (documentData.activeSemester.dateOfIssue.date === null) {
      hints.push({
        description: 'Das Datum der Zeugnisausgabe muss angegeben werden.',
        level: 'error',
        title: 'Datum der Zeugnisausgabe fehlt',
      })
    }

    return hints
  }

  return []
}
