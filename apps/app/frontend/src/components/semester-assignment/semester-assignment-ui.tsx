import { Combobox, useFilter, useListCollection } from '@ark-ui/react'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import { CheckBox } from '@repo/ui/components/forms/inputs/checkbox.jsx'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from '@repo/ui/components/forms/inputs/shared.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Tooltip } from '@repo/ui/components/tooltip.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { type FC, type ReactNode, useEffect, useState } from 'react'
import { PiCaretDownBold, PiCheckBold, PiEraser, PiTrash } from 'react-icons/pi'
import { useActiveSchoolYear } from '@/api/queries.js'
import { getSemesterDisplayName } from '@/features/documents/helper.js'
import type { SemesterPickerValue } from './types.js'

export interface SemesterAssignmentPickerOption {
  value: string
  label: string
  description: string
}

const Picker: FC<{
  label: string
  value: string[]
  options: SemesterAssignmentPickerOption[]
  onSelect: (value: string[]) => void
}> = ({ label, value, options, onSelect }) => {
  const [inputValue, setInputValue] = useState('')
  const { contains } = useFilter({ sensitivity: 'base' })

  const { collection, filter, reset } = useListCollection({
    filter: contains,
    initialItems: options.sort((a, b) => a.label.localeCompare(b.label)),
    itemToString: (item) => `${item.label} ${item.description}`,
    itemToValue: (item) => item.value,
    limit: 6,
  })

  useEffect(() => {
    reset()
  }, [options, reset])

  const handleInputChange = (nextValue: string) => {
    setInputValue(nextValue)
    filter(nextValue)
  }

  return (
    <Combobox.Root
      collection={collection}
      onValueChange={(next) => {
        onSelect(next.value)
        handleInputChange('')
      }}
      inputValue={inputValue}
      onInputValueChange={(e) => handleInputChange(e.inputValue)}
      multiple={true}
      value={value}
      closeOnSelect
      inputBehavior="autohighlight"
      className="w-full items-center gap-4 @md:flex"
    >
      <Combobox.Label className="mb-2 block flex-none">
        <div className="font-medium">{label}</div>
        <p className="text-gray-500">
          <span className="bg-brand-50 p-0.5 text-brand-500">
            {value.length}
          </span>{' '}
          ausgewählt
        </p>
      </Combobox.Label>
      <Combobox.Control className="flex w-full gap-2">
        <Combobox.Input
          className={tw(
            'w-full p-2',
            INPUT_BORDER_CLASSNAME,
            INPUT_VALUE_COLOR_CLASSNAME
          )}
        />
        <Combobox.Trigger asChild>
          <IconButton label="Liste ausklappen" size="default">
            <PiCaretDownBold />
          </IconButton>
        </Combobox.Trigger>
        <Combobox.ClearTrigger />
      </Combobox.Control>

      <Combobox.Positioner>
        <Combobox.Content className="rounded-lg border border-gray-200 bg-white shadow-lg">
          {collection.items.map((item) => {
            return (
              <Combobox.Item
                className={tw(
                  'flex cursor-pointer items-center justify-between px-4 py-2',
                  'data-highlighted:bg-gray-100'
                )}
                key={item.value}
                item={item.value}
              >
                <Combobox.ItemText className="">
                  <div className="text-lg font-medium">{item.label}</div>
                  <div className="text-gray-600">{item.description}</div>
                </Combobox.ItemText>
                <div className="flex">
                  <Combobox.ItemIndicator className="text-brand-500">
                    <PiCheckBold />
                  </Combobox.ItemIndicator>
                </div>
              </Combobox.Item>
            )
          })}

          <Combobox.Empty className="px-4 py-2 text-gray-500">
            Keine Ergebnisse gefunden
          </Combobox.Empty>
        </Combobox.Content>
      </Combobox.Positioner>
    </Combobox.Root>
  )
}

const Root: FC<{ children?: ReactNode }> = ({ children, ...props }) => {
  return <>{children}</>
}

const Header: FC<{ children?: ReactNode }> = ({ children, ...props }) => {
  return (
    <div
      className="@container mb-8 flex items-center justify-between gap-2"
      {...props}
    >
      {children}
    </div>
  )
}

const clearSemesterPickerValue = <T extends SemesterPickerValue<T>>(
  value: T[]
): T[] => {
  return value
    .map((d) => ({
      ...d,
      semesterIds: [],
    }))
    .filter((d) => !d.isNew)
}

const ClearButton = <T extends SemesterPickerValue<any>>({
  onChange,
  values,
  ...props
}: {
  values: T[]
  onChange?: (nextValues: T[]) => void
}) => {
  return (
    <IconButton
      label="entfernen"
      onClick={() => {
        if (onChange) {
          onChange(clearSemesterPickerValue(values))
        }
      }}
      {...props}
    >
      <PiEraser />
    </IconButton>
  )
}

const Items: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <ul className="space-y-2" {...props}>
      {children}
    </ul>
  )
}

const Item: FC<{
  children?: ReactNode
  className?: string
  schoolYearId: SchoolYearId
  gradeLevelOfSemester: GradeLevel
  educationTrack: EducationTrack
  selectedSemesters: Semester['id'][]
  index: number
  onDelete: () => void
  onChangeSemesters: (semesters: Semester['id'][]) => void
}> = ({
  children,
  className,
  schoolYearId,
  gradeLevelOfSemester: gradeLevel,
  educationTrack,
  selectedSemesters,
  onChangeSemesters,
  onDelete,
  index,
  ...props
}) => {
    const activeSchoolYear = useActiveSchoolYear()

    return (
      <li className="flex items-center justify-between" {...props}>
        <div className="w-10 text-gray-600">
          {(index + 1).toString().padStart(2, '0')}{' '}
        </div>
        <div className="w-full">{children}</div>
        <div className="flex items-center gap-4">
          {activeSchoolYear.semesters.map((sem) => (
            <div key={sem.id}>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <span>
                    <CheckBox
                      isChecked={selectedSemesters.includes(sem.id)}
                      onChange={(checked) => {
                        const semesterSet = new Set(selectedSemesters)
                        if (checked) {
                          semesterSet.add(sem.id)
                        } else {
                          semesterSet.delete(sem.id)
                        }

                        onChangeSemesters(Array.from(semesterSet))
                      }}
                    />
                  </span>
                </Tooltip.Trigger>
                <Tooltip.Content>
                  {getSemesterDisplayName({
                    educationTrack,
                    gradeLevel,
                    semester: sem,
                  })}
                </Tooltip.Content>
              </Tooltip.Root>
            </div>
          ))}

          <IconButton
            label="entfernen"
            colorMode="red"
            size="sm"
            variant="decent"
            onClick={() => {
              onDelete()
            }}
          >
            <PiTrash />
          </IconButton>
        </div>
      </li>
    )
  }

const ItemLabel: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw('w-full font-medium text-gray-900', className)}
      {...props}
    >
      {children}
    </div>
  )
}

const ItemDescription: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div className={tw('text-gray-500', className)} {...props}>
      {children}
    </div>
  )
}

export const SemesterAssignmentUi = {
  ClearButton,
  Header,
  Item,
  ItemDescription,
  ItemLabel,
  Items,
  Picker,
  Root,
}
