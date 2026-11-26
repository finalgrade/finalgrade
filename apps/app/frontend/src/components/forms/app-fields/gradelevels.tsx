import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { FC } from 'react'
import { useFieldContext } from '../context.js'
import {
  MultipleGradeLevelField,
  SingleGradeLevelField,
} from '../fields/gradelevels.js'

export const MultiGradeLevelAppField: FC<{
  label?: string
  description?: string
  required?: boolean
  gradeLevels?: GradeLevel[]
}> = ({ label, description, required, gradeLevels }) => {
  const field = useFieldContext<number[]>()

  return (
    <MultipleGradeLevelField
      id={field.name}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      orientation="horizontal"
      required={required}
      gradeLevels={gradeLevels}
    />
  )
}

export const SingleGradeLevelAppField: FC<{
  label?: string
  description?: string
  gradeLevels?: GradeLevel[]
}> = ({ label, description, gradeLevels }) => {
  const field = useFieldContext<number>()

  return (
    <SingleGradeLevelField
      id={field.name}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      orientation="horizontal"
      gradeLevels={gradeLevels}
    />
  )
}
