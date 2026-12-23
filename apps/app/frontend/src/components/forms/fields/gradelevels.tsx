import { createGradeLevelRange } from '@repo/api/library/entites/gradelevel/create-gradelevel-range.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { FieldCommonProps } from '@repo/ui/components/forms/field/types.js'
import { SelectField } from '@repo/ui/components/forms/fields/select.jsx'
import { ToggleGroupField } from '@repo/ui/components/forms/fields/toggle-group.js'
import type { FC } from 'react'
import { useMemo } from 'react'
import { useActiveSchoolYear } from '@/api/queries.jsx'

export const useCreateGradeLevelRange = (
  min: GradeLevel | undefined,
  max: GradeLevel | undefined
): GradeLevel[] => {
  return useMemo(() => {
    if (min === undefined || max === undefined) {
      return []
    }

    const gradeLevels = createGradeLevelRange(min, max)
    return gradeLevels
  }, [min, max])
}

export const useGradeLevelRange = (): {
  gradeLevels: GradeLevel[]
  minGradeLevel: GradeLevel
  maxGradeLevel: GradeLevel
} => {
  const activeSchoolYear = useActiveSchoolYear()

  const minGradeLevel =
    activeSchoolYear?.semester?.settings.minGradeLevel || (5 as GradeLevel)
  const maxGradeLevel =
    activeSchoolYear?.semester?.settings.maxGradeLevel || (10 as GradeLevel)

  const gradeLevels = useCreateGradeLevelRange(minGradeLevel, maxGradeLevel)

  return { gradeLevels, maxGradeLevel, minGradeLevel }
}

export interface MultipleGradeLevelFieldProps extends FieldCommonProps {
  value: number[]
  onChange?: (value: number[]) => void
  required?: boolean
  gradeLevels?: GradeLevel[]
}

export const MultipleGradeLevelField: FC<MultipleGradeLevelFieldProps> = ({
  value,
  onChange,
  required,
  gradeLevels: customGradeLevels,
  ...props
}) => {
  const { gradeLevels } = useGradeLevelRange()

  const _gradeLevels = customGradeLevels?.sort((a, b) => a - b) ?? gradeLevels

  return (
    <ToggleGroupField
      value={value?.map((g) => g.toString()) || []}
      onChange={(newValue) => {
        const numbers = newValue.map((n) => Number.parseInt(n, 10))
        onChange?.(numbers)
      }}
      options={_gradeLevels.map((g) => ({
        label: g.toString(),
        value: g.toString(),
      }))}
      type={'multiple'}
      required={required}
      {...props}
    />
  )
}

export interface SingleGradeLevelFieldProps extends FieldCommonProps {
  value: number
  onChange?: (value: number) => void
  gradeLevels?: GradeLevel[]
}

export const SingleGradeLevelField: FC<SingleGradeLevelFieldProps> = ({
  value,
  onChange,
  gradeLevels: customGradeLevels,
  ...props
}) => {
  const { gradeLevels } = useGradeLevelRange()

  const _gradeLevels = customGradeLevels?.sort((a, b) => a - b) ?? gradeLevels

  return (
    <SelectField
      value={value.toString() || ''}
      onChange={(newValue) => {
        const number = Number(newValue[0])
        onChange?.(number)
      }}
      options={_gradeLevels.map((g) => ({
        label: g.toString(),
        value: g.toString(),
      }))}
      required
      placeholder="Select a grade level"
      {...props}
    />
  )
}
