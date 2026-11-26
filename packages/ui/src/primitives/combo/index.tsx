import { Popover } from 'radix-ui'
import { useState } from 'react'

const Combo = {} as any

export const TestComboBox = () => {
  const [isOpen, setIsOpen] = useState(false)

  const [selectedItem, setSelectedItem] = useState<string | null>(null)

  return (
    <Combo.Root
      value={selectedItem}
      onValueChange={(value: string) => setSelectedItem(value)}
      searchFn={(items: string[], query: string) =>
        items.filter((item) => item.toLowerCase().includes(query.toLowerCase()))
      }
    >
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger asChild>
          <Combo.Input onTriggerOpen={() => setIsOpen(true)} />
        </Popover.Trigger>

        <Popover.Content
          className="
          w-64
          rounded
          border
          border-gray-300
          bg-white
          p-4
          shadow-lg
        "
        >
          <Combo.List>
            <Combo.Item value="item1">Item 1</Combo.Item>
            <Combo.Item value="item2">Item 2</Combo.Item>
            <Combo.Item value="item3">Item 3</Combo.Item>
          </Combo.List>
        </Popover.Content>
      </Popover.Root>
    </Combo.Root>
  )
}
