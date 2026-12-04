import type { z } from 'zod'
import { OptionDefinitionSchema } from '#api/library/entites/templates/options/definitions/index.js'

export const OptionDefinitionV1InputSchema = OptionDefinitionSchema

export type OptionDefinitionV1Input = z.infer<
  typeof OptionDefinitionV1InputSchema
>
