import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import {
  DelimiterInput,
  type DelimiterInputProps,
} from '../inputs/delimiter.js'

export type DelimiterInputFieldProps = DelimiterInputProps & FieldCommonProps

export const DelimiterInputField: FC<DelimiterInputFieldProps> = ({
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
        <DelimiterInput id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
