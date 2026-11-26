import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { CheckBox, type CheckBoxProps } from '../inputs/checkbox.js'

export type CheckBoxFieldProps = CheckBoxProps & FieldCommonProps

export const CheckBoxField: FC<CheckBoxFieldProps> = ({
  id,
  label,
  description,
  error,
  className,
  orientation,
  ...inputProps
}) => {
  return (
    <Field.Root className={className} orientation={orientation}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
        {error && <Field.Error>{error}</Field.Error>}
      </Field.Content>
      <Field.Input>
        <CheckBox id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
