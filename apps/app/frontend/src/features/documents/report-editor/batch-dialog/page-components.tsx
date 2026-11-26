import { Dialog } from '@repo/ui/components/dialog/dialog-base.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import { type ReactFormExtendedApi, useSelector } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import type { FC, ReactNode } from 'react'
import { PiX } from 'react-icons/pi'

const Root: FC<{
  children: ReactNode
  className?: string
}> = ({ className, ...props }) => {
  return <FormWrapper.Root className={tw('', className)} {...props} />
}

const Header: FC<{
  children?: React.ReactNode
  title: string
  description: string
}> = (props) => {
  return (
    <FormWrapper.Header
      className={tw('flex items-center justify-between gap-2 px-6')}
    >
      <div className="flex-1">
        <Dialog.Title className="mb-1 text-lg font-medium">
          {props.title}
        </Dialog.Title>
        <Dialog.Description className="text-sm text-gray-500">
          {props.description}
        </Dialog.Description>
      </div>
      <div className="flex items-center gap-2">
        {props.children}
        <Dialog.Close asChild>
          <IconButton label="schließen" className="text-xl">
            <PiX />
          </IconButton>
        </Dialog.Close>
      </div>
    </FormWrapper.Header>
  )
}

const Content: FC<{
  children?: React.ReactNode
}> = (props) => {
  return (
    <FormWrapper.Content className="">{props.children}</FormWrapper.Content>
  )
}

const Footer: FC<{
  children?: React.ReactNode
  form: ReactFormExtendedApi<
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any
  >
}> = ({ form, ...props }) => {
  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const navigate = useNavigate({
    from: '/documents',
  })

  return (
    <FormWrapper.Footer
      className={tw()}
      hasChanges={hasChanges}
      onSave={async (close) => {
        await form.handleSubmit()

        if (close) {
          navigate({
            search: (prev) => ({ ...prev, batchDialogIsOpen: false }),
          })
        }
      }}
      onDiscard={() => {
        form.reset()
      }}
    >
      {props.children}
    </FormWrapper.Footer>
  )
}

export const TabPage = {
  Content,
  Footer,
  Header,
  Root,
}
