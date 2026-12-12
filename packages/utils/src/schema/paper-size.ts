import z from 'zod'

export const PAPER_SIZES = {
  A0: { heightMm: 1189, widthMm: 841 },
  A1: { heightMm: 841, widthMm: 594 },
  A2: { heightMm: 594, widthMm: 420 },
  A3: { heightMm: 420, widthMm: 297 },
  A4: { heightMm: 297, widthMm: 210 },
  A5: { heightMm: 210, widthMm: 148 },
  Legal: { heightMm: 356, widthMm: 216 },
  Letter: { heightMm: 279, widthMm: 216 },
} as const

export type PaperFormat = keyof typeof PAPER_SIZES

export const PaperSizeSchema = z.enum(Object.keys(PAPER_SIZES) as PaperFormat[])

export const PageOrientationSchema = z.enum(['portrait', 'landscape'])
export type PageOrientation = z.infer<typeof PageOrientationSchema>
