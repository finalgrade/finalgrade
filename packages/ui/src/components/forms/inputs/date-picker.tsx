import {
  DatePicker as ArkDatePicker,
  type DateValue,
  parseDate,
} from '@ark-ui/react/date-picker'
import { Portal } from '@ark-ui/react/portal'
import { useMemo, useState } from 'react'
import { PiCalendarBlank, PiCaretLeft, PiCaretRight, PiX } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { IconButton } from '../../icon-button.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from '../inputs/shared.js'

export interface DatePickerProps {
  id?: string
  value: string | null // ISO 8601 format: YYYY-MM-DD
  onChange?: (value: string | null) => void
  className?: string
  name?: string
  disabled?: boolean
  min?: string // ISO
  max?: string // ISO
  locale?: string
  required?: boolean
}

const toISO8601 = (value: string): string => {
  if (!value) {
    return ''
  }
  const date = new Date(value)
  return date.toISOString().split('T')[0]
}

const useParsedDate = (value: string | null): DateValue | undefined => {
  return useMemo(() => {
    if (!value) {
      return undefined
    }
    try {
      const preParsed = toISO8601(value)
      const parsed = parseDate(preParsed)
      return parsed
    } catch {
      return undefined
    }
  }, [value])
}

export const DatePicker = ({
  id,
  value,
  onChange,
  min,
  max,
  disabled,
  locale = 'de-DE',
  name,
  className,
  required,
}: DatePickerProps) => {
  const [open, setOpen] = useState(false)
  const dateValue = useParsedDate(value)

  const minValue = useParsedDate(min || null)
  const maxValue = useParsedDate(max || null)

  return (
    <ArkDatePicker.Root
      id={id}
      value={dateValue ? [dateValue] : []}
      onValueChange={({ value: val }) => {
        const dateStr = val[0]?.toString()
        onChange?.(dateStr || null)
      }}
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      locale={locale}
      startOfWeek={1}
      min={minValue}
      max={maxValue}
      disabled={disabled}
      closeOnSelect
      outsideDaySelectable
      format={(date) => {
        if (!date) {
          return ''
        }
        const [y, m, d] = date.toString().split('-')
        return `${d}.${m}.${y}`
      }}
      name={name}
      lazyMount
      required={required}
      className={className}
    >
      <ArkDatePicker.Control className="flex items-center gap-2">
        <ArkDatePicker.Input
          className={tw(
            INPUT_BORDER_CLASSNAME,
            INPUT_VALUE_COLOR_CLASSNAME,
            'w-full px-3 py-2 transition-all disabled:cursor-not-allowed disabled:opacity-50'
          )}
          placeholder="TT.MM.JJJJ"
        />
        <ArkDatePicker.Trigger asChild>
          <IconButton label="Kalender öffnen">
            <PiCalendarBlank className="size-5" aria-hidden />
          </IconButton>
        </ArkDatePicker.Trigger>
        {!required && (
          <ArkDatePicker.ClearTrigger asChild>
            <IconButton label="Datum löschen">
              <PiX className="size-5" aria-hidden />
            </IconButton>
          </ArkDatePicker.ClearTrigger>
        )}
      </ArkDatePicker.Control>
      <Portal>
        <ArkDatePicker.Positioner className="z-50 mt-1">
          <ArkDatePicker.Content className="z-50 w-80 space-y-3 rounded-lg border border-gray-200 bg-white p-3 shadow-lg ring-1 ring-black/5 data-[state=closed]:hidden">
            <div className="flex items-center justify-between gap-2">
              <ArkDatePicker.ViewControl className="flex flex-1 items-center justify-between text-sm font-medium">
                <ArkDatePicker.PrevTrigger
                  className="cursor-pointer rounded-md p-2 hover:bg-gray-100 focus:ring-2 focus:ring-brand-500/40 focus:outline-none"
                  aria-label="Vorheriger"
                >
                  <PiCaretLeft className="size-4" aria-hidden />
                </ArkDatePicker.PrevTrigger>
                <ArkDatePicker.ViewTrigger className="cursor-pointer rounded-md px-3 py-2 hover:bg-gray-100 focus:ring-2 focus:ring-brand-500/40 focus:outline-none">
                  <ArkDatePicker.RangeText />
                </ArkDatePicker.ViewTrigger>
                <ArkDatePicker.NextTrigger
                  className="cursor-pointer rounded-md p-2 hover:bg-gray-100 focus:ring-2 focus:ring-brand-500/40 focus:outline-none"
                  aria-label="Nächster"
                >
                  <PiCaretRight className="size-4" aria-hidden />
                </ArkDatePicker.NextTrigger>
              </ArkDatePicker.ViewControl>
            </div>
            {/* Day View */}
            <ArkDatePicker.View view="day" className="space-y-2">
              <ArkDatePicker.Context>
                {(ctx) => (
                  <>
                    <ArkDatePicker.Table className="w-full border-collapse text-center select-none">
                      <ArkDatePicker.TableHead>
                        <ArkDatePicker.TableRow className="text-xs text-gray-500">
                          {ctx.weekDays.map((wd) => (
                            <ArkDatePicker.TableHeader
                              key={wd.short}
                              className="py-1 font-medium"
                            >
                              {wd.short}
                            </ArkDatePicker.TableHeader>
                          ))}
                        </ArkDatePicker.TableRow>
                      </ArkDatePicker.TableHead>
                      <ArkDatePicker.TableBody>
                        {ctx.weeks.map((week) => (
                          <ArkDatePicker.TableRow
                            key={week.map((d) => d.toString()).join('-')}
                          >
                            {week.map((day) => (
                              <ArkDatePicker.TableCell
                                key={day.toString()}
                                value={day}
                                className="p-0"
                              >
                                <ArkDatePicker.TableCellTrigger
                                  className={tw(
                                    'm-0.5 flex size-8 cursor-pointer items-center justify-center rounded-md text-sm transition-colors',
                                    'data-selected:bg-brand-600 data-selected:text-white',
                                    'data-today:ring-1 data-today:ring-brand-500',
                                    'hover:bg-brand-100 data-disabled:cursor-not-allowed data-disabled:opacity-40',
                                    'data-outside-range:text-gray-400'
                                  )}
                                >
                                  {day.day}
                                </ArkDatePicker.TableCellTrigger>
                              </ArkDatePicker.TableCell>
                            ))}
                          </ArkDatePicker.TableRow>
                        ))}
                      </ArkDatePicker.TableBody>
                    </ArkDatePicker.Table>
                  </>
                )}
              </ArkDatePicker.Context>
            </ArkDatePicker.View>
            {/* Month View */}
            <ArkDatePicker.View view="month" className="space-y-2">
              <ArkDatePicker.Context>
                {(ctx) => (
                  <ArkDatePicker.Table className="w-full text-center select-none">
                    <ArkDatePicker.TableBody>
                      {ctx
                        .getMonthsGrid({ columns: 4, format: 'short' })
                        .map((row) => (
                          <ArkDatePicker.TableRow
                            key={row.map((m) => m.value.toString()).join('-')}
                          >
                            {row.map((m) => (
                              <ArkDatePicker.TableCell
                                key={m.value.toString()}
                                value={m.value}
                                className="p-1"
                              >
                                <ArkDatePicker.TableCellTrigger className="flex h-10 w-full cursor-pointer items-center justify-center rounded-md text-sm hover:bg-brand-100 data-selected:bg-brand-600 data-selected:text-white">
                                  {m.label}
                                </ArkDatePicker.TableCellTrigger>
                              </ArkDatePicker.TableCell>
                            ))}
                          </ArkDatePicker.TableRow>
                        ))}
                    </ArkDatePicker.TableBody>
                  </ArkDatePicker.Table>
                )}
              </ArkDatePicker.Context>
            </ArkDatePicker.View>
            {/* Year View */}
            <ArkDatePicker.View view="year" className="space-y-2">
              <ArkDatePicker.Context>
                {(ctx) => (
                  <ArkDatePicker.Table className="w-full text-center select-none">
                    <ArkDatePicker.TableBody>
                      {ctx.getYearsGrid({ columns: 4 }).map((row) => (
                        <ArkDatePicker.TableRow
                          key={row.map((y) => y.value.toString()).join('-')}
                        >
                          {row.map((y) => (
                            <ArkDatePicker.TableCell
                              key={y.value.toString()}
                              value={y.value}
                              className="p-1"
                            >
                              <ArkDatePicker.TableCellTrigger className="flex h-10 w-full cursor-pointer items-center justify-center rounded-md text-sm hover:bg-brand-100 data-selected:bg-brand-600 data-selected:text-white">
                                {y.label}
                              </ArkDatePicker.TableCellTrigger>
                            </ArkDatePicker.TableCell>
                          ))}
                        </ArkDatePicker.TableRow>
                      ))}
                    </ArkDatePicker.TableBody>
                  </ArkDatePicker.Table>
                )}
              </ArkDatePicker.Context>
            </ArkDatePicker.View>
          </ArkDatePicker.Content>
        </ArkDatePicker.Positioner>
      </Portal>
    </ArkDatePicker.Root>
  )
}
