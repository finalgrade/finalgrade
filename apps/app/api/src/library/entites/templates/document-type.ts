import z from 'zod'

export const DocumentTypeSchema = z.enum([
  'report_card', // Zeugnis
  'grade_summary', // Notenübersicht
  'report_card_acknowledgement', // Empfangsbestätigung fürs Zeugnis
  'other',
])

export type DocumentType = z.infer<typeof DocumentTypeSchema>
