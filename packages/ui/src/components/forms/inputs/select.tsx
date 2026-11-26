import {
  Select as ArkSelect,
  createListCollection,
  Portal,
} from '@ark-ui/react'
import { ensureArray } from '@repo/utils'
import type { FC } from 'react'
import { PiCaretUpDown, PiCheckBold, PiX } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { DivButton } from '../../div-button.jsx'
import { usePortalContainer } from '../../portal-container.jsx'
import { INPUT_BORDER_CLASSNAME } from './shared.jsx'

export interface SelectInputProps {
  id?: string
  className?: string
  options: Array<{
    value: string
    label: string
    description?: string
  }>
  placeholder: string
  disabled?: boolean
  required?: boolean
  onChange?(value: string[]): void
  value?: string[] | string | null
  multiple?: boolean
}

export const SelectInput: FC<SelectInputProps> = ({
  id,
  value,
  options,
  className,
  placeholder,
  disabled,
  required,
  onChange,
  multiple,
}) => {
  const portalContainerRef = usePortalContainer()

  const collection = createListCollection({
    items: options,
    itemToString: (item) => item.label,
    itemToValue: (item) => item.value,
  })

  const selectedValues: string[] = ensureArray(value)
    .filter((v): v is string => typeof v === 'string' && v !== '')
    .filter((v) => options.some((option) => option.value === v))

  const selectedLabels = selectedValues.map((selectedValue) => {
    return (
      options.find((option) => option.value === selectedValue)?.label ??
      selectedValue
    )
  })

  const valueText =
    selectedLabels.length === 0
      ? null
      : selectedLabels.length === 1
        ? selectedLabels[0]
        : `${selectedLabels[0]} (+${selectedLabels.length - 1} mehr)`

  const handleValueChange = (details: { value: string[] }) => {
    onChange?.(details.value)
  }

  const handleClear = () => {
    onChange?.([])
  }

  return (
    <ArkSelect.Root
      id={id}
      collection={collection}
      value={selectedValues}
      onValueChange={handleValueChange}
      multiple={multiple}
      required={required}
      disabled={disabled}
    >
      <ArkSelect.Control>
        <ArkSelect.Trigger
          className={tw(
            INPUT_BORDER_CLASSNAME,
            'inline-flex min-w-0 shrink-0 cursor-pointer items-center justify-between gap-1 bg-white px-3 py-2 text-left text-nowrap select-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
        >
          <span className="min-w-0 truncate">
            {valueText ? (
              valueText
            ) : (
              <span className="text-gray-400">{placeholder}</span>
            )}
          </span>
          <div className="flex items-center gap-1">
            {!required && selectedValues.length > 0 && (
              <ArkSelect.ClearTrigger asChild>
                <DivButton
                  className="cursor-pointer p-1 text-sm text-gray-500 hover:text-gray-700"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleClear()
                  }}
                >
                  <PiX />
                </DivButton>
              </ArkSelect.ClearTrigger>
            )}

            <ArkSelect.Indicator>
              <PiCaretUpDown className="shrink-0" />
            </ArkSelect.Indicator>
          </div>
        </ArkSelect.Trigger>
      </ArkSelect.Control>

      {/* <Portal container={portalContainerRef || undefined}> */}
      <Portal>
        <ArkSelect.Positioner className="">
          <ArkSelect.Content
            className={tw(
              'z-50 max-h-[min(var(--available-height),21rem)]',
              'w-max min-w-(--reference-width) overflow-auto',
              'rounded-lg border border-gray-100 bg-white shadow-sm outline-none',
              'scrollbar-none'
            )}
          >
            {options.map((option) => {
              const hasDescription = !!option.description

              return (
                <ArkSelect.Item
                  key={option.value}
                  item={option}
                  className={tw(
                    'group relative cursor-pointer p-1 outline-none select-none',
                    hasDescription &&
                      'border-b border-gray-200 last:border-transparent'
                  )}
                >
                  <div className="flex items-start rounded-md p-2 pr-4 pl-8 transition-colors group-data-highlighted:bg-brand-100">
                    <ArkSelect.ItemIndicator className="pointer-events-none absolute top-4 left-2 text-brand-400">
                      <PiCheckBold />
                    </ArkSelect.ItemIndicator>

                    <div>
                      <ArkSelect.ItemText className="leading-0 font-medium text-nowrap select-none">
                        {option.label}
                      </ArkSelect.ItemText>

                      {option.description && (
                        <div className="text-sm text-gray-500">
                          {option.description}
                        </div>
                      )}
                    </div>
                  </div>
                </ArkSelect.Item>
              )
            })}
          </ArkSelect.Content>
        </ArkSelect.Positioner>
      </Portal>

      <ArkSelect.HiddenSelect />
    </ArkSelect.Root>
  )
}
