import z from 'zod'

const LANGUAGES = {
  en: { name: 'Englisch', schulkuerzel: 'Eng' },
  es: { name: 'Spanisch', schulkuerzel: 'Spa' },
  fr: { name: 'Französisch', schulkuerzel: 'Frz' },
  pl: { name: 'Polnisch', schulkuerzel: 'Poln' },
  ru: { name: 'Russisch', schulkuerzel: 'Russ' },
  sv: { name: 'Schwedisch', schulkuerzel: 'Schwed' },
} as const

export type Language = keyof typeof LANGUAGES

export const BilingualSchema = z
  .enum(Object.keys(LANGUAGES) as Language[])
  .nullable()

export type Bilingual = z.infer<typeof BilingualSchema>
