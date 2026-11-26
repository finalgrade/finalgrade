import { createListCollection, Listbox } from '@ark-ui/react/listbox'
import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.js'
import { tw } from '@repo/ui/lib/tw.js'
import { useLiveQuery } from '@tanstack/react-db'
import { useEffect } from 'react'
import { PiCheckBold } from 'react-icons/pi'
import { first } from 'remeda'
import { uploadCollection } from '@/api/db/upload.js'
import { useFileUploadDialog } from './hook.js'

export const UploadList = () => {
  const { data: uploads } = useLiveQuery({ query: (q) =>
      q.from({ g: uploadCollection }).orderBy(({ g }) => g.updatedAt, 'desc') })

  const searchTerm = useFileUploadDialog(
    (state) => state.props?.searchTerm || ''
  )
  const selectedItemId = useFileUploadDialog(
    (state) => state.props?.selectedItemId || null
  )
  const highlightedItemId = useFileUploadDialog(
    (state) => state.props?.highlightedItemId || null
  )

  const filteredOptions = useMatchSorter({
    items: uploads || [],
    keys: ['displayName'],
    searchTerm,
  })

  const collection = createListCollection({
    items: filteredOptions.map((upload) => ({
      value: upload.id,
      ...upload,
    })),
  })

  useEffect(() => {
    if (!selectedItemId) {
      const firstItem = first(uploads)
      if (!firstItem) {
        return
      }

      useFileUploadDialog.setState(() => ({
        props: {
          selectedItemId: firstItem.id,
        },
      }))
    }
  }, [uploads, selectedItemId])

  return (
    <div className="flex h-full flex-col">
      <div className="p-4">
        <h2>Uploads</h2>
        <input
          className="border border-gray-300 p-2"
          placeholder="suche"
          value={searchTerm}
          onChange={(e) => {
            useFileUploadDialog.setState(() => ({
              props: {
                searchTerm: e.target.value,
              },
            }))
          }}
        />
      </div>

      <ScrollArea.Root className="flex-1">
        <ScrollArea.Viewport className="p-4">
          <Listbox.Root
            collection={collection}
            onValueChange={({ items }) => {
              useFileUploadDialog.setState(() => ({
                props: {
                  selectedItemId: first(items)?.id || null,
                },
              }))
            }}
            onHighlightChange={({ highlightedItem }) => {
              useFileUploadDialog.setState(() => ({
                props: {
                  highlightedItemId: highlightedItem?.id || null,
                  selectedItemId: highlightedItem?.id || null,
                },
              }))
            }}
            value={selectedItemId ? [selectedItemId as string] : []}
            highlightedValue={highlightedItemId}
          >
            <Listbox.Label className="sr-only">Select an upload</Listbox.Label>
            <Listbox.Content className="outline-none">
              {collection.items.map((item) => (
                <Listbox.Item
                  key={item.value}
                  item={item}
                  className={tw(
                    'group flex cursor-pointer gap-6 rounded-sm p-2 hover:bg-gray-100',
                    'data-highlighted:bg-gray-100'
                  )}
                >
                  <div
                    className={tw(
                      'flex size-6 items-center justify-center rounded-full border-2 border-gray-300',
                      'text-brand-50 group-data-selected:border-brand-500 group-data-selected:bg-brand-500'
                    )}
                  >
                    <Listbox.ItemIndicator>
                      <PiCheckBold />
                    </Listbox.ItemIndicator>
                  </div>
                  <Listbox.ItemText className={''}>
                    {item.displayName}
                  </Listbox.ItemText>
                </Listbox.Item>
              ))}
            </Listbox.Content>
          </Listbox.Root>
        </ScrollArea.Viewport>
      </ScrollArea.Root>
    </div>
  )
}
