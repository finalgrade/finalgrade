import { tw } from '@repo/ui/lib/tw.js'
import { useThrottledCallback } from '@tanstack/react-pacer'
import React from 'react'
import { PiMagnifyingGlass } from 'react-icons/pi'

export interface SearchInputProps {
  placeholder?: string
  defaultValue?: string
  onChange?: (value: string) => void
  className?: string
  debouncedMs?: number
}

export const SearchInput: React.FC<SearchInputProps> = ({
  placeholder = 'Suche ...',
  defaultValue,
  onChange,
  className,
  debouncedMs = 200,
}) => {
  const debouncedChange = useThrottledCallback(
    (value: string) => {
      onChange?.(value)
    },
    { leading: true, wait: debouncedMs }
  )

  return (
    <div className={tw('relative min-w-20', className)}>
      <PiMagnifyingGlass
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-500"
        size={18}
      />
      <input
        type="text"
        placeholder={placeholder}
        className="w-full rounded-full border border-gray-300 bg-white py-2 pr-3 pl-9 text-sm transition outline-none focus:border-gray-400 focus:ring-2 focus:ring-gray-200"
        value={defaultValue}
        onChange={(e) => debouncedChange(e.target.value)}
      />
    </div>
  )
}
