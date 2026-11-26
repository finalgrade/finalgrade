import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FC } from 'react'
import { TeacherSelectInput } from '../inputs/teacher-select.js'

export type TeacherSelectFieldProps = {
  id: string
  label: string
  description?: string
  value: Teacher['id'][]
  onChange: (value: Teacher['id'][]) => void
  multiple?: false
  required?: boolean
  disabled?: boolean
}

export const TeacherSelectField: FC<TeacherSelectFieldProps> = ({
  id,
  label,
  description,
  ...inputProps
}) => {
  return (
    <Field.Root>
      <Field.Content>
        <Field.Label>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
      </Field.Content>
      <Field.Input>
        <TeacherSelectInput id={id} {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
