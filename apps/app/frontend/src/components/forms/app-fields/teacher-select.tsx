import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { ensureArray } from '@repo/utils'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'
import { TeacherSelectField } from '../fields/teacher-select.js'

export const TeacherSelectAppField: FC<{
  label: string
  description?: string
  multiple?: false
  disabled?: boolean
  required?: boolean
}> = ({ label, description, disabled, multiple, required }) => {
  const field = useFieldContext<(Teacher['id'] | null) | Teacher['id'][]>()
  const id = useId()

  return (
    <TeacherSelectField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={!field.state.value ? [] : ensureArray(field.state.value)}
      onChange={(nextValue) => {
        if (multiple) {
          field.setValue(nextValue)
        } else {
          field.setValue(nextValue[0] || null)
        }
      }}
      multiple={multiple}
      disabled={disabled}
      required={required}
    />
  )
}
