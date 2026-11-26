import { deprecated_createSemesterDisplayName } from '@repo/api/library/entites/semester/helper/semester-displayname.js'
import { CollapsableField } from '@repo/ui/components/forms/field/collapsable-field.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { produce } from 'immer'
import type { FC } from 'react'
import { PiTrash } from 'react-icons/pi'
import {
  type SemesterInputValue,
  SingleSemesterInput,
} from './semester-input-single.js'

export interface MultiSemesterInputProps {
  value: SemesterInputValue[]
  onChange: (value: SemesterInputValue[]) => void
  className?: string
}

export const MultiSemesterInput: FC<MultiSemesterInputProps> = ({
  value,
  onChange,
  className,
  ...props
}) => {
  return (
    <div className={tw('', className)} {...props}>
      {value.map((semester, index) => {
        return (
          <div key={semester.id} className="flex items-start gap-2 space-y-2">
            <CollapsableField.Root className="w-full">
              <CollapsableField.Trigger>
                {semester.displayName ||
                  deprecated_createSemesterDisplayName(index)}
              </CollapsableField.Trigger>

              <CollapsableField.Content>
                <SingleSemesterInput
                  value={semester}
                  semesterIndex={index}
                  onChange={(nextValue) => {
                    onChange(
                      produce(value, (draft) => {
                        draft[index] = nextValue
                      })
                    )
                  }}
                />
              </CollapsableField.Content>
            </CollapsableField.Root>

            <div className="mt-1">
              <IconButton
                label="Halbjahr entfernen"
                onClick={() => {
                  const nextValue = produce(value, (draft) => {
                    draft.splice(index, 1)
                  })
                  onChange(nextValue)
                }}
                disabled={value.length <= 1}
              >
                <PiTrash />
              </IconButton>
            </div>
          </div>
        )
      })}
    </div>
  )
}
