import { NameSchema, SalutationSchema } from '@repo/utils'
import { z } from 'zod'
import { type GradeLevel, GradeLevelSchema } from '../gradelevel/gradelevel.js'
import { CountrySchema } from '../settings/countries.js'
import { EducationTrackSchema } from '../settings/education-tracks.js'
import { GermanStateSchema } from '../settings/german-states.js'

export const SemesterSettingsSchema = z.object({
  educationTracks: EducationTrackSchema.array().min(1),
  maxGradeLevel: GradeLevelSchema,
  minGradeLevel: GradeLevelSchema,
  school_address_city: z.string(),
  school_address_country: CountrySchema,
  school_address_postalCode: z.string(),
  school_address_state: GermanStateSchema,
  school_address_street: z.string(),
  school_contact_email: z.string(),
  school_contact_phone: z.string(),
  school_contact_website: z.string(),
  school_displayName: NameSchema,
  school_principal_displayName: NameSchema,
  school_principal_salutation: SalutationSchema,
})

export type SemesterSettings = z.infer<typeof SemesterSettingsSchema>

export const DEFAULT_SEMESTER_SETTINGS = SemesterSettingsSchema.decode({
  educationTracks: ['PRIMARY'],
  maxGradeLevel: 10 as GradeLevel,
  minGradeLevel: 5 as GradeLevel,
  school_address_city: '',
  school_address_country: 'DE',
  school_address_postalCode: '',
  school_address_state: 'MV',
  school_address_street: '',
  school_contact_email: '',
  school_contact_phone: '',
  school_contact_website: '',
  school_displayName: '',
  school_principal_displayName: '',
  school_principal_salutation: 'none',
})
