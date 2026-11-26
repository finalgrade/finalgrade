import { getByKey } from '@repo/utils'
import {
  type OptionDefinition,
  OptionDefinitionValueSchema,
} from '#api/library/entites/templates/options/definitions/index.js'
import type { TemplateOptionConfig } from '#api/library/entites/templates/options/option-config.js'
import type {
  OptionValueOverride,
  OptionValueOverrideMap,
} from '#api/library/entites/templates/options/option-override.js'

export const getTemplateOptionConfigsOverrideMap = (
  templateOptionConfig: TemplateOptionConfig[]
): OptionValueOverrideMap => {
  return templateOptionConfig.reduce((acc, config) => {
    if (config.override) {
      acc[config.optionId] = config.override
    }
    return acc
  }, {} as OptionValueOverrideMap)
}

export const validateOptionOverrideMap = (
  optionOverrideMap: OptionValueOverrideMap,
  optionDefinitions: OptionDefinition[]
) => {
  return Object.entries(optionOverrideMap).reduce(
    (acc, [optionId, override]) => {
      const optionDefinition = optionDefinitions.find(
        (option) => option.id === optionId
      )

      if (!optionDefinition) {
        return acc
      }

      const OptionValueSchema = getByKey(
        OptionDefinitionValueSchema,
        optionDefinition.type
      )

      if (!OptionValueSchema) {
        return acc
      }

      const res = OptionValueSchema.safeParse(override.value)

      if (!res.success) {
        return acc
      }

      const parsedValue = res.data

      acc[optionId] = {
        ...override,
        value: parsedValue,
      } as OptionValueOverride
      return acc
    },
    {} as OptionValueOverrideMap
  )
}
