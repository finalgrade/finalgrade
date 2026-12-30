import type { DocumentData } from './types.js'

type Bilingual = NonNullable<
  NonNullable<
    DocumentData['activeSemester']['curriculumItems'][0]['subject']
  >['bilingual']
>

export const BILINGUAL_DISPLAY_NAMES: Record<
  Bilingual,
  {
    shortName: string
    longName: string
  }
> = {
  en: {
    longName: 'Englisch',
    shortName: 'Eng',
  },
  es: {
    longName: 'Spanisch',
    shortName: 'Spa',
  },
  fr: {
    longName: 'Französisch',
    shortName: 'Frz',
  },
  pl: {
    longName: 'Polnisch',
    shortName: 'Poln',
  },
  ru: {
    longName: 'Russisch',
    shortName: 'Russ',
  },
  sv: {
    longName: 'Schwedisch',
    shortName: 'Schwed',
  },
}
