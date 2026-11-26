import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { TextInput, type TextInputProps } from '../inputs/text.js'

export type TextFieldProps = TextInputProps & FieldCommonProps

export const TextField: FC<TextFieldProps> = ({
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
        <TextInput id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
