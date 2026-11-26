import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import { tw } from '@repo/ui/lib/tw.js'
import { useNavigate } from '@tanstack/react-router'
import { type FC, useMemo } from 'react'
import {
  useClassGroupIdsOfSessionTeacher,
  useClassGroups,
} from '@/api/queries.js'
import { useSession } from '@/api/session.js'
import { ICONS } from '@/lib/icons.jsx'
import { hasReportFinalized } from './report-editor/fields/report-lock-button.jsx'
import { useDocumentPageParams, useStudents } from './report-editor/hooks.js'

const FinalizedBadge: FC<{
  classGroupId: ClassGroup['id']
}> = ({ classGroupId }) => {
  const { semesterId, classGroupId: activeClassGroupId } =
    useDocumentPageParams()
  const { data: students = [] } = useStudents({
    classGroupId,
    semesterId,
  })

  const finalizedCount = students.filter(
    (s) =>
      hasReportFinalized(s.studentSemester.config.lockedAt) ||
      s.studentSemester.config.lockedByAdmin
  ).length

  const noneFinalized = finalizedCount === 0
  const someFinalized = finalizedCount > 0 && finalizedCount < students.length
  const allFinalized = finalizedCount === students.length

  const isActive = classGroupId === activeClassGroupId

  return (
    <div
      className={tw(
        'flex w-4 items-center justify-center rounded-full text-xs',
        someFinalized && 'text-gray-500',
        isActive && 'text-brand-800'
      )}
    >
      {allFinalized ? <ICONS.lockClosed /> : <ICONS.lockOpen />}
    </div>
  )
}

export const ClassGroupList = () => {
  const { schoolYearId, classGroupId } = useDocumentPageParams()
  const { data: classGroups = [] } = useClassGroups(schoolYearId)

  const { data: session } = useSession()

  const classGroupIdsOfSessionTeacher = useClassGroupIdsOfSessionTeacher()

  const navigate = useNavigate({
    from: '/documents',
  })

  const filteredClassGroups = useMemo(() => {
    return classGroups.filter((classGroup) => {
      if (session?.user.roles.includes('ADMIN')) {
        return true
      }

      return classGroupIdsOfSessionTeacher.includes(classGroup.id)
    })
  }, [classGroups, classGroupIdsOfSessionTeacher, session])

  return (
    <ScrollArea.Root className="flex-none border-r border-gray-200">
      <ScrollArea.Viewport className="">
        <ul className="space-y-1 p-2">
          {filteredClassGroups.map((classGroup) => (
            <li key={classGroup.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigate({
                    search: (prev) => ({
                      ...prev,
                      classGroupId: classGroup.id,
                      studentId: '' as Student['id'], // Reset student selection when class group changes
                    }),
                  })
                }}
                className={tw(
                  'flex cursor-pointer gap-2 rounded-sm p-2 text-nowrap transition-colors',
                  classGroup.id === classGroupId
                    ? 'bg-brand-100'
                    : 'hover:bg-gray-100'
                )}
              >
                {createClassGroupDisplayName({
                  gradeLevel: classGroup.gradeLevel,
                  index: classGroup.index,
                })}
                <FinalizedBadge classGroupId={classGroup.id} />
              </button>
            </li>
          ))}
        </ul>
      </ScrollArea.Viewport>
    </ScrollArea.Root>
  )
}
