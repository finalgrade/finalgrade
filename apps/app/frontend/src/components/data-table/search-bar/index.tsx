import { useHotkeys } from '@tanstack/react-hotkeys'
import { produce } from 'immer'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PiMagnifyingGlass } from 'react-icons/pi'
import { first, take } from 'remeda'
import { ComboBoxBase } from './combo-box-base.js'
import { FilterGroupInput } from './filter-group-input.jsx'
import type { FilterProperty, FilterValue, SearchBarValue } from './types.js'

const MemoFilterGroupInput = memo(FilterGroupInput)

export type FilterGroupEditMode = 'operator' | 'value' | 'none'

export const SearchBar = ({
  value,
  onValueChange: onSearchBarValueChange,
  filterProperties,
}: {
  value: SearchBarValue
  onValueChange: (value: SearchBarValue) => void
  filterProperties: FilterProperty[]
}) => {
  const filterValues = useMemo(() => {
    return value.type === 'filter' ? value.filter : []
  }, [value])
  const searchTerm = value.type === 'searchTerm' ? value.searchTerm : ''
  const [activeFilterGroup, setActiveFilterGroup] = useState<number | null>(
    null
  )

  const [highlightedFilterGroup, setHighlightedFilterGroup] = useState<
    number | null
  >(null)

  const activateFilterGroup = useCallback(
    (index: number | null) => {
      if (activeFilterGroup !== index) {
        setActiveFilterGroup(index)
      }
      if (highlightedFilterGroup !== null) {
        setHighlightedFilterGroup(null)
      }
    },
    [activeFilterGroup, highlightedFilterGroup]
  )

  const containerRef = useRef<HTMLDivElement>(null)
  const searchComboBoxRef = useRef<HTMLInputElement>(null)
  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    if (searchTerm && inputValue !== searchTerm) {
      setInputValue(searchTerm)
    }
  }, [searchTerm])

  const moveHighlightLeft = useCallback(() => {
    if (activeFilterGroup !== null) {
      return
    }

    if (inputValue.trim() !== '') {
      return
    }

    const nextHighlightedIndex =
      highlightedFilterGroup !== null
        ? highlightedFilterGroup - 1
        : filterValues.length - 1

    if (nextHighlightedIndex >= 0) {
      setHighlightedFilterGroup(nextHighlightedIndex)
      return
    }
  }, [
    activeFilterGroup,
    highlightedFilterGroup,
    filterValues.length,
    inputValue,
  ])

  const moveHighlightRight = useCallback(() => {
    if (activeFilterGroup !== null) {
      return
    }

    if (highlightedFilterGroup === null) {
      return
    }

    const nextHighlightedIndex = highlightedFilterGroup + 1

    if (nextHighlightedIndex >= filterValues.length) {
      setHighlightedFilterGroup(null)
      searchComboBoxRef.current?.focus()
      return
    }

    setHighlightedFilterGroup(nextHighlightedIndex)
  }, [activeFilterGroup, highlightedFilterGroup, filterValues.length])

  const handleEnter = useCallback(() => {
    if (activeFilterGroup === null && highlightedFilterGroup !== null) {
      activateFilterGroup(highlightedFilterGroup)
      return
    }
  }, [activateFilterGroup, activeFilterGroup, highlightedFilterGroup])

  const handleBackspace = useCallback(() => {
    if (activeFilterGroup !== null) {
      return
    }

    if (highlightedFilterGroup === null) {
      return
    }

    const nextFilterValues = produce(filterValues, (draft) => {
      draft.splice(highlightedFilterGroup, 1)
      return draft
    })

    onSearchBarValueChange({
      filter: nextFilterValues,
      type: 'filter',
    })

    const nextHighlightedIndex =
      highlightedFilterGroup >= filterValues.length - 1
        ? filterValues.length - 2
        : highlightedFilterGroup

    if (nextHighlightedIndex < 0) {
      setHighlightedFilterGroup(null)
      searchComboBoxRef.current?.focus()
      return
    }

    setHighlightedFilterGroup(nextHighlightedIndex)
  }, [
    activeFilterGroup,
    highlightedFilterGroup,
    filterValues,
    onSearchBarValueChange,
  ])

  useHotkeys(
    [
      {
        callback: moveHighlightLeft,
        hotkey: 'ArrowLeft',
      },
      {
        callback: () => {
          if (highlightedFilterGroup !== null) {
            handleBackspace()
            return
          }

          moveHighlightLeft()
        },
        hotkey: 'Backspace',
      },
      {
        callback: moveHighlightRight,
        hotkey: 'ArrowRight',
      },
      {
        callback: handleEnter,
        hotkey: 'Enter',
      },
      {
        callback: handleBackspace,
        hotkey: 'Delete',
      },
      {
        callback: (e) => {
          if (activeFilterGroup !== null) {
            e.preventDefault()
            activateFilterGroup(null)
            searchComboBoxRef.current?.focus()
            return
          }
        },
        hotkey: 'Tab',
      },
      {
        callback: (e) => {
          if (activeFilterGroup !== null) {
            e.preventDefault()
            setActiveFilterGroup(null)
            setHighlightedFilterGroup(activeFilterGroup)
            searchComboBoxRef.current?.focus()
            return
          }

          searchComboBoxRef.current?.blur()
        },
        hotkey: 'Escape',
      },
    ],
    {
      conflictBehavior: 'allow',
      ignoreInputs: false,
      preventDefault: false,
      stopPropagation: false,
      target: containerRef,
    }
  )

  const handleFilterValueChange = useCallback(
    (nextValue: FilterValue, filterIndex: number) => {
      const nextFilterValues = produce(filterValues, (draft) => {
        draft[filterIndex] = nextValue
        return draft
      })

      activateFilterGroup(null)
      onSearchBarValueChange({ filter: nextFilterValues, type: 'filter' })
      setInputValue('')
      searchComboBoxRef.current?.focus()
    },
    [filterValues, onSearchBarValueChange, activateFilterGroup]
  )

  const handleAddNewValueChange = useCallback(
    (nextValue: FilterValue) => {
      const filterIndex = filterValues.length

      const nextFilterValues = produce(filterValues, (draft) => {
        draft[filterIndex] = nextValue
        return draft
      })
      setInputValue('')
      onSearchBarValueChange({ filter: nextFilterValues, type: 'filter' })

      activateFilterGroup(filterIndex)
    },
    [filterValues, onSearchBarValueChange, activateFilterGroup]
  )

  const handleDelete = useCallback(
    (
      filterIndex: number,
      { focusInputAfterDelete }: { focusInputAfterDelete: boolean }
    ) => {
      const nextFilterValues = produce(filterValues, (draft) => {
        draft.splice(filterIndex, 1)
        return draft
      })

      activateFilterGroup(null)
      onSearchBarValueChange({ filter: nextFilterValues, type: 'filter' })
      setInputValue('')
      if (focusInputAfterDelete) {
        searchComboBoxRef.current?.focus()
      }
    },
    [filterValues, onSearchBarValueChange, activateFilterGroup]
  )

  return (
    <div ref={containerRef} className="flex gap-2">
      <div className="flex items-center text-gray-500">
        <PiMagnifyingGlass />
      </div>
      <div className="flex items-center gap-1">
        {filterValues.map((filterValue, index) => {
          const id = `filter-${index}`

          return (
            <MemoFilterGroupInput
              key={id}
              filterValue={filterValue}
              filterProperties={filterProperties}
              onFilterValueChange={(nextValue) => {
                handleFilterValueChange(nextValue, index)
              }}
              isActive={activeFilterGroup === index}
              onIsActiveChange={(isActive) => {
                if (isActive) {
                  activateFilterGroup(index)
                  return
                }

                setActiveFilterGroup((prev) => (prev === index ? null : prev))
              }}
              onDelete={(issuer) => {
                handleDelete(index, {
                  focusInputAfterDelete: issuer === 'hotkey',
                })
              }}
              highlighted={highlightedFilterGroup === index}
            />
          )
        })}
      </div>
      <div className="flex w-full items-center px-1 py-2">
        <ComboBoxBase.Root
          value={inputValue}
          submitOnBlur
          onValueChange={(valueDetails) => {
            if (valueDetails.reason === 'change') {
              setInputValue(valueDetails.value || '')
              return
            }

            if (valueDetails.reason === 'submit') {
              if (valueDetails.isCustomValue) {
                const val = valueDetails.value || ''

                if (filterValues.length === 0) {
                  onSearchBarValueChange({
                    searchTerm: val,
                    type: 'searchTerm',
                  })
                  setInputValue(val)
                  setHighlightedFilterGroup(null)
                } else if (val.trim() !== '') {
                  const firstProperty = first(filterProperties)

                  if (!firstProperty) {
                    return
                  }

                  handleAddNewValueChange({
                    operator: '~',
                    property: firstProperty.name,
                    value: val,
                  })
                  setInputValue('')
                  setHighlightedFilterGroup(null)
                }
                return
              }

              handleAddNewValueChange({
                operator: null,
                property: valueDetails.value || '',
                value: null,
              })
              setInputValue('')
              setHighlightedFilterGroup(null)
            }
          }}
          allowCustomValue
        >
          <ComboBoxBase.Control>
            <ComboBoxBase.Input
              ref={searchComboBoxRef}
              onFocus={() => {
                activateFilterGroup(null)
              }}
              placeholder={`suche nach ${take(filterProperties, 3)
                .map((p) => p.label)
                .join(', ')}`}
              style={{
                width: '100%',
              }}
            />
          </ComboBoxBase.Control>
          <ComboBoxBase.Content>
            {filterProperties.map((item) => (
              <ComboBoxBase.Item key={item.name} value={item.name}>
                {item.name}
              </ComboBoxBase.Item>
            ))}
            <ComboBoxBase.Empty className="flex items-center gap-1 text-gray-500">
              {value.type === 'searchTerm' ? (
                <PiMagnifyingGlass />
              ) : (
                <span>~</span>
              )}
              &quot;{inputValue}&quot;
            </ComboBoxBase.Empty>
          </ComboBoxBase.Content>
        </ComboBoxBase.Root>
      </div>
    </div>
  )
}
