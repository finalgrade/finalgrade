import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { TextArea, type TextAreaProps } from '../inputs/textarea.js'

export type TextAreaFieldProps = TextAreaProps & FieldCommonProps

export const TextAreaField: FC<TextAreaFieldProps> = ({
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
        <TextArea id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
