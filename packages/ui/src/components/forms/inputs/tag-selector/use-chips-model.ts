import { useCallback, useMemo } from 'react'
import type { TagSelectorOption } from './types.js'

interface ChipEntry extends TagSelectorOption {
  pinned: boolean
}

export const useChipsModel = (
  options: TagSelectorOption[],
  selectedValues: string[],
  pinnedOptions: string[],
  update: (next: string[]) => void
) => {
  const chips: ChipEntry[] = useMemo(() => {
    const pinned: ChipEntry[] = options
      .filter((o) => pinnedOptions.includes(o.value))
      .map((o) => ({ ...o, pinned: true }))
    const unpinnedSelected: ChipEntry[] = []
    selectedValues.forEach((v) => {
      if (pinnedOptions.includes(v)) {
        return
      }
      const found = options.find((o) => o.value === v)
      if (found) {
        unpinnedSelected.push({ ...found, pinned: false })
      }
    })
    return [...pinned, ...unpinnedSelected]
  }, [options, selectedValues, pinnedOptions])

  const isChipSelected = useCallback(
    (value: string) => selectedValues.includes(value),
    [selectedValues]
  )

  const togglePinned = useCallback(
    (value: string) => {
      if (!pinnedOptions.includes(value)) {
        return
      }
      if (selectedValues.includes(value)) {
        update(selectedValues.filter((v) => v !== value))
      } else {
        update([...selectedValues, value])
      }
    },
    [pinnedOptions, selectedValues, update]
  )

  const removeUnpinned = useCallback(
    (value: string) => {
      if (pinnedOptions.includes(value)) {
        return
      }
      if (selectedValues.includes(value)) {
        update(selectedValues.filter((v) => v !== value))
      }
    },
    [pinnedOptions, selectedValues, update]
  )

  return {
    chips,
    isChipSelected,
    removeUnpinned,
    togglePinned,
  }
}
