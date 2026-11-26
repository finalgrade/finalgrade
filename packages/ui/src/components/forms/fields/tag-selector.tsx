import type { FC, ReactNode } from 'react'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import {
  TagSelector,
  type TagSelectorProps,
} from '../inputs/tag-selector/index.js'

export type TagSelectorFieldProps = TagSelectorProps &
  FieldCommonProps & { children?: ReactNode }

export const TagSelectorField: FC<TagSelectorFieldProps> = ({
  id,
  className,
  label,
  description,
  error,
  orientation,
  ...inputProps
}) => {
  const descId = description ? `${id}-desc` : undefined
  const errId = error ? `${id}-err` : undefined

  return (
    <Field.Root className={className} orientation={orientation}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && (
          <Field.Description id={descId}>{description}</Field.Description>
        )}
        {error && <Field.Error id={errId}>{error}</Field.Error>}
      </Field.Content>
      <Field.Input>
        <TagSelector className="w-full" id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
