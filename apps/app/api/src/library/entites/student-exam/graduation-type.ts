import z from 'zod'

export const GraduationTypeSchema = z.enum(['esa', 'eesa', 'msa', 'fhr', 'ahr'])

export type GraduationType = z.infer<typeof GraduationTypeSchema>

export const GRADUATION_TYPE_DISPLAY_NAME_MAP: Record<GraduationType, string> =
  {
    ahr: 'Allgemeine Hochschulreife (Abitur)',
    eesa: 'Erweiterter Erster Schulabschluss (EESA)',
    esa: 'Erster Schulabschluss (ESA)',
    fhr: 'Fachhochschulreife (FHR)',
    msa: 'Mittlerer Schulabschluss (MSA)',
  }
