import type { FontId } from '@repo/api/library/entites/font/font-id.js'
import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FC } from 'react'
import { FontSelectInput } from '../inputs/font-select.jsx'

export type FontSelectFieldProps = {
  id: string
  label: string
  description?: string
  value: FontId | null
  onChange: (value: FontId | null) => void
}

export const FontSelectField: FC<FontSelectFieldProps> = ({
  id,
  label,
  description,
  value,
  onChange,
}) => {
  return (
    <Field.Root>
      <Field.Content>
        <Field.Label>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
      </Field.Content>
      <Field.Input>
        <FontSelectInput id={id} value={value} onChange={onChange} />
      </Field.Input>
    </Field.Root>
  )
}
