import { ToggleGroup } from 'radix-ui'
import { tw } from '../lib/tw.js'

export type Value = {
  value: string
  label: string
  description?: string
}

export interface DecentMenuProps<T extends readonly Value[]> {
  onValueChange: (value: T[number]['value']) => void
  values: T
  value: T[number]['value']
  className?: string
}

export const DecentMenu = <T extends readonly Value[]>({
  value,
  onValueChange,
  values,
  className,
}: DecentMenuProps<T>) => {
  return (
    <ToggleGroup.Root
      type="single"
      value={value as string}
      onValueChange={(nextVal) => onValueChange(nextVal as T[number]['value'])}
      className={tw('flex gap-2', className)}
    >
      {values.map((item) => (
        <ToggleGroup.Item
          key={item.value}
          value={item.value}
          className="cursor-pointer rounded-md p-1 font-medium text-gray-500 ring-brand-200 outline-0 transition-colors hover:text-gray-900 focus-visible:ring data-[state=on]:bg-gray-100 data-[state=on]:text-gray-900"
        >
          {item.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
