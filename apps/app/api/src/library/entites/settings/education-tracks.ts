import z from 'zod'

/**
 * "Bildungsgänge"
 * The KMK distinguishes exactly three education tracks
 * within lower secondary education:
 * - LOWER_SECONDARY: Hauptschulbildungsgang
 * - INTERMEDIATE_SECONDARY: Realschulbildungsgang
 * - GYMNASIAL: gymnasialer Bildungsgang
 *
 * PRIMARY is an application-level category.
 *
 * Source: https://www.kmk.org/bildungsministerkonferenz/vertiefende-bildungsinhalte/bildungswege-und-schulabschluesse/sekundarstufe-i.html
 */

export const EducationTrackSchema = z.enum([
  'PRIMARY',
  'LOWER_SECONDARY',
  'INTERMEDIATE_SECONDARY',
  'GYMNASIAL',
])

export type EducationTrack = z.infer<typeof EducationTrackSchema>

export const EDUCATION_TRACK_DISPLAY_NAMES: Record<EducationTrack, string> = {
  GYMNASIAL: 'Gymnasium',
  INTERMEDIATE_SECONDARY: 'Realschule',
  LOWER_SECONDARY: 'Hauptschule',
  PRIMARY: 'Primarbereich',
}
