import { Empty } from '@repo/ui/components/empty.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { ScrollArea } from '@repo/ui/components/scroll-area.jsx'
import { fixRadixAutoFocus } from '@repo/ui/lib/fix-radix-autofocus.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Popover } from 'radix-ui'
import {
  PiCheckBold,
  PiExclamationMarkBold,
  PiWarning,
  PiX,
} from 'react-icons/pi'
import { useDocumentPageParams } from '../hooks.js'
import { useHints } from './use-hints.js'

export const ValidationHints = () => {
  const { studentId } = useDocumentPageParams()

  const documentValidationErrors = useHints()

  const hasHints = documentValidationErrors.length > 0

  if (!studentId) {
    return null
  }

  const content = (
    <>
      <ul className="">
        {documentValidationErrors.map((error, index) => (
          <li
            key={error.title + error.description}
            className={tw(
              'flex items-start gap-4 border-b border-b-gray-100 p-4 last:border-b-transparent'
            )}
          >
            <div
              className={tw(
                'mt-1 flex size-8 items-center justify-center rounded-full text-lg',
                error.level === 'error'
                  ? 'text-red-600 bg-red-50'
                  : 'text-orange-600 bg-orange-50'
              )}
            >
              {error.level === 'error' ? (
                <PiExclamationMarkBold />
              ) : (
                <PiWarning />
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-medium">{error.title}</h4>
              <p className="text-gray-500">{error.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <Popover.Root>
      <Popover.Trigger
        className={tw(
          'flex size-6 cursor-pointer items-center justify-center rounded-full text-sm',
          hasHints
            ? 'bg-orange-50 text-orange-600'
            : 'bg-green-100 text-green-600'
        )}
      >
        {hasHints ? <PiWarning /> : <PiCheckBold />}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          onOpenAutoFocus={fixRadixAutoFocus}
          className="z-10 flex h-100 w-sm flex-col overflow-hidden rounded-md border border-gray-100 bg-white shadow-md"
        >
          <header className="flex items-center justify-between p-3">
            <h3 className="text-lg font-medium">Hinweise</h3>
            <Popover.Close asChild>
              <IconButton label="schließen">
                <PiX />
              </IconButton>
            </Popover.Close>
          </header>
          <ScrollArea.Root className="h-full flex-1">
            <ScrollArea.Viewport className="">
              {hasHints ? (
                content
              ) : (
                <Empty.Root className="mt-3 p-3">
                  <Empty.Header>
                    <Empty.Title>Keine Hinweise</Empty.Title>
                  </Empty.Header>
                  <Empty.Content>
                    <Empty.Description>
                      Alles okay! Es sind keine Hinweise für dieses Dokument
                      vorhanden.
                    </Empty.Description>
                  </Empty.Content>
                </Empty.Root>
              )}
            </ScrollArea.Viewport>
          </ScrollArea.Root>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
