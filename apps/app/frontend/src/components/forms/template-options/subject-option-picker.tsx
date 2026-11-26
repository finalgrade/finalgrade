import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import type { SubjectSelectOptionTypeValue } from '@repo/api/library/entites/templates/options/definitions/subject.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { useLiveQuery } from '@tanstack/react-db'
import { produce } from 'immer'
import { type FC, useMemo } from 'react'
import { subjectCollection } from '@/api/db/subjects.js'
import { CurriculumItemSelectInput } from '../inputs/curriculum-item-select.js'

export interface SubjectOptionPickerProps {
  optionDefinition: OptionDefinition
  value: SubjectSelectOptionTypeValue
  onChange: (value: SubjectSelectOptionTypeValue) => void
  id: string
  disabled?: boolean
}

export const SubjectOptionPicker: FC<SubjectOptionPickerProps> = ({
  optionDefinition,
  id,
  value,
  onChange,
  disabled,
}) => {
  const selectedCurriculumItemIds = value.map((v) => v.curriculumItemId)

  const selectedSubjectIds = value.flatMap((v) => v.subjectIds)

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
      .orderBy(({ s }) => s.displayName, 'asc')
  )

  const subjectOptions = useMemo(() => {
    return subjects
      .filter((subject) =>
        selectedCurriculumItemIds.includes(subject.curriculumItemId)
      )
      .map((subject) => ({
        label: subject.displayName,
        value: subject.id,
      }))
  }, [subjects, selectedCurriculumItemIds])

  const handleSelectCurriculumItems = (selectedIds: string[]) => {
    console.log('🚀 ~ handleSelectCurriculumItems ~ selectedIds:', selectedIds)
    const valueWithoutUnselected = value.flatMap((entry) => {
      if (selectedIds.includes(entry.curriculumItemId)) {
        return entry
      }
      return []
    })

    const newValue = produce(valueWithoutUnselected, (draft) => {
      selectedIds.forEach((curriculumItemId) => {
        const existingEntry = draft.find(
          (entry) => entry.curriculumItemId === curriculumItemId
        )
        if (!existingEntry) {
          draft.push({
            curriculumItemId: curriculumItemId as CurriculumItem['id'],
            subjectIds: [],
          })
        }
      })
    })

    onChange(newValue)
  }

  const handleSelectSubjects = (selectedIds: string[]) => {
    const newValue = produce(value, (draft) => {
      draft.forEach((entry) => {
        const subjectsOfCurriculumItem = subjects.filter(
          (subject) => subject.curriculumItemId === entry.curriculumItemId
        )

        const selectedSubjectsOfCurriculumItem =
          subjectsOfCurriculumItem.filter((subject) =>
            selectedIds.includes(subject.id)
          )

        entry.subjectIds = selectedSubjectsOfCurriculumItem.map(
          (subject) => subject.id
        )
      })
    })

    onChange(newValue)
  }

  return (
    <div className="flex w-full flex-wrap gap-2">
      <div>
        <CurriculumItemSelectInput
          id={`curriculum-item-select-${id}`}
          multiple={true}
          placeholder="Curriculum-Element"
          value={selectedCurriculumItemIds}
          onChange={(val) => {
            handleSelectCurriculumItems(val)
          }}
          disabled={disabled}
        />
      </div>
      <Render if={subjectOptions.length > 1}>
        <div>
          <SelectInput
            id={`subject-select-${id}`}
            multiple={true}
            placeholder="alle Fächer"
            options={subjectOptions}
            value={selectedSubjectIds}
            onChange={(val: Subject['id'][]) => {
              handleSelectSubjects(val)
            }}
            disabled={disabled}
          />
        </div>
      </Render>
    </div>
  )
}
