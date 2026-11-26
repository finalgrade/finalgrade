import type { FC } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import {
  ToggleGroup,
  type ToggleGroupRootProps,
} from '../inputs/toggle-group.js'

export interface ToggleGroupFieldItem {
  value: string
  label: React.ReactNode
  tooltip?: string
}

export type ToggleGroupFieldProps = ToggleGroupRootProps &
  FieldCommonProps & {
    options: ToggleGroupFieldItem[]
  }

export const ToggleGroupField: FC<ToggleGroupFieldProps> = ({
  id,
  label,
  description,
  error,
  options: items,
  type = 'single',
  orientation,
  ...props
}) => {
  const itemChildren = items.map((item) => (
    <ToggleGroup.Item
      key={item.value}
      value={item.value}
      tooltip={item.tooltip}
    >
      {item.label}
    </ToggleGroup.Item>
  ))

  return (
    <Field.Root className="w-full" orientation={orientation}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
        {error && <Field.Error>{error}</Field.Error>}
      </Field.Content>
      <Field.Input>
        <ToggleGroup.Root type={type} {...props}>
          {itemChildren}
        </ToggleGroup.Root>
      </Field.Input>
    </Field.Root>
  )
}
