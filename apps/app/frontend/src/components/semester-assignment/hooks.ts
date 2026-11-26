import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { produce } from 'immer'
import { useActiveSchoolYear } from '@/api/queries.js'
import type { SemesterPickerValue } from './types.js'

export const useSemesterSelection = <ID extends string>({
  onChange,
  value,
}: {
  value: SemesterPickerValue<ID>[]
  onChange: (next: SemesterPickerValue<ID>[]) => void
}): {
  handleSelect: (entryIds: ID[]) => void
  handleRemove: (id: ID) => void
  handleChange: (id: ID, semesterIds: Semester['id'][]) => void
} => {
  const activeSchoolYear = useActiveSchoolYear()

  const handleSelect = (entryIds: string[]) => {
    const newIds = entryIds.filter(
      (id) => !value.some((entry) => entry.id === id)
    )

    const removedIds = value
      .filter((entry) => !entryIds.includes(entry.id))
      .map((entry) => entry.id)

    const nextValue = produce(value, (draft) => {
      newIds.forEach((id) => {
        draft.push({
          id: id as any,
          isNew: true,
          semesterIds: activeSchoolYear.semesters.map((s) => s.id),
        })
      })

      removedIds.forEach((id) => {
        const index = draft.findIndex((entry) => entry.id === id)
        if (index !== -1) {
          if (draft[index].isNew) {
            draft.splice(index, 1)
          } else {
            draft[index].semesterIds = []
          }
        }
      })
    })

    onChange(nextValue)
  }

  const handleRemove = (id: string) => {
    const nextValue = produce(value, (draft) => {
      const index = draft.findIndex((entry) => entry.id === id)
      if (index !== -1) {
        if (draft[index].isNew) {
          draft.splice(index, 1)
          return
        }
        draft[index].semesterIds = []
      }
    })

    onChange(nextValue)
  }

  const handleChange = (id: string, semesterIds: Semester['id'][]) => {
    const nextValue = produce(value, (draft) => {
      const entry = draft.find((e) => e.id === id)
      if (entry) {
        entry.semesterIds = semesterIds
      }
    })

    onChange(nextValue)
  }

  return {
    handleChange,
    handleRemove,
    handleSelect,
  }
}
