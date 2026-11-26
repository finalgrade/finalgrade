import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FC } from 'react'
import { CurriculumItemSelectInput } from '../inputs/curriculum-item-select.js'

export type CurriculumItemSelectFieldProps = {
  id: string
  label: string
  description: string
  multiple: false
  value: CurriculumItem['id'][]
  onChange: (value: CurriculumItem['id'][]) => void
}

export const CurriculumItemSelectField: FC<CurriculumItemSelectFieldProps> = ({
  id,
  multiple,
  label,
  description,
  value,
  onChange,
}) => {
  return (
    <Field.Root>
      <Field.Content>
        <Field.Label>{label}</Field.Label>
        <Field.Description>{description}</Field.Description>
      </Field.Content>
      <Field.Input>
        <CurriculumItemSelectInput
          id={id}
          value={value}
          onChange={onChange}
          multiple={multiple}
        />
      </Field.Input>
    </Field.Root>
  )
}
