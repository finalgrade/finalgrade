import { Dialog as BaseDialog } from '@repo/ui/components/dialog/index.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Tabs } from 'radix-ui'
import type { FC, ReactNode } from 'react'
import type { TabName } from '../const.js'

const Root: FC<{
  isOpen: boolean
  onClose: () => void
  children?: React.ReactNode
  onNavigate?: (tab: TabName) => void
}> = (props) => {
  return (
    <BaseDialog.Root
      isOpen={props.isOpen}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          props.onClose()
        }
      }}
    >
      <BaseDialog.Overlay>
        <BaseDialog.Content size="large">
          <Tabs.Root
            className="flex h-full flex-1"
            orientation="vertical"
            onValueChange={(value) => {
              props.onNavigate?.(value as TabName)
            }}
            defaultValue={'classgroup' satisfies TabName}
          >
            {props.children}
          </Tabs.Root>
        </BaseDialog.Content>
      </BaseDialog.Overlay>
    </BaseDialog.Root>
  )
}

const Sidebar: FC<{ children?: React.ReactNode }> = ({
  children,
  ...props
}) => {
  return (
    <aside className="h-full flex-none border-r border-gray-200 p-4">
      <Tabs.List
        className="space-y-1"
        aria-label="Settings Sidebar"
        asChild
        {...props}
      >
        <ul>{children}</ul>
      </Tabs.List>
    </aside>
  )
}

const SidebarItem: FC<{
  tabName: TabName
  icon: ReactNode
  children: ReactNode
}> = (props) => {
  return (
    <li className="">
      <Tabs.Trigger
        className={tw(
          'flex w-full cursor-pointer items-center gap-2 rounded-sm py-2 text-left font-medium text-gray-400 ring-brand-200 outline-0 transition-colors hover:text-gray-700 focus-visible:ring data-[state=active]:text-gray-900'
        )}
        value={props.tabName}
      >
        <div className="shrink-0 text-xl">{props.icon}</div>
        <div className="flex-1 text-wrap">{props.children}</div>
      </Tabs.Trigger>
    </li>
  )
}

const Content: FC<{
  tabName: TabName
  children?: React.ReactNode
}> = ({ tabName, ...props }) => {
  return (
    <Tabs.Content className="relative w-full" value={tabName}>
      <Tabs.Root className="h-full">{props.children}</Tabs.Root>
    </Tabs.Content>
  )
}

export const Dialog = {
  Content,
  Root,
  Sidebar,
  SidebarItem,
}
