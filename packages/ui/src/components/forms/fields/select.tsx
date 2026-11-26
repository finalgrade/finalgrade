import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { SelectInput, type SelectInputProps } from '../inputs/select.js'

export type SelectFieldProps = SelectInputProps & FieldCommonProps

export const SelectField: FC<SelectFieldProps> = ({
  id,
  label,
  description,
  error,
  className,
  orientation = 'horizontal',
  ...inputProps
}) => {
  return (
    <Field.Root orientation={orientation} className={className}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
        {error && <Field.Error>{error}</Field.Error>}
      </Field.Content>
      <Field.Input>
        <SelectInput id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
