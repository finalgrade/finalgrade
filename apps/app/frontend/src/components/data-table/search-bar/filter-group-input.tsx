import { useHotkeys } from '@tanstack/react-hotkeys'
import { type FC, useEffect, useMemo, useRef, useState } from 'react'
import { PiX } from 'react-icons/pi'
import { ComboBoxBase } from './combo-box-base.js'
import { FilterGroup } from './filter-group.jsx'
import { getOperatorsByDataType, setCursorToEnd } from './helper.js'
import type { FilterProperty, FilterValue, FilterValueDraft } from './types.js'

export type ActiveInput = 'property' | 'operator' | 'value' | 'none'

export const FilterGroupInput: FC<{
  filterValue: FilterValue
  onFilterValueChange: (nextValue: FilterValue) => void
  filterProperties: FilterProperty[]
  isActive: boolean
  onIsActiveChange?: (isActive: boolean) => void
  onDelete?: (issuer: 'button' | 'hotkey') => void
  highlighted: boolean
}> = ({
  filterValue,
  onFilterValueChange,
  filterProperties,
  isActive,
  onIsActiveChange,
  onDelete,
  highlighted,
}) => {
  const [nextFilterValue, setNextFilterValue] =
    useState<FilterValueDraft>(filterValue)

  useEffect(() => {
    setNextFilterValue(filterValue)
  }, [filterValue, isActive])

  const rootRef = useRef<HTMLDivElement>(null)
  const propertyComboBoxRef = useRef<HTMLInputElement>(null)
  const operatorComboBoxRef = useRef<HTMLInputElement>(null)
  const valueComboBoxRef = useRef<HTMLInputElement>(null)

  const inputRefs = useMemo(
    () => [propertyComboBoxRef, operatorComboBoxRef, valueComboBoxRef],
    []
  )

  useEffect(() => {
    if (
      isActive &&
      !inputRefs.some((ref) => ref.current === document.activeElement)
    ) {
      operatorComboBoxRef.current?.focus()
      setCursorToEnd(operatorComboBoxRef.current)
    }

    if (!isActive) {
      inputRefs.forEach((ref) => {
        ref.current?.blur()
      })
    }
  }, [isActive])

  useEffect(() => {
    if (highlighted && !isActive) {
      rootRef.current?.focus()
    }
  }, [highlighted, isActive])

  useHotkeys(
    [
      {
        callback: (e) => {
          if (!isActive) {
            return
          }

          const valueIsEmpty = nextFilterValue.value === ''

          const propertyInputHasFocus =
            propertyComboBoxRef.current === document.activeElement

          if (propertyInputHasFocus) {
            if (nextFilterValue.property === '' && valueIsEmpty) {
              onDelete?.('hotkey')
            }

            return
          }

          const operatorInputHasFocus =
            operatorComboBoxRef.current === document.activeElement

          if (operatorInputHasFocus) {
            if (!nextFilterValue.operator) {
              e.preventDefault()
              propertyComboBoxRef.current?.focus()
              setCursorToEnd(propertyComboBoxRef.current)
            }

            return
          }

          const valueInputHasFocus =
            valueComboBoxRef.current === document.activeElement

          if (valueInputHasFocus) {
            if (valueIsEmpty) {
              e.preventDefault()
              operatorComboBoxRef.current?.focus()
              setCursorToEnd(operatorComboBoxRef.current)
            }

            return
          }
        },
        hotkey: 'Backspace',
      },
      {
        callback: (e) => {
          if (!isActive) {
            return
          }

          const currentIndex = inputRefs.findIndex(
            (ref) => ref.current === document.activeElement
          )
          if (currentIndex < 0) {
            return
          }

          const el = inputRefs[currentIndex].current
          if (!el) {
            return
          }

          const atStart = (el.selectionStart ?? 0) === 0
          if (!atStart) {
            return
          }

          const nextIndex = currentIndex - 1

          if (nextIndex === 0) {
            e.preventDefault()
            propertyComboBoxRef.current?.focus()
            setCursorToEnd(propertyComboBoxRef.current)
            return
          }

          if (nextIndex === 1) {
            e.preventDefault()
            operatorComboBoxRef.current?.focus()
            setCursorToEnd(operatorComboBoxRef.current)
            return
          }
        },
        hotkey: 'ArrowLeft',
      },
      {
        callback: () => {
          if (!isActive) {
            return
          }

          const currentIndex = inputRefs.findIndex(
            (ref) => ref.current === document.activeElement
          )
          if (currentIndex < 0) {
            return
          }

          const el = inputRefs[currentIndex].current
          if (!el) {
            return
          }

          const len = el.value?.length ?? 0
          const atEnd = (el.selectionStart ?? 0) === len
          if (!atEnd) {
            return
          }

          const nextIndex = currentIndex + 1

          if (nextIndex === 1) {
            operatorComboBoxRef.current?.focus()
            return
          }

          if (nextIndex === 2) {
            valueComboBoxRef.current?.focus()
            return
          }
        },
        hotkey: 'ArrowRight',
      },
    ],
    {
      conflictBehavior: 'allow',
      ignoreInputs: false,
      preventDefault: false,
      stopPropagation: false,
      target: rootRef,
    }
  )

  const selectedProperty = useMemo(() => {
    return (
      filterProperties.find((p) => p.name === nextFilterValue.property) || null
    )
  }, [filterProperties, nextFilterValue.property])

  const selectedPropertyType = selectedProperty?.type ?? 'string'

  const operatorItems = useMemo(
    () => getOperatorsByDataType(selectedPropertyType),
    [selectedPropertyType]
  )

  const propertyValues = useMemo(() => {
    return (
      selectedProperty?.values.map((value) => ({
        value: value.value.toString(),
      })) ?? []
    )
  }, [selectedProperty?.values])

  return (
    <FilterGroup.Root
      ref={rootRef}
      className=""
      isHighlighted={highlighted}
      onBlur={(e) => {
        // Switching windows must not discard the draft
        if (!document.hasFocus()) {
          return
        }

        const isRelatedTargetWithinCurrent =
          e.relatedTarget instanceof Node &&
          e.currentTarget.contains(e.relatedTarget)

        if (isRelatedTargetWithinCurrent) {
          return
        }

        onIsActiveChange?.(false)
      }}
    >
      <ComboBoxBase.Root
        value={nextFilterValue.property}
        onValueChange={(valueDetail) => {
          setNextFilterValue((prev) => ({
            ...prev,
            property: valueDetail.value,
          }))

          if (
            valueDetail.reason === 'submit' &&
            valueDetail.isCustomValue === false
          ) {
            operatorComboBoxRef.current?.focus()
          }
        }}
        required
      >
        <ComboBoxBase.Control>
          <ComboBoxBase.Input
            ref={propertyComboBoxRef}
            onFocus={() => {
              onIsActiveChange?.(true)
            }}
          />
        </ComboBoxBase.Control>
        <ComboBoxBase.Content>
          {filterProperties.map((item) => (
            <ComboBoxBase.Item key={item.name} value={item.name}>
              {item.name}
            </ComboBoxBase.Item>
          ))}
          <ComboBoxBase.Empty>Keine Ergebnisse</ComboBoxBase.Empty>
        </ComboBoxBase.Content>
      </ComboBoxBase.Root>

      <ComboBoxBase.Root
        value={nextFilterValue.operator || ''}
        onValueChange={(valueDetail) => {
          if (!nextFilterValue.property) {
            return
          }

          const lastValue = valueDetail.value ?? ''

          if (valueDetail.isCustomValue && valueDetail.reason === 'submit') {
            const term = lastValue.trim()

            if (term === '') {
              return
            }

            onFilterValueChange({
              operator: '~',
              property: nextFilterValue.property,
              value: term,
            })
            return
          }

          setNextFilterValue((prev) => ({
            ...prev,
            operator: lastValue || null,
          }))

          if (valueDetail.reason === 'submit') {
            valueComboBoxRef.current?.focus()
          }
        }}
        required
        allowCustomValue
      >
        <ComboBoxBase.Control>
          <ComboBoxBase.Input
            ref={operatorComboBoxRef}
            onFocus={() => {
              onIsActiveChange?.(true)
            }}
          />
        </ComboBoxBase.Control>
        <ComboBoxBase.Content>
          {operatorItems.map((item) => (
            <ComboBoxBase.Item key={item.value} value={item.value}>
              <span>{item.label}</span>
              <span className="rounded-sm bg-gray-200 p-2 font-mono text-gray-500">
                {item.value}
              </span>
            </ComboBoxBase.Item>
          ))}
          <ComboBoxBase.Empty>
            ~ &quot;
            <span className="text-gray-900">{nextFilterValue.operator}</span>
            &quot;
          </ComboBoxBase.Empty>
        </ComboBoxBase.Content>
      </ComboBoxBase.Root>

      <ComboBoxBase.Root
        value={nextFilterValue.value?.toString() ?? ''}
        onValueChange={(valueDetails) => {
          if (!nextFilterValue.property) {
            return
          }

          const nextValue = valueDetails.value

          if (valueDetails.reason === 'change') {
            setNextFilterValue((prev) => {
              return {
                operator: prev.operator,
                property: prev.property,
                value: nextValue,
              } satisfies FilterValueDraft
            })
            return
          }

          if (valueDetails.reason === 'submit') {
            const operator = nextFilterValue.operator
            const validOperator = operatorItems.find(
              (item) => item.value === operator
            )

            // Free text or an operator of another property type is not committable
            if (operator !== null && !validOperator) {
              operatorComboBoxRef.current?.focus()
              return
            }

            const value = nextValue.trim()

            const hasValue = nextValue !== ''

            const operatorFallback = hasValue ? '~' : null

            onFilterValueChange({
              operator: validOperator?.value ?? operatorFallback,
              property: nextFilterValue.property,
              value,
            })
          }
        }}
        allowCustomValue={selectedProperty?.type !== 'boolean'}
      >
        <ComboBoxBase.Control>
          <ComboBoxBase.Input
            ref={valueComboBoxRef}
            onFocus={() => {
              onIsActiveChange?.(true)
            }}
          />
        </ComboBoxBase.Control>
        <ComboBoxBase.Content>
          {propertyValues.map((item) => (
            <ComboBoxBase.Item key={item.value} value={item.value}>
              {item.value}
            </ComboBoxBase.Item>
          ))}
          <ComboBoxBase.Empty>Keine Ergebnisse</ComboBoxBase.Empty>
        </ComboBoxBase.Content>
      </ComboBoxBase.Root>

      <button
        type="button"
        className="cursor-pointer p-1 text-sm text-gray-400 transition-colors hover:text-gray-800"
        onClick={() => {
          onDelete?.('button')
        }}
        aria-label="Filter löschen"
      >
        <PiX />
      </button>
    </FilterGroup.Root>
  )
}
