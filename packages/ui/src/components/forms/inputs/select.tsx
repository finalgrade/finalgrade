import {
  Select as ArkSelect,
  createListCollection,
  Portal,
  useSelect,
} from '@ark-ui/react'
import { ensureArray } from '@repo/utils'
import { type FC, useEffect, useRef } from 'react'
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
  const triggerRef = useRef<HTMLButtonElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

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

  const select = useSelect({
    collection,
    disabled,
    ...(id !== undefined && { id, ids: { trigger: id } }),
    multiple,
    onValueChange: handleValueChange,
    required,
    value: selectedValues,
  })

  useEffect(() => {
    if (!select.open || !portalContainerRef?.current) {
      return
    }

    const window = portalContainerRef.current.ownerDocument.defaultView
    if (!window) {
      return
    }

    // Radix handles Escape on document capture before Ark can dismiss the select.
    const handleEscape = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.isComposing ||
        !(event.target instanceof Node) ||
        (!contentRef.current?.contains(event.target) &&
          !triggerRef.current?.contains(event.target))
      ) {
        return
      }

      event.stopPropagation()
      select.setOpen(false)
    }

    window.addEventListener('keydown', handleEscape, true)
    return () => window.removeEventListener('keydown', handleEscape, true)
  }, [portalContainerRef, select.open, select.setOpen, select])

  return (
    <ArkSelect.RootProvider value={select}>
      <ArkSelect.Control>
        <ArkSelect.Trigger
          ref={triggerRef}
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

      {/* The portal is used to render the dropdown menu in a different part of the DOM tree, which can help with positioning and z-index issues */}
      <Portal container={portalContainerRef || undefined}>
        <ArkSelect.Positioner className="">
          <ArkSelect.Content
            ref={contentRef}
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
    </ArkSelect.RootProvider>
  )
}
