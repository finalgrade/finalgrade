import type { Student } from '@repo/api/library/entites/student/student.js'
import { Tooltip } from '@repo/ui/components/tooltip.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Switch } from 'radix-ui'
import { type FC, useMemo, useState } from 'react'
import { PiCaretDoubleRight, PiCheckBold } from 'react-icons/pi'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { useIsAdmin } from '@/api/queries.jsx'
import { ICONS } from '@/lib/icons.jsx'
import { useStudent } from '../hooks.js'

export const MAX_AGE_TO_UNDO_COMPLETION = 1000 * 60 * 2 // 2 minutes

export const hasReportFinalized = (
  date: string | Date | null,
  now: number = Date.now()
) => {
  if (!date) {
    return false
  }
  const completedTime = new Date(date).getTime()
  return now - completedTime > MAX_AGE_TO_UNDO_COMPLETION
}

export const LockButtonBase: FC<{
  value: boolean
  disabled: boolean
  onChange: (isLocked: boolean) => void
}> = ({ value, disabled, onChange }) => {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Switch.Root
          className={tw(
            'group relative flex h-8 w-18 flex-none items-center rounded-full border border-gray-300 text-gray-300 ring-brand-500 outline-0 transition-colors focus-visible:ring-2',
            !disabled && 'cursor-pointer',
            value && 'bg-brand-600 border-brand-600',
            !value && ''
          )}
          checked={value}
          disabled={disabled}
          onCheckedChange={(checked) => {
            onChange(checked)
          }}
        >
          <ICONS.lockClosed
            className={tw(
              'absolute left-3 text-brand-950 transition-opacity',
              value && 'opacity-100',
              !value && 'opacity-0'
            )}
          />
          <PiCaretDoubleRight
            className={tw(
              'absolute left-10 text-gray-700 transition-all',
              !disabled && 'group-hover:text-brand-600',
              !value && 'opacity-100',
              value && 'opacity-0'
            )}
          />
          <Switch.Thumb
            className={tw(
              'z-10 flex size-6 translate-x-1 items-center justify-center rounded-full text-xs text-white transition-all',
              value && 'translate-x-10 bg-brand-900',
              !value && 'bg-gray-200 text-gray-900'
            )}
          >
            {value ? <PiCheckBold /> : <ICONS.lockOpen />}
          </Switch.Thumb>
        </Switch.Root>
      </Tooltip.Trigger>
      <Tooltip.Content>
        {disabled ? 'abgeschlossen' : value ? 'öffnen' : 'abschließen'}
      </Tooltip.Content>
    </Tooltip.Root>
  )
}

export const ReportLockButtonInput: FC<{
  value: boolean
  onChange: (completed: boolean) => void
  studentId: Student['id']
  disabled?: boolean
}> = ({ studentId, value, onChange, disabled: buttonDisabled = false }) => {
  const { data: student } = useStudent(studentId)

  const isAdmin = useIsAdmin()

  const lockedAt = student?.studentSemester.config.lockedAt || null
  const lockedByAdmin = student?.studentSemester.config.lockedByAdmin ?? false

  const [now] = useState(() => Date.now())

  const isFinalized = useMemo(
    () => hasReportFinalized(lockedAt, now),
    [lockedAt, now]
  )

  const disabled = isAdmin ? false : isFinalized || lockedByAdmin

  return (
    <LockButtonBase
      value={value}
      disabled={buttonDisabled || disabled}
      onChange={onChange}
    />
  )
}

export const ReportLockButton: FC<{
  studentId: Student['id']
  disabled?: boolean
}> = ({ studentId, disabled: buttonDisabled = false }) => {
  const { data: student } = useStudent(studentId)
  const isAdmin = useIsAdmin()
  const lockedAt = student?.studentSemester.config.lockedAt || null

  const isLocked = lockedAt !== null

  return (
    <ReportLockButtonInput
      value={isLocked}
      disabled={buttonDisabled}
      studentId={studentId}
      onChange={async (nextCompleted) => {
        if (!student?.studentSemester.id) {
          console.error('Student semester ID is missing')
          return
        }

        await studentSemesterCollection
          .update(student?.studentSemester.id, (draft) => {
            draft.config.lockedAt = nextCompleted
              ? new Date().toISOString()
              : null
            draft.config.lockedByAdmin = nextCompleted
              ? (isAdmin ?? false)
              : false
          })
          .when('settled')
      }}
    />
  )
}
