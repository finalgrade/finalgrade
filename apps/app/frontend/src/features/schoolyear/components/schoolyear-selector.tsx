import { Button } from '@repo/ui/components/button.jsx'
import { Tooltip } from '@repo/ui/components/tooltip.js'
import { tw } from '@repo/ui/lib/tw.js'
import { useNavigate } from '@tanstack/react-router'
import { Select } from 'radix-ui'
import { useMemo, useState } from 'react'
import {
  PiCalendarDuotone,
  PiCaretUpDown,
  PiCheck,
  PiPlus,
} from 'react-icons/pi'
import { updateSessionPreferences } from '@/api/db/session-preferences.js'
import { usePermissions } from '@/api/permissions.js'
import { useActiveSchoolYear, useSchoolYears } from '@/api/queries.js'
import { useIsSidebarState } from '@/layouts/main/sidebar-root.js'
import { queryClient } from '@/provider/query.js'
import { CreateSchoolYearDialog } from '../create-schoolyear-dialog/index.js'
import { useCreateSchoolYearDialog } from '../create-schoolyear-dialog/use-dialog.js'

export const SchoolYearSelector = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const schoolYears = useSchoolYears()

  const navigate = useNavigate()

  const [isOpen, setIsOpen] = useState(false)

  const latestSchoolYearId = useMemo(() => {
    if (schoolYears.length === 0) {
      return null
    }

    return Math.max(...schoolYears.map((s) => s.id))
  }, [schoolYears])

  const { isSidebarCollapsed } = useIsSidebarState()

  const permissions = usePermissions()

  const schoolYearId = activeSchoolYear.schoolYearId
  const schoolYearDisplayName = `${schoolYearId}/${schoolYearId + 1}`

  const handleChangeSchoolYear = async (nextSchoolYear: number) => {
    updateSessionPreferences(() => ({
      activeSchoolYearId: nextSchoolYear,
    }))

    navigate({ to: '/' })

    queryClient.invalidateQueries()
  }

  return (
    <Select.Root
      value={activeSchoolYear.schoolYearId?.toString() ?? ''}
      onValueChange={(nextSchoolYear) => {
        handleChangeSchoolYear(Number(nextSchoolYear))
      }}
      open={isOpen}
      onOpenChange={(nextIsOpen) => {
        setIsOpen(nextIsOpen)
      }}
    >
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <div className={tw(!isSidebarCollapsed ? '' : 'w-full')}>
            <Select.Trigger
              onClick={() => {}}
              className={tw(
                'flex w-full cursor-pointer items-center gap-2 rounded-md border border-transparent p-2 hover:bg-gray-100 data-[state=open]:border-gray-300',
                isSidebarCollapsed && 'justify-center size-10'
              )}
            >
              <div className="text-lg">
                <PiCalendarDuotone />
              </div>
              {!isSidebarCollapsed && (
                <div className="flex flex-1 items-center justify-between gap-1">
                  <div>{schoolYearDisplayName}</div>
                  <PiCaretUpDown className="text-gray-500" />
                </div>
              )}
            </Select.Trigger>
          </div>
        </Tooltip.Trigger>
        <Tooltip.Content>
          {isSidebarCollapsed ? 'Schuljahr wechseln' : ''}
        </Tooltip.Content>
      </Tooltip.Root>

      <Select.Portal>
        <Select.Content
          position="popper"
          side={isSidebarCollapsed ? 'right' : 'bottom'}
          align={isSidebarCollapsed ? 'start' : 'center'}
          sideOffset={isSidebarCollapsed ? 16 : 0}
          alignOffset={isSidebarCollapsed ? -4 : 0}
          className="z-30 mt-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg"
        >
          {schoolYears.map((schoolYear) => (
            <Select.Item
              key={schoolYear.id}
              value={schoolYear.id.toString()}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-sm px-2 py-1 text-sm outline-none data-[state=checked]:bg-brand-50"
            >
              <div>
                <div className="font-medium">{schoolYear.displayName}</div>
                <div className="text-gray-500">
                  {schoolYear.semesters.length} Semesters
                </div>
              </div>
              <div>
                <Select.ItemIndicator className="text-brand-500">
                  <PiCheck />
                </Select.ItemIndicator>
              </div>
            </Select.Item>
          ))}

          {permissions.canCallService(
            'schoolYearService',
            'createSchoolYear'
          ) && (
            <div className="mt-2 border-t border-gray-200 pt-2">
              <Button
                variant="link"
                onClick={() => {
                  if (
                    latestSchoolYearId &&
                    latestSchoolYearId !== activeSchoolYear.schoolYearId
                  ) {
                    handleChangeSchoolYear(latestSchoolYearId)
                  }
                  // ensure sidebar is closed
                  updateSessionPreferences(() => ({
                    isSidebarOpen: false,
                  }))
                  setIsOpen(false)
                  useCreateSchoolYearDialog.open()
                }}
              >
                <PiPlus className="mr-1" /> Neues Schuljahr erstellen
              </Button>
            </div>
          )}
        </Select.Content>
      </Select.Portal>

      <CreateSchoolYearDialog />
    </Select.Root>
  )
}
