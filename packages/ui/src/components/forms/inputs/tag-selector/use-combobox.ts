import { useCombobox } from 'downshift'
import { useMemo } from 'react'
import { useMatchSorter } from '../../../../hooks/use-match-sorter.js'
import type { TagSelectorOption } from './types.js'

interface Params {
  options: TagSelectorOption[]
  values: string[]
  inputValue: string
  setInputValue: (v: string) => void
  addValue: (v: string) => void
  openOnInputInteraction: boolean
  disabled?: boolean
}

export const useChipsCombobox = ({
  options,
  values,
  inputValue,
  setInputValue,
  addValue,
  openOnInputInteraction,
  disabled,
}: Params) => {
  const unselected = useMemo(() => {
    const selectedSet = new Set(values)
    return options.filter((o) => !selectedSet.has(o.value))
  }, [options, values])

  const listItems = useMatchSorter({
    items: unselected,
    keys: ['label'],
    searchTerm: inputValue,
  })

  const combobox = useCombobox({
    defaultHighlightedIndex: 0,
    inputValue,
    items: listItems,
    itemToString: (i) => (i ? i.label : ''),
    onStateChange({ inputValue: newVal, type, selectedItem: si }) {
      if (
        type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
        type === useCombobox.stateChangeTypes.ItemClick
      ) {
        if (si && !values.includes(si.value)) {
          addValue(si.value)
        }
        return
      }
      if (type === useCombobox.stateChangeTypes.InputChange) {
        setInputValue(newVal ?? '')
      }
    },
    selectedItem: null,
    stateReducer(state, actionAndChanges) {
      const { changes, type } = actionAndChanges
      if (type === useCombobox.stateChangeTypes.InputKeyDownArrowDown) {
        if (state.isOpen && state.highlightedIndex === listItems.length - 1) {
          return { ...changes, highlightedIndex: state.highlightedIndex }
        }
        return changes
      }
      if (type === useCombobox.stateChangeTypes.InputKeyDownArrowUp) {
        if (state.isOpen && state.highlightedIndex === 0) {
          return { ...changes, highlightedIndex: 0, isOpen: false }
        }
        return changes
      }
      if (type === useCombobox.stateChangeTypes.InputClick) {
        if (!openOnInputInteraction) {
          return { ...changes, isOpen: state.isOpen }
        }
        return changes
      }
      if (
        type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
        type === useCombobox.stateChangeTypes.ItemClick
      ) {
        return { ...changes, highlightedIndex: 0, isOpen: true }
      }
      return changes
    },
  })

  return {
    ...combobox,
    disabled,
    listItems,
  }
}
