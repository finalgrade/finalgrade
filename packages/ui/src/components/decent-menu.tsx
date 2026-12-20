import { Tabs as RadixTabs } from 'radix-ui'
import type { FC } from 'react'
import { tw } from '../lib/tw.js'

const List: FC<RadixTabs.TabsListProps> = ({ className, ...props }) => {
  return <RadixTabs.List className={tw('flex gap-2', className)} {...props} />
}

const Trigger: FC<RadixTabs.TabsTriggerProps> = ({ className, ...props }) => {
  return (
    <RadixTabs.Trigger
      className={tw(
        'cursor-pointer rounded-md p-1 font-medium text-gray-500 ring-brand-200 outline-0 transition-colors hover:text-gray-900 focus-visible:ring data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900',
        className
      )}
      {...props}
    />
  )
}

export const DecentMenu = {
  Content: RadixTabs.Content,
  List,
  Root: RadixTabs.Root,
  Trigger,
}
