import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FC } from 'react'
import {
  CountrySelectInput,
  type CountrySelectProps,
} from '../inputs/country-select.jsx'

export interface CountrySelectFieldProps extends CountrySelectProps {
  id: string
  label: string
  description?: string
}

export const CountrySelectField: FC<CountrySelectFieldProps> = ({
  label,
  description,
  ...props
}) => {
  return (
    <Field.Root>
      <Field.Content>
        <Field.Label>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
      </Field.Content>
      <Field.Input>
        <CountrySelectInput {...props} />
      </Field.Input>
    </Field.Root>
  )
}
