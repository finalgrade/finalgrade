import { useEffect, useState } from 'react'
import { PiLink, PiLinkBreak } from 'react-icons/pi'
import { isDeepEqual } from 'remeda'
import { IconButton } from '../../icon-button.js'

export interface Item {
  id: string
  label: string
  value: unknown
}

interface ConnectedFieldProps<T extends Item> {
  items: T[]
  onItemsChange: (items: T[]) => void
  renderField: (props: {
    item: T
    updateItem: (input: { id: Item['id']; value: Item['value'] }) => void
  }) => React.ReactNode
}

export const ConnectedField = <T extends Item>({
  items,
  onItemsChange,
  renderField,
}: ConnectedFieldProps<T>) => {
  const [areItemsLinked, setAreItemsLinked] = useState(true)

  useEffect(() => {
    const allValuesEqual = items.every((item) =>
      isDeepEqual(item.value, items[0]?.value)
    )
    if (areItemsLinked !== allValuesEqual) {
      setAreItemsLinked(allValuesEqual)
    }
  }, [items, areItemsLinked])

  const handleUpdateItem = (input: { id: string; value: T['value'] }) => {
    if (areItemsLinked) {
      onItemsChange(
        items.map((item) => ({
          ...item,
          label: item.label,
          value: input.value,
        }))
      )
      return
    }

    onItemsChange(
      items.map((item) =>
        item.id === input.id ? { ...item, value: input.value } : item
      )
    )
  }

  const handleLinkToggle = () => {
    if (areItemsLinked) {
      setAreItemsLinked(false)
      return
    }

    if (items.length === 0) {
      setAreItemsLinked(true)
      return
    }

    // When linking, set all values to the first item's value
    const firstValue = items[0]?.value
    onItemsChange(
      items.map((item) => ({
        ...item,
        value: firstValue,
      }))
    )
    setAreItemsLinked(true)
  }

  return (
    <div className="flex gap-4">
      <div className="space-y-2">
        {items.map((item) => (
          <div className="flex items-center gap-4" key={item.id}>
            <div className="w-20 text-sm">{item.label}</div>
            {renderField({
              item,
              updateItem: handleUpdateItem,
            })}
          </div>
        ))}
      </div>
      <div className="relative my-4 w-4 shrink-0 grow-0 border border-gray-300 border-l-transparent pr-2">
        <IconButton
          label={areItemsLinked ? 'Trenne Felder' : 'Verbinde Felder'}
          className="absolute top-1/2 left-4 -translate-1/2 bg-white text-base"
          onClick={() => handleLinkToggle()}
        >
          {areItemsLinked ? <PiLink /> : <PiLinkBreak />}
        </IconButton>
      </div>
    </div>
  )
}
