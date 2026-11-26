import { Slot } from 'radix-ui'
import { type FC, type ReactNode, useRef, useState } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { tw } from '../../../lib/tw.js'
import { Button } from '../../button.js'
import { Dialog } from '../../dialog/dialog-base.js'
import { Info } from '../../info.js'
import { Panel } from '../../panel.js'

export interface TextDialogProps {
  value: string
  onChange: (value: string) => void
  title: string
  subtitle: string
  placeholder?: string
  info?: ReactNode
  children?: ReactNode
  className?: string
  disabled?: boolean
}

export const TextDialog: FC<TextDialogProps> = ({
  value,
  onChange,
  title,
  info,
  subtitle,
  placeholder,
  children,
  className,
  disabled,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog.Root open={isOpen} modal={false}>
      <Slot.Root
        onClick={() => {
          setIsOpen(true)
        }}
      >
        {children}
      </Slot.Root>

      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content
          onOpenAutoFocus={() => {
            setTimeout(() => {
              textareaRef.current?.focus()
              textareaRef.current?.setSelectionRange(
                textareaRef.current.value.length,
                textareaRef.current.value.length
              )
            }, 50)
          }}
        >
          <Dialog.Content
            className={tw(
              'fixed top-1/2 left-1/2 z-30 flex h-[90vh] max-w-2xl -translate-1/2 scrollbar-thin flex-col overflow-auto rounded-lg border border-gray-300 bg-white shadow-2xl'
            )}
          >
            <Panel.Root>
              <Panel.Header className="flex items-center justify-between bg-gray-100 px-6 py-4">
                <div className="overflow-hidden">
                  <Dialog.Title className="truncate text-xl">
                    {title}
                  </Dialog.Title>
                  <Dialog.Description className="text-gray-500">
                    {subtitle}
                  </Dialog.Description>
                </div>
                <div className="flex items-center gap-2">
                  <Info size="md">{info}</Info>
                  <Button
                    variant="link"
                    onClick={() => {
                      setIsOpen(false)
                    }}
                  >
                    Abbrechen
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      onChange(textareaRef.current?.value.trim() || '')
                      setIsOpen(false)
                    }}
                  >
                    Speichern
                  </Button>
                </div>
              </Panel.Header>
              <Panel.Content className="p-4 pb-20">
                <div className="mx-auto w-xl pt-10">
                  <TextareaAutosize
                    ref={textareaRef}
                    defaultValue={value}
                    placeholder={placeholder || title}
                    className="block w-full resize-none overflow-hidden text-lg/relaxed font-light text-gray-800 outline-0"
                  />
                </div>
              </Panel.Content>
            </Panel.Root>
          </Dialog.Content>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
