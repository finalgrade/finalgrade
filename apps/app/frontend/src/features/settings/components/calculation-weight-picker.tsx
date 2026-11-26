import type { CalculationConfig } from '@repo/api/library/entites/calculation-settings/calculation-config.js'
import { NumberInputField } from '@repo/ui/components/forms/fields/number.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { type FC, useId } from 'react'
import { PiPlus, PiTrash } from 'react-icons/pi'

type Value = NonNullable<
  CalculationConfig['categories']['default']
>['weights'][0]

export const CalculationWeightPicker: FC<{
  value: Value[]
  onChange: (next: Value[]) => void
}> = ({ value, onChange }) => {
  const id = useId()
  const hasMultipleValues = value.length > 1

  const handleAdd = () => {
    const maxMinCount = value.reduce((max, entry) => {
      return Math.max(max, entry.minCount)
    }, 0)

    const maxWeight = value.reduce((max, entry) => {
      return Math.max(max, entry.weight)
    }, 0)

    const nextValue = [
      ...value,
      { minCount: maxMinCount + 1, weight: maxWeight },
    ]
    onChange(nextValue)
  }

  const handleDelete = (index: number) => {
    const nextValue = [...value]
    if (nextValue.length === 1) {
      return
    }

    nextValue.splice(index, 1)

    if (nextValue.length === 1) {
      nextValue[0].minCount = 0
    }

    onChange(nextValue)
  }

  return (
    <div>
      <header className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">Gewichtungen</h3>
        <IconButton onClick={handleAdd} label="Gewichtung hinzufügen">
          <PiPlus />
        </IconButton>
      </header>

      <div>
        {!hasMultipleValues && (
          <NumberInputField
            id={id}
            label="Gewichtung"
            description="Die Gewichtung wird für die Berechnung der Endnote verwendet."
            value={(value[0]?.weight ?? 0).toString()}
            onChange={(next) => {
              onChange([{ minCount: 0, weight: next.valueAsNumber }])
            }}
          />
        )}

        {hasMultipleValues && (
          <ul className="space-y-8">
            {value.map((entry, index) => {
              const weight = entry.weight || 0
              const entryId = `${id}-${index}`
              return (
                <li
                  key={entryId}
                  className="flex items-center justify-between gap-2"
                >
                  <NumberInputField
                    id={`${entryId}-weight`}
                    label={`Gewichtung ${index + 1}`}
                    description="Die Gewichtung wird für die Berechnung der Endnote verwendet."
                    value={weight.toString()}
                    onChange={(val) => {
                      const nextValue = [...value]

                      if (val.value) {
                        nextValue[index] = {
                          ...nextValue[index],
                          weight: val.valueAsNumber,
                        }
                      }
                      onChange(nextValue)
                    }}
                  />

                  <NumberInputField
                    id={`${entryId}-min-count`}
                    label={`Mindestanzahl ${index + 1}`}
                    description="Die Mindestanzahl wird für die Berechnung der Endnote verwendet."
                    value={entry.minCount.toString()}
                    onChange={(next) => {
                      const nextValue = [...value]
                      nextValue[index] = {
                        ...nextValue[index],
                        minCount: next.valueAsNumber,
                      }
                      onChange(nextValue)
                    }}
                  />

                  <IconButton
                    label="löschen"
                    size="xs"
                    onClick={() => {
                      handleDelete(index)
                    }}
                  >
                    <PiTrash />
                  </IconButton>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
