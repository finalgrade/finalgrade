import z from 'zod'

export const BILINGUAL_LANGUAGES = {
  en: 'Englisch',
  es: 'Spanisch',
  fr: 'Französisch',
  pl: 'Polnisch',
  ru: 'Russisch',
  sv: 'Schwedisch',
} as const

export type Language = keyof typeof BILINGUAL_LANGUAGES

export const BilingualSchema = z
  .enum(Object.keys(BILINGUAL_LANGUAGES) as Language[])
  .nullable()

export type Bilingual = z.infer<typeof BilingualSchema>
