import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import { tw } from '@repo/ui/lib/tw.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { Popover } from 'radix-ui'
import { PiCaretUpDown, PiGear, PiSignOut, PiUser } from 'react-icons/pi'
import { teacherCollection } from '@/api/db/teacher.js'
import { auth, useSession } from '@/api/session.js'
import { UserRoleBadge } from '@/components/role-badge.jsx'
import { useSettingsHashRouter } from '@/features/settings/hash-router.js'
import { APP_VERSION } from '@/lib/const.js'
import { useIsSidebarState } from './sidebar-root.js'

const MenuButton: React.FC<{
  onClick: () => void
  children: React.ReactNode
}> = ({ onClick, children }) => {
  return (
    <Popover.Close
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left outline-0 transition-colors hover:bg-gray-100 hover:text-gray-800 focus-visible:ring-1"
    >
      {children}
    </Popover.Close>
  )
}

export const UserMenu = () => {
  const { isSidebarCollapsed } = useIsSidebarState()

  const { data: session } = useSession()

  const teacherId = session?.user.teacherId

  const { data: teacher } = useLiveQuery({
    query: (q) => {
      if (!teacherId) {
        return undefined
      }

      return q
        .from({ t: teacherCollection })
        .where(({ t }) => eq(t.id, teacherId))
        .findOne()
    },
  })

  const userDisplayName = session?.user.name || ''

  const teacherFirstName = shortenHumanFirstName(teacher?.firstName ?? '')
  const teacherLastName = shortenHumanLastName(teacher?.lastName ?? '')

  const shortTeacherDisplayName = teacher
    ? `${teacherFirstName} ${teacherLastName}`
    : userDisplayName

  return (
    <Popover.Root>
      <Popover.Trigger
        className={tw(
          'group flex w-full cursor-pointer items-center justify-center gap-4 rounded-md px-2 py-1 text-left',
          isSidebarCollapsed ? '' : 'hover:bg-gray-100'
        )}
      >
        <div
          className={tw(
            'flex size-8 flex-none items-center justify-center rounded-full bg-gray-300 text-gray-800 transition-colors',
            isSidebarCollapsed
              ? 'group-hover:bg-gray-400 group-data-[state=open]:bg-gray-300'
              : ''
          )}
        >
          <PiUser />
        </div>
        <div className={isSidebarCollapsed ? 'hidden' : 'min-w-0 flex-1'}>
          <div className="truncate">{shortTeacherDisplayName}</div>
          <div className="truncate text-sm text-gray-500">
            {userDisplayName}
          </div>
        </div>
        <div className={isSidebarCollapsed ? 'hidden' : 'text-gray-500'}>
          <PiCaretUpDown />
        </div>
      </Popover.Trigger>
      <Popover.Content
        className="min-w-60 rounded-md border border-gray-200 bg-white shadow-lg"
        side={isSidebarCollapsed ? 'right' : 'bottom'}
        align={isSidebarCollapsed ? 'end' : 'start'}
        sideOffset={isSidebarCollapsed ? 16 : 8}
        alignOffset={0}
      >
        <header className="flex items-center gap-4 rounded-md border-b border-gray-200 p-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-gray-300 text-gray-800">
            <PiUser />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1 leading-tight">
              <span className="font-medium capitalize">
                {shortTeacherDisplayName}
              </span>
              <ul className="flex items-center gap-1">
                {session?.user.roles.map((role) => (
                  <UserRoleBadge key={role} role={role} />
                ))}
              </ul>
            </div>
            <div className="leading-tight">
              <span className="text-sm text-gray-500">{userDisplayName}</span>
            </div>
          </div>
        </header>
        <main className="space-y-1 p-2">
          {/* <MenuButton onClick={() => {}}>Dark Mode</MenuButton> */}
          <MenuButton
            onClick={() => {
              useSettingsHashRouter.getState().navigateTo({
                page: 'profile',
              })
            }}
          >
            <PiGear />
            Einstellungen
          </MenuButton>
          <MenuButton onClick={() => auth.signOut()}>
            <PiSignOut />
            Abmelden
          </MenuButton>
        </main>
        <footer className="px-4 pb-2 text-xs text-gray-500">
          v{APP_VERSION}
        </footer>
      </Popover.Content>
    </Popover.Root>
  )
}
