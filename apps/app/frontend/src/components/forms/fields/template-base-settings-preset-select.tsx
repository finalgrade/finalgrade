import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FC } from 'react'
import {
  TemplateStylePresetSelect,
  type TemplateStylePresetSelectProps,
} from '../inputs/template-preset-select.jsx'

export interface BaseTemplateSettingsPresetSelectFieldProps
  extends TemplateStylePresetSelectProps {
  label: string
  description: string
}

export const DEB_BaseTemplateSettingsPresetSelectField: FC<
  BaseTemplateSettingsPresetSelectFieldProps
> = ({ label, description, ...inputProps }) => {
  return (
    <Field.Root orientation="horizontal">
      <Field.Content>
        <Field.Label>{label}</Field.Label>
        <Field.Description>{description}</Field.Description>
      </Field.Content>
      <Field.Input>
        <TemplateStylePresetSelect {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
