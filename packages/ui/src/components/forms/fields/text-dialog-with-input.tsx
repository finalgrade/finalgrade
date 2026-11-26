import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import {
  TextDialogWithInput,
  type TextDialogWithInputProps,
} from '../inputs/text-dialog-with-input.js'

export const TextDialogWithInputField: FC<
  TextDialogWithInputProps & FieldCommonProps
> = ({
  id,
  label,
  description,
  error,
  className,
  orientation,
  disabled = false,
  ...inputProps
}) => (
  <Field.Root orientation={orientation} className={className}>
    <Field.Content>
      <Field.Label htmlFor={id}>{label}</Field.Label>
      {description && <Field.Description>{description}</Field.Description>}
    </Field.Content>
    <Field.Input>
      <TextDialogWithInput {...inputProps} id={id} disabled={disabled} />
    </Field.Input>
  </Field.Root>
)
