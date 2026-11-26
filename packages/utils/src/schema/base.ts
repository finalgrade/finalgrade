import { z } from 'zod'

// evergreen base zod schema for all document data schemas

const NAME_MAX_LENGTH = 100

export const NameSchema = z
  .string()
  .trim()
  .overwrite((val) => {
    return val.replace(/\s+/g, ' ').trim().substring(0, NAME_MAX_LENGTH)
  })
  .max(NAME_MAX_LENGTH)

export const SlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) // slug separated by one hyphen, lowercase letters and numbers only

export const AlphanumericSchema = z.string().regex(/^[A-Za-z0-9]+$/)

export const SalutationSchema = z.enum(['mr', 'ms', 'none'])

export type Saluation = z.infer<typeof SalutationSchema>
