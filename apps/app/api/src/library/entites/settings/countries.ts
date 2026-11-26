import z from 'zod'

/**
 * Countries
 * ISO-3166-1 Alpha-2
 */

export const CountrySchema = z.enum([
  'DE', // Germany
])

export type Country = z.infer<typeof CountrySchema>

export const COUNTRY_DISPLAY_NAME_MAP: Record<Country, string> = {
  DE: 'Deutschland',
}
