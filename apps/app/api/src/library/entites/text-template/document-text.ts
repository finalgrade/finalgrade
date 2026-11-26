import type { Brand, NestedKeyOf } from '@repo/utils'
import Handlebars from 'handlebars'
import z from 'zod'
import type { GradeLevel } from '../gradelevel/gradelevel.js'

export type DocumentText = Brand<string, 'DocumentText'>

export const DocumentTextSchema = z
  .string()
  .transform((val) => val as DocumentText)

export interface DocumentTextInput {
  year: number
  student: {
    firstName: string
    firstNameShort: string
    lastName: string
    gradeLevel: GradeLevel | null
  }
}

export const renderDocumentText = (
  commentRawContent: DocumentText,
  data: DocumentTextInput
): string => {
  try {
    const template = Handlebars.compile(commentRawContent)
    return template(data)
  } catch {
    return 'Beim Erstellen des Kommentars ist ein Fehler aufgetreten.'
  }
}

export const DOCUMENT_TEXT_VARIABLES_INFO = {
  student: null,
  'student.firstName': {
    description: 'der vollständige Vorname des Schülers',
    label: 'Vorname',
  },
  'student.firstNameShort': {
    description:
      'der kurze Vorname des Schülers, z. B. nur der erste von vielen Vornamen',
    label: 'Vorname (kurz)',
  },
  'student.gradeLevel': {
    description: 'die aktuelle Klassenstufe des Schülers',
    label: 'Klassenstufe',
  },
  'student.lastName': {
    description: 'der Nachname des Schülers',
    label: 'Nachname',
  },
  year: {
    description: 'das aktuelle Kalenderjahr',
    label: 'Jahr',
  },
} satisfies Record<
  NestedKeyOf<DocumentTextInput>,
  {
    label: string
    description: string
  } | null
>
