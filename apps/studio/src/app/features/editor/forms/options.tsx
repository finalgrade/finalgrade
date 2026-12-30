import { getDefaultTemplateOptionValues } from '@repo/api/library/contracts/document-data/v1/helper.js'
import type { OptionDefinitionV1Input } from '@repo/api/library/contracts/templates-manifest/v1/options.js'
import { OptionDefinitionValueSchema } from '@repo/api/library/entites/templates/options/definitions/index.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { getByKey } from '@repo/utils'
import type { FC } from 'react'
import { PiArrowClockwise } from 'react-icons/pi'
import { last } from 'remeda'
import { useShallow } from 'zustand/shallow'
import { Field } from '../../../components/forms/field.js'
import { OptionDefinitionValueInput } from '../../../components/forms/input/option-definition-value.js'
import { useSetTemplateOption } from '../store/actions.js'
import { useTemplate } from '../store/hooks.js'
import { type OptionType, useStudioStore } from '../store/store.js'

const OptionField = ({
  option,
  type,
}: {
  option: OptionDefinitionV1Input
  type: OptionType
}) => {
  const id = `option-${option.id}`

  const value = useStudioStore(
    useShallow((state) => {
      if (!state.selectedTemplateName) {
        return undefined
      }
      const templateOptions = getByKey(
        state.options,
        state.selectedTemplateName
      )
      const typeOptions = getByKey(templateOptions, type) || {}

      const defaultValues = getDefaultTemplateOptionValues({
        optionDefinitions: [option],
      })

      const defaultValue = getByKey(defaultValues, option.id)?.value
      const val = getByKey(typeOptions, option.id)?.value ?? defaultValue

      const OptionValueSchema = getByKey(
        OptionDefinitionValueSchema,
        option.type
      )

      if (!OptionValueSchema) {
        return undefined
      }

      const parsedValue = OptionValueSchema.safeParse(val)

      return parsedValue.success ? parsedValue.data : undefined
    })
  )

  const setTemplateOption = useSetTemplateOption()

  let orientation: 'horizontal' | 'vertical' = 'vertical'

  if (option.type === 'boolean') {
    orientation = 'horizontal'
  }

  const canReset = value !== undefined

  return (
    <Field
      label={option.label}
      id={id}
      description={option.description}
      orientation={orientation}
    >
      <div className="flex w-full items-center gap-1">
        <div className="flex-1">
          <OptionDefinitionValueInput
            id={id}
            optionDefinition={option}
            value={value}
            onChange={(val) => {
              setTemplateOption(type, option.id, val)
            }}
          />
        </div>

        <IconButton
          label="reset"
          onClick={() => {
            setTemplateOption(type, option.id, undefined)
          }}
          size="sm"
          disabled={!canReset}
        >
          <PiArrowClockwise />
        </IconButton>
      </div>
    </Field>
  )
}

export const TemplateOptions: FC<{
  type: OptionType
}> = ({ type }) => {
  const template = useTemplate()

  if (!template) {
    return null
  }

  const currentRelease = last(template.releases)

  if (!currentRelease) {
    return null
  }

  const options =
    type === 'layout'
      ? currentRelease.styleOptions
      : currentRelease.semesterOptions

  return (
    <ul className="space-y-6">
      {options.map((option) => {
        return <OptionField key={option.id} option={option} type={type} />
      })}
    </ul>
  )
}
