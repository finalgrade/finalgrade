import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { useLiveQuery } from '@tanstack/react-db'
import { type FC, useMemo } from 'react'
import { take } from 'remeda'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { subjectCollection } from '@/api/db/subjects.js'

export type CurriculumItemSelectProps = {
  id?: string
  disabled?: boolean
  value: CurriculumItem['id'][]
  onChange: (value: CurriculumItem['id'][]) => void
  multiple?: boolean
  placeholder?: string
}

export const CurriculumItemSelectInput: FC<CurriculumItemSelectProps> = ({
  id,
  multiple,
  value,
  onChange,
  placeholder,
  disabled,
}) => {
  const { data: curriculumItems = [] } = useLiveQuery((q) =>
    q
      .from({
        curriculumItem: curriculumItemCollection,
      })
      .select(({ curriculumItem }) => ({
        displayName: curriculumItem.displayName,
        id: curriculumItem.id,
      }))
  )

  const { data: subjects = [] } = useLiveQuery((q) =>
    q
      .from({
        s: subjectCollection,
      })
      .select(({ s }) => ({
        curriculumItemId: s.curriculumItemId,
        displayName: s.displayName,
        id: s.id,
      }))
      .orderBy(({ s }) => s.updatedAt, 'desc')
  )

  const subjectsByCurriculumItem = useMemo(() => {
    const map = new Map<CurriculumItem['id'], string[]>()
    subjects.forEach((subject) => {
      map.getOrInsert(subject.curriculumItemId, []).push(subject.displayName)
    })
    return map
  }, [subjects])

  return (
    <SelectInput
      id={id}
      placeholder={placeholder ?? 'Curriculum Element'}
      value={value}
      onChange={(nextValue) => {
        onChange(nextValue as CurriculumItem['id'][])
      }}
      options={curriculumItems.map((item) => {
        const subjectsOfCurriculumItem =
          subjectsByCurriculumItem.get(item.id) ?? []

        const description = take(subjectsOfCurriculumItem, 3).join(' / ')

        return {
          description: description || undefined,
          label: item.displayName,
          value: item.id,
        }
      })}
      disabled={disabled}
      multiple={multiple}
    />
  )
}
