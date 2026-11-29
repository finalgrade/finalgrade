import { NameSchema, SalutationSchema } from '@repo/utils'
import z from 'zod'
import { type GradeLevel, GradeLevelSchema } from '../gradelevel/gradelevel.js'
import { CountrySchema } from './countries.js'
import {
  type EducationTrack,
  EducationTrackSchema,
} from './education-tracks.js'
import { GermanStateSchema } from './german-states.js'

// we use _ as a delimiter so we can access keys without [] in typescript
export const SettingsSchema = z.object({
  educationTracks: EducationTrackSchema.array().min(1),

  isInitialSetupCompleted: z.boolean(),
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

export type Settings = z.infer<typeof SettingsSchema>

export const DEFAULT_SETTINGS = SettingsSchema.decode({
  educationTracks: ['PRIMARY'] as EducationTrack[],
  isInitialSetupCompleted: false,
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
