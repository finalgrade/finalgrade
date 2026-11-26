import { Dialog } from '@repo/ui/components/dialog/dialog-base.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import { type FormApi, useSelector } from '@tanstack/react-form'
import type { FC, ReactNode } from 'react'
import { PiCaretLeftBold, PiCaretRightBold, PiX } from 'react-icons/pi'
import { useHashRouterBlocker } from '../hash-router/use-hash-router-blocker.js'
import { useSettingsHashRouter } from '../hash-router.js'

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
  const canNavigateToParent = useSettingsHashRouter((s) =>
    s.canNavigateToParent()
  )

  return (
    <FormWrapper.Header
      className={tw(
        'flex items-center justify-between gap-2 border-b border-transparent p-6 pb-4'
      )}
    >
      {canNavigateToParent && (
        <IconButton
          label="zurück"
          onClick={() => {
            useSettingsHashRouter.getState().navigateToParent()
          }}
        >
          <PiCaretLeftBold />
        </IconButton>
      )}
      <div className="flex-1">
        <Dialog.Title className="text-lg font-medium">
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

export type AnyReactFormApi = FormApi<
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

const Footer: FC<{
  children?: React.ReactNode
  form: AnyReactFormApi
}> = ({ form, ...props }) => {
  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)
  const resetHashRouter = useSettingsHashRouter((s) => s.reset)

  useHashRouterBlocker(useSettingsHashRouter, {
    disabled: !hasChanges,
    onDiscard: () => form.reset(),
    onSave: () => form.handleSubmit(),
    shouldBlockFn: () => hasChanges,
  })

  return (
    <FormWrapper.Footer
      className={tw()}
      hasChanges={hasChanges}
      onSave={async (close) => {
        await form.handleSubmit()

        if (close) {
          resetHashRouter()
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

export const Page = {
  Content,
  Footer,
  Header,
  Root,
}

export const Line: FC<{ children?: React.ReactNode }> = (props) => {
  return <div className="flex gap-4">{props.children}</div>
}

const LinkListRoot: FC<{
  children?: ReactNode
  className?: string
}> = ({ className, ...props }) => {
  return (
    <ul
      className={tw(
        'divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200',
        className
      )}
      {...props}
    />
  )
}

const LinkListLink: FC<{
  children?: ReactNode
  onClick: () => void
  className?: string
}> = ({ children, onClick, className }) => {
  return (
    <li>
      <button
        type="button"
        className={tw(
          'flex w-full cursor-pointer items-center justify-between p-4 text-left',
          'transition-colors hover:bg-gray-50 active:bg-gray-100',
          className
        )}
        onClick={onClick}
      >
        {children}
      </button>
    </li>
  )
}

const LinkListTitle: FC<{
  children?: ReactNode
  className?: string
}> = ({ className, ...props }) => {
  return <h3 className={tw('font-semibold', className)} {...props} />
}

const LinkListInfo: FC<{
  className?: string
  children?: ReactNode
}> = ({ className, children }) => {
  return (
    <div
      className={tw('flex items-center gap-2 text-sm text-gray-500', className)}
    >
      {children}
      <PiCaretRightBold className={tw('shrink-0 text-gray-400', className)} />
    </div>
  )
}

export const LinkList = {
  Info: LinkListInfo,
  Link: LinkListLink,
  Root: LinkListRoot,
  Title: LinkListTitle,
}
