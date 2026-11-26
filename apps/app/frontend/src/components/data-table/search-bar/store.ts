import { createStoreContext } from '@repo/ui/lib/create-store-context.js'
import { createStore } from 'zustand'

interface Item {
  value: string
  ref: HTMLDivElement | null
}

export interface ValueDetail {
  reason: ChangeReason
  value: string
  isCustomValue: boolean
}

type ComboBoxStoreState = {
  inputHasFocus: boolean
  suppressOpen: boolean
  items: Array<Item>
  /**
   * explicilty highlighted value by user
   */
  highlightedValue: string | null
  allowCustomValue: boolean
  required: boolean
}

export type ChangeReason = 'submit' | 'change'

type ComboBoxStoreAction = {
  getIsOpen: () => boolean
  setSuppressOpen: (value: boolean) => void
  getValueDetails: (
    value: string,
    opts: { reason: ChangeReason; validate: boolean }
  ) => ValueDetail
  validateValue: (value: string) => string
  setInputHasFocus: (hasFocus: boolean) => void
  addItem: (item: Item) => void
  removeItemByValue: (value: string) => void
  getEffectiveHighlightedValue: (value: string) => string | null
  highlightItemByValue: (value: string | null) => void
  highlightNextItem: (value: string) => void
  highlightPrevItem: (value: string) => void
  getItemIsVisible: (itemValue: string, inputValue: string) => boolean
}

// Create the store you want to use
const createComboBoxStore = () =>
  createStore<ComboBoxStoreState & ComboBoxStoreAction>()((set, get) => ({
    addItem: (newItem) => {
      const s = get()

      const existing = s.items.find((i) => i.value === newItem.value)
      if (existing && existing.ref === newItem.ref) {
        return
      }

      const itemMap = new Map(s.items.map((item) => [item.value, item]))
      itemMap.set(newItem.value, newItem)

      const sortedItems = Array.from(itemMap.values()).sort((a, b) => {
        if (!a.ref || !b.ref) {
          return 0
        }

        const position = a.ref.compareDocumentPosition(b.ref)

        if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
          return -1
        }
        if (position & Node.DOCUMENT_POSITION_PRECEDING) {
          return 1
        }

        return 0
      })

      set({ items: sortedItems })
    },
    allowCustomValue: true,
    getEffectiveHighlightedValue: (value) => {
      const { items, highlightedValue, allowCustomValue, getItemIsVisible } =
        get()

      if (highlightedValue && getItemIsVisible(highlightedValue, value)) {
        return highlightedValue
      }

      if (allowCustomValue) {
        return null
      }

      return (
        items.find((item) => getItemIsVisible(item.value, value))?.value ?? null
      )
    },
    getIsOpen: () => {
      const { inputHasFocus, suppressOpen, items } = get()
      if (items.length === 0) {
        return false
      }
      if (suppressOpen) {
        return false
      }
      return inputHasFocus
    },
    getItemIsVisible: (itemValue, inputValue) => {
      const { items } = get()

      const item = items.find((i) => i.value === itemValue)
      if (!item) {
        return false
      }

      const isVisible = item.value
        .toLowerCase()
        .startsWith(inputValue.toLowerCase())

      return isVisible
    },
    getValueDetails: (value, opts) => {
      const s = get()

      const validValue = opts.validate ? s.validateValue(value) : value

      return {
        isCustomValue: !s.items.some((item) => item.value === value),
        reason: opts.reason,
        value: validValue,
      }
    },
    highlightedValue: null,
    highlightItemByValue: (id) => set({ highlightedValue: id }),
    highlightNextItem: (value) => {
      const { items, getEffectiveHighlightedValue, getItemIsVisible } = get()

      const visibleItems = items.filter((item) =>
        getItemIsVisible(item.value, value)
      )
      const effectiveHighlighted = getEffectiveHighlightedValue(value)
      const currentIndex = visibleItems.findIndex(
        (item) => item.value === effectiveHighlighted
      )
      const nextIndex = (currentIndex + 1) % visibleItems.length
      const nextValue = visibleItems[nextIndex]?.value

      if (nextValue) {
        set({ highlightedValue: nextValue })
      }
    },
    highlightPrevItem: (value) => {
      const { items, getEffectiveHighlightedValue, getItemIsVisible } = get()

      const visibleItems = items.filter((item) =>
        getItemIsVisible(item.value, value)
      )
      const effectiveHighlighted = getEffectiveHighlightedValue(value)
      const currentIndex = visibleItems.findIndex(
        (item) => item.value === effectiveHighlighted
      )
      const prevIndex =
        currentIndex <= 0 ? visibleItems.length - 1 : currentIndex - 1
      const nextValue = visibleItems[prevIndex]?.value

      if (nextValue) {
        set({ highlightedValue: nextValue })
      }
    },
    inputHasFocus: false,
    items: [],
    removeItemByValue: (id) =>
      set((state) => ({
        items: state.items.filter((item) => item.value !== id),
      })),
    required: false,
    setInputHasFocus: (hasFocus) => {
      const s = get()
      if (s.inputHasFocus === hasFocus) {
        return
      }

      set({ highlightedValue: null, inputHasFocus: hasFocus })
    },
    setSuppressOpen: (suppressOpen) =>
      // A submit ends the interaction, so a stale highlight must not survive it
      set(
        suppressOpen
          ? { highlightedValue: null, suppressOpen: true }
          : { suppressOpen: false }
      ),
    suppressOpen: false,
    validateValue: (value) => {
      const s = get()

      if (s.allowCustomValue) {
        return value || ''
      }

      if (s.items.some((item) => item.value === value)) {
        return value
      }

      return s.items[0]?.value ?? ''
    },
  }))

export const [ComboBoxStoreProvider, useComboBoxStore, useRawComboBoxStore] =
  createStoreContext('comboBox', createComboBoxStore)
