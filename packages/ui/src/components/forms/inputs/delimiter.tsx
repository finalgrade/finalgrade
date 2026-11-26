import { Popover } from 'radix-ui'
import { type FC, type ReactNode, useCallback, useRef, useState } from 'react'
import { PiCaretUpDown, PiCheckBold } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { usePortalContainer } from '../../portal-container.js'
import { INPUT_BORDER_CLASSNAME } from './shared.js'

const SPACE = ' '
const NEWLINE = '\n'
const ITEM_SELECTOR = '[data-delimiter-item]'

const PRESETS = [
  { label: 'Leerzeichen', value: SPACE },
  { label: 'Neue Zeile', value: NEWLINE },
] as const

const getDisplayLabel = (value: string): string =>
  PRESETS.find((p) => p.value === value)?.label ?? value

const isPreset = (value: string) => PRESETS.some((p) => p.value === value)

const CheckItem: FC<{ active: boolean; children: ReactNode }> = ({
  active,
  children,
}) => (
  <div className="relative flex w-full cursor-default items-center rounded-sm p-2 pl-8 text-sm hover:bg-brand-100">
    {active && (
      <PiCheckBold className="pointer-events-none absolute left-2 text-brand-400" />
    )}
    {children}
  </div>
)

export interface DelimiterInputProps {
  id?: string
  className?: string
  value: string
  onChange?: (value: string) => void
  disabled?: boolean
}

export const DelimiterInput: FC<DelimiterInputProps> = ({
  id,
  className,
  value,
  onChange,
  disabled,
}) => {
  const portalContainerRef = usePortalContainer()
  const [open, setOpen] = useState(false)
  const customInputRef = useRef<HTMLInputElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const customValue = isPreset(value) ? '' : value
  const [localCustom, setLocalCustom] = useState(customValue)
  const isDirty = localCustom !== '' && localCustom !== customValue

  const confirm = () => {
    if (!isDirty) {
      return
    }
    onChange?.(localCustom)
    setOpen(false)
  }

  const moveFocus = useCallback((direction: 1 | -1) => {
    const items = Array.from(
      contentRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []
    )
    const idx = items.indexOf(document.activeElement as HTMLElement)
    const next = items[idx + direction]
    next?.focus()
  }, [])

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setLocalCustom(customValue)
        }
        setOpen(next)
      }}
    >
      <Popover.Trigger
        id={id}
        disabled={disabled}
        className={tw(
          INPUT_BORDER_CLASSNAME,
          'inline-flex cursor-pointer items-center justify-between gap-2 bg-white px-3 py-2 text-left text-sm text-nowrap',
          disabled && 'cursor-not-allowed opacity-50',
          className
        )}
      >
        <span>{getDisplayLabel(value)}</span>
        <PiCaretUpDown className="shrink-0 text-gray-500" />
      </Popover.Trigger>

      <Popover.Portal container={portalContainerRef?.current}>
        <Popover.Content
          ref={contentRef}
          side="bottom"
          align="start"
          sideOffset={4}
          className="z-50 rounded-lg border border-gray-100 bg-white p-1 shadow-sm"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              moveFocus(1)
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              moveFocus(-1)
            }
          }}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            requestAnimationFrame(() => {
              if (!isPreset(value)) {
                customInputRef.current?.focus()
              } else {
                const items =
                  contentRef.current?.querySelectorAll<HTMLElement>(
                    ITEM_SELECTOR
                  )
                const idx = PRESETS.findIndex((p) => p.value === value)
                items?.[idx >= 0 ? idx : 0]?.focus()
              }
            })
          }}
        >
          {PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              data-delimiter-item
              className="w-full outline-none focus:bg-brand-50"
              onClick={() => {
                onChange?.(preset.value)
                setLocalCustom('')
                setOpen(false)
              }}
            >
              <CheckItem active={value === preset.value}>
                {preset.label}
              </CheckItem>
            </button>
          ))}

          <CheckItem active={!isPreset(value) && value !== ''}>
            <label className="flex w-full items-center gap-2">
              <span className="text-nowrap text-gray-500">Zeichen:</span>
              <div className={tw(INPUT_BORDER_CLASSNAME, 'relative')}>
                <input
                  ref={customInputRef}
                  data-delimiter-item
                  className="w-16 bg-transparent px-2 py-0.5 pr-7 text-sm text-gray-900 outline-none"
                  value={localCustom}
                  onChange={(e) => setLocalCustom(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirm()}
                />
                {isDirty && (
                  <button
                    type="button"
                    className="absolute top-1/2 right-0.5 flex -translate-y-1/2 items-center justify-center rounded-sm border border-brand-300 bg-brand-50 p-0.5 text-brand-600 shadow-sm transition-colors hover:bg-brand-200"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={confirm}
                  >
                    <PiCheckBold className="size-3" />
                  </button>
                )}
              </div>
            </label>
          </CheckItem>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
