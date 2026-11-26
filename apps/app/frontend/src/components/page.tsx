import { IconButton } from '@repo/ui/components/icon-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'
import { PiSidebarSimple } from 'react-icons/pi'
import { updateSessionPreferences } from '@/api/db/session-preferences.js'

const Root: FC<{
  children: ReactNode
  scrollable?: boolean
}> = ({ children, scrollable = false }) => {
  if (!scrollable) {
    return <>{children}</>
  }

  return <div className="h-full scrollbar-thin overflow-auto">{children}</div>

  // return (
  //   <ScrollArea.Root className={tw('')}>
  //     <ScrollArea.Viewport>{children}</ScrollArea.Viewport>
  //   </ScrollArea.Root>
  // )
}

const Header: FC<{
  children: ReactNode
  showBorder?: boolean
}> = ({ children, showBorder = false }) => {
  return (
    <div
      className={tw(
        'sticky top-0 z-10 flex min-h-20 items-center gap-2 bg-white px-4 md:pl-6',
        showBorder && 'border-b border-gray-200'
      )}
    >
      <IconButton
        label="Sidebar öffnen"
        className="md:hidden"
        onClick={() => {
          updateSessionPreferences((prev) => ({
            isSidebarOpen: !prev.isSidebarOpen,
          }))
        }}
      >
        <PiSidebarSimple />
      </IconButton>
      <header className="w-full">{children}</header>
    </div>
  )
}

const Content: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <main className={tw('min-h-0 flex-1 px-4', className)}>{children}</main>
  )
}

export const Page = {
  Content,
  Header,
  Root,
}
