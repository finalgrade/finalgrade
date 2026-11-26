import type { FC, ReactNode } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import {
  SelectGroup,
  type SelectGroupRootProps,
} from '../inputs/select-group.js'

export type SelectGroupFieldRootProps = SelectGroupRootProps &
  FieldCommonProps & {
    children: ReactNode
  }

export const SelectGroupFieldRoot: FC<SelectGroupFieldRootProps> = ({
  id,
  label,
  description,
  error,
  className,
  children,
  orientation,
  ...inputProps
}) => {
  return (
    <Field.Root className={className} orientation={orientation}>
      <Field.Content>
        <Field.Label htmlFor={id} className="shrink-0">
          {label}
        </Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
        {error && <Field.Error>{error}</Field.Error>}
      </Field.Content>
      <Field.Input>
        <SelectGroup.Root {...inputProps}>{children}</SelectGroup.Root>
      </Field.Input>
    </Field.Root>
  )
}

export const SelectGroupField = {
  Box: SelectGroup.Box,
  Root: SelectGroupFieldRoot,
}
