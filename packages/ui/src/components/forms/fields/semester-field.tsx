import { Popover } from 'radix-ui'
import { createContext, use, useState } from 'react'
import { PiCalendarMinus, PiCalendarPlus, PiPlus } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { IconButton } from '../../icon-button.js'
import { ConnectedField } from '../field/connected-field.js'
import { FieldSet } from '../field/field-set.js'
import type { FieldCommonProps } from '../field/types.js'

interface Item {
  semesterId: string
  value: unknown
}

export interface SchoolYearProp {
  id: number
  displayName: string
  semesters: Array<{
    id: string
    displayName: string
  }>
}

export interface SemesterFieldProps<T extends Item> extends FieldCommonProps {
  schoolYears: Array<SchoolYearProp>
  activeSchoolYearId: number
  items: Array<T>
  onAddSchoolYear: (schoolYear: SchoolYearProp) => void
  onItemsChange: (items: Array<T>) => void
  renderField: (props: {
    item: T
    updateItem: (nextValue: T['value']) => void
  }) => React.ReactNode
}

export interface FieldState {
  mode: 'all' | 'current'
}

export interface FieldStateActions {
  setFieldState: (fn: (prev: FieldState) => Partial<FieldState>) => void
}

const Context = createContext<
  (SemesterFieldProps<any> & FieldState & FieldStateActions) | null
>(null)

export const useSemesterFieldContext = <T extends Item>() => {
  const context = Context as React.Context<
    (SemesterFieldProps<T> & FieldState & FieldStateActions) | null
  >
  const value = use(context)
  if (!value) {
    throw new Error(
      'useSemesterFieldContext must be used within a SemesterField Root'
    )
  }
  return value
}

export const Root = <T extends Item>(
  props: SemesterFieldProps<T> & { children: React.ReactNode }
) => {
  const [fieldState, setFieldState] = useState<FieldState>({
    mode: 'current',
  })

  return (
    <Context
      value={{
        ...props,
        ...fieldState,
        setFieldState: (fn) =>
          setFieldState((prev) => ({
            ...prev,
            ...fn(prev),
          })),
      }}
    >
      {props.children}
    </Context>
  )
}

const Header = () => {
  const {
    label,
    description,
    mode,
    setFieldState,
    schoolYears,
    items,
    onAddSchoolYear,
  } = useSemesterFieldContext<Item>()

  const ununsedSchoolYears = schoolYears.filter((sy) => {
    return !items.some((item) =>
      sy.semesters.some((sem) => sem.id === item.semesterId)
    )
  })

  return (
    <header className="flex justify-between gap-2">
      <FieldSet.Header>
        <FieldSet.Title>{label}</FieldSet.Title>
        <FieldSet.Description>
          {description || 'Wähle die Semester aus, die du bearbeiten möchtest.'}
        </FieldSet.Description>
      </FieldSet.Header>
      <div className="flex items-center gap-1">
        <Popover.Root>
          <Popover.Trigger asChild disabled={ununsedSchoolYears.length <= 1}>
            <IconButton label="Schuljahr hinzufügen">
              <PiPlus />
            </IconButton>
          </Popover.Trigger>
          <Popover.Content sideOffset={5} align="end" className="z-20">
            <ul className="max-h-60 w-48 overflow-auto rounded-md border border-gray-300 bg-white p-2 shadow-lg">
              {ununsedSchoolYears.length === 0 && (
                <p className="p-2 text-sm text-gray-500">
                  Alle Schuljahre wurden bereits hinzugefügt.
                </p>
              )}
              {ununsedSchoolYears.map((sy) => (
                <li key={sy.id}>
                  <button
                    type="button"
                    className="w-full rounded-md px-2 py-1 text-left text-sm hover:bg-gray-100"
                    onClick={() => {
                      onAddSchoolYear(sy)
                      setFieldState(() => ({ mode: 'all' }))
                    }}
                  >
                    {sy.displayName}
                  </button>
                </li>
              ))}
            </ul>
          </Popover.Content>
        </Popover.Root>

        <IconButton
          label={
            mode === 'all'
              ? 'Nur aktuelles Schuljahr anzeigen'
              : 'Alle Schuljahre anzeigen'
          }
          onClick={() => {
            setFieldState((prev) => ({
              mode: prev.mode === 'all' ? 'current' : 'all',
            }))
          }}
          disabled={schoolYears.length <= 1}
        >
          {mode === 'all' ? <PiCalendarMinus /> : <PiCalendarPlus />}
        </IconButton>
      </div>
    </header>
  )
}

const Items = <T extends Item>() => {
  const {
    schoolYears,
    mode,
    activeSchoolYearId,
    onItemsChange,
    renderField,
    items,
  } = useSemesterFieldContext<T>()

  const filteredSchoolYears = schoolYears.flatMap((sy) => {
    if (mode === 'current' && sy.id !== activeSchoolYearId) {
      return []
    }

    return sy
  })

  const handleItemChange = (
    updatedItems: Array<{ semesterId: string; value: Item['value'] }>
  ) => {
    onItemsChange(
      items.map((item) => {
        const updatedItem = updatedItems.find(
          (ui) => ui.semesterId === item.semesterId
        )
        if (updatedItem) {
          return {
            ...item,
            value: updatedItem.value,
          }
        }
        return item
      })
    )
  }

  const isVisible = items.some((item) => {
    return filteredSchoolYears.some((sy) =>
      sy.semesters.some((sem) => sem.id === item.semesterId)
    )
  })

  if (!isVisible) {
    return <div className="text-gray-500">Keine Daten verfügbar.</div>
  }

  return (
    <div>
      {filteredSchoolYears.map((sy) => {
        const itemsOfSchoolYear = items.filter((item) =>
          sy.semesters.some((sem) => sem.id === item.semesterId)
        )

        return (
          <div key={sy.id}>
            <h3
              className={tw(
                'mt-4 mb-2 text-sm text-gray-700',
                mode === 'current' ? 'sr-only' : ''
              )}
            >
              {sy.displayName}
            </h3>

            <ConnectedField
              items={itemsOfSchoolYear.map((item) => ({
                ...item,
                id: item.semesterId,
                label:
                  sy.semesters.find((s) => s.id === item.semesterId)
                    ?.displayName || '',
              }))}
              onItemsChange={(updatedItems) => {
                handleItemChange(
                  updatedItems.map((item) => ({
                    semesterId: item.id,
                    value: item.value,
                  }))
                )
              }}
              renderField={({ item, updateItem }) => {
                return renderField({
                  item,
                  updateItem: (newItem) =>
                    updateItem({
                      id: item.semesterId,
                      value: newItem,
                    }),
                })
              }}
            />
          </div>
        )
      })}
    </div>
  )
}

export const SemesterField = {
  Header,
  Items,
  Root,
}
