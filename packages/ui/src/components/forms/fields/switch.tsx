import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { Switch, type SwitchProps } from '../inputs/switch.js'

export type SwitchFieldProps = SwitchProps & FieldCommonProps

export const SwitchField: FC<SwitchFieldProps> = ({
  id,
  label,
  description,
  error,
  className,
  orientation = 'horizontal',
  ...input
}) => {
  return (
    <Field.Root orientation={orientation} className={className}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && (
          <Field.Description id={`${id}-description`}>
            {description}
          </Field.Description>
        )}
      </Field.Content>
      <Field.Input>
        <Switch id={id} {...input} />
      </Field.Input>
    </Field.Root>
  )
}
