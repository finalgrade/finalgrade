import type { FontId } from '@repo/api/library/entites/font/font-id.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'
import { FontSelectField } from '../fields/font-select.jsx'

export const FontSelectAppField: FC<{
  label: string
  description?: string
}> = ({ label, description }) => {
  const field = useFieldContext<FontId | null>()
  const id = useId()

  return (
    <FontSelectField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
    />
  )
}
