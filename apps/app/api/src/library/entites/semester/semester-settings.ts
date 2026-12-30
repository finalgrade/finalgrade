import { NameSchema, SalutationSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '../gradelevel/gradelevel.js'
import { CountrySchema } from '../settings/countries.js'
import { EducationTrackSchema } from '../settings/education-tracks.js'
import { GermanStateSchema } from '../settings/german-states.js'

export const SemesterSettingsSchema = z.object({
  abitur_examCommitteeChair: NameSchema, // Prüfungskommissions-Vorsitzender für die Abitur-Prüfung
  educationTracks: EducationTrackSchema.array().min(1),
  gradeLevels: GradeLevelSchema.array().min(1),
  school_address_city: NameSchema,
  school_address_country: CountrySchema,
  school_address_postalCode: z.string(),
  school_address_state: GermanStateSchema,
  school_address_street: NameSchema,
  school_contact_email: z.string(),
  school_contact_phone: z.string(),
  school_contact_website: z.string(),
  school_displayName: NameSchema,
  school_principal_displayName: NameSchema,
  school_principal_salutation: SalutationSchema,
  school_sec2Coordinator_displayName: NameSchema,
  school_sec2Coordinator_salutation: SalutationSchema,
})

export type SemesterSettings = z.infer<typeof SemesterSettingsSchema>

export const DEFAULT_SEMESTER_SETTINGS = SemesterSettingsSchema.decode({
  abitur_examCommitteeChair: '', // Prüfungskommissions-Vorsitzender für die Abitur-Prüfung
  educationTracks: ['PRIMARY'],
  gradeLevels: ['5', '6', '7', '8', '9', '10'],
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
  school_sec2Coordinator_displayName: '',
  school_sec2Coordinator_salutation: 'none',
})
