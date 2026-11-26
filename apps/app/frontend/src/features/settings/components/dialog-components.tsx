import { Dialog } from '@repo/ui/components/dialog/index.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Tabs } from 'radix-ui'
import type { FC, ReactNode } from 'react'
import type { HashState } from '../hash-router/store.js'

export const Wrapper: FC<{
  isOpen: boolean
  onClose: () => void
  children?: React.ReactNode
  onNavigate?: (value: string) => void
  currentTab?: string
}> = (props) => {
  return (
    <Dialog.Root
      isOpen={props.isOpen}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          props.onClose()
        }
      }}
    >
      <Dialog.Overlay>
        <Dialog.Content className="flex h-[85vh] w-5xl max-w-[85vw] overflow-hidden rounded-lg">
          <Tabs.Root
            className="flex h-full flex-1"
            orientation="vertical"
            onValueChange={(value) => {
              props.onNavigate?.(value)
            }}
            value={props.currentTab || 'general'}
          >
            {props.children}
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}

export const Sidebar: FC<{ children?: React.ReactNode }> = ({
  children,
  ...props
}) => {
  return (
    <aside className="h-full border-r border-gray-200 bg-gray-50 p-6 md:w-60">
      <h2 className="sr-only text-xl font-semibold md:not-sr-only">
        Einstellungen
      </h2>
      <Tabs.List
        className="mt-4 space-y-1"
        aria-label="Settings Sidebar"
        asChild
        {...props}
      >
        <ul>{children}</ul>
      </Tabs.List>
    </aside>
  )
}

export const SidebarItem: FC<{
  pageId: string
  icon: ReactNode
  children: ReactNode
}> = (props) => {
  return (
    <li className="-mx-3">
      <Tabs.Trigger
        className={tw(
          'flex w-full cursor-pointer items-center gap-6 rounded-sm px-3 py-2 text-left font-medium text-gray-700 ring-brand-200 outline-0 transition-colors focus-within:ring hover:bg-gray-200 data-[state=active]:bg-brand-100 data-[state=active]:text-brand-700'
        )}
        value={props.pageId}
      >
        <div className="shrink-0 text-xl">{props.icon}</div>
        <div className="hidden flex-1 text-wrap md:block">{props.children}</div>
      </Tabs.Trigger>
    </li>
  )
}

export type PageType = 'index' | 'detail'

export const Content: FC<{
  pageId: string
  hashState: HashState<string>
  children?: React.ReactNode
}> = ({ hashState, pageId, ...props }) => {
  return (
    <Tabs.Content className="relative flex-1" value={pageId}>
      <Tabs.Root
        className="h-full"
        value={(hashState.detail ? 'detail' : 'index') as PageType}
      >
        {props.children}
      </Tabs.Root>
    </Tabs.Content>
  )
}

export const DialogPage: FC<{
  type: PageType
  children: ReactNode
}> = (props) => {
  return (
    <Tabs.Content className="h-full" value={props.type}>
      {props.children}
    </Tabs.Content>
  )
}
