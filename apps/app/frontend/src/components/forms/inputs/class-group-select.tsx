import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { TagSelector } from '@repo/ui/components/forms/inputs/tag-selector/index.jsx'
import type { FC } from 'react'
import { useClassGroups } from '@/api/queries.js'

export const ClassGroupSelect: FC<{
  schoolYearId: SchoolYearId
  onChange: (value: string | null) => void
  value: string | null
  required?: boolean
}> = ({ schoolYearId, onChange, value, required = false }) => {
  const { data: classGroups = [] } = useClassGroups(schoolYearId)

  return (
    <SelectInput
      placeholder="Klasse"
      options={classGroups.map((group) => ({
        label: createClassGroupDisplayName({
          gradeLevel: group.gradeLevel,
          index: group.index,
        }),
        value: group.id,
      }))}
      value={value || ''}
      onChange={(val) => onChange(val[0] || null)}
      required={required}
    />
  )
}

export const MultiClassGroupSelect: FC<{
  schoolYearId: SchoolYearId
  onChange: (value: string[]) => void
  value: string[]
}> = ({ schoolYearId, onChange, value }) => {
  const { data: classGroups = [] } = useClassGroups(schoolYearId)

  const sortedValues = classGroups
    .map((classGroup) => classGroup.id)
    .filter((id) => value.includes(id))

  return (
    <TagSelector
      placeholder="Klasse"
      options={classGroups.map((classGroup) => ({
        label: createClassGroupDisplayName({
          gradeLevel: classGroup.gradeLevel,
          index: classGroup.index,
        }),
        value: classGroup.id,
      }))}
      value={sortedValues}
      onChange={(val) => onChange(val)}
    />
  )
}
