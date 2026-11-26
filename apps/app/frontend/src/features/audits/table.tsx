import {
  type AuditAction,
  AuditActionSchema,
} from '@repo/api/library/entites/audit/actions.js'
import type { AuditOutput } from '@repo/api/library/services/audit/dto/output.js'
import type { UserOutput } from '@repo/api/library/services/user/outputs/user.js'
import { Button } from '@repo/ui/components/button.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { eq, useLiveInfiniteQuery } from '@tanstack/react-db'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { addDays, isSameDay, isSameWeek } from 'date-fns'
import { Accordion } from 'radix-ui'
import React, { useMemo } from 'react'
import { PiCaretDownBold } from 'react-icons/pi'
import { auditCollection } from '@/api/db/audit.js'
import { userCollection } from '@/api/db/user.js'
import { createDataTableFilterItems } from '@/components/data-table/data-table-filter/index.js'
import { formatDateTime } from '@/lib/date.js'
import { AUDIT_DETAILS } from './components/audit-detail.js'
import { AUDIT_MESSAGES } from './components/audit-message.js'
import { AuditTrailIcon } from './components/trail-icon.js'

const auditFilterItems = createDataTableFilterItems<AuditOutput>([
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.entrypoint,
      }
    },
    label: 'Einstiegspunkt',
    type: 'string',
  },
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.action.type,
      }
    },
    label: 'Aktion',
    type: 'string',
  },
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.severity,
      }
    },
    label: 'Schweregrad',
    type: 'string',
  },
])

export const AuditTable: React.FC = () => {
  const navigate = useNavigate({
    from: '/audits',
  })

  const searchParams = useSearch({
    from: '/_authenticated/audits',
  })

  const {
    data: audits = [],
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useLiveInfiniteQuery(
    (q) =>
      q
        .from({ audit: auditCollection })
        .leftJoin({ user: userCollection }, ({ audit, user }) =>
          eq(audit.actionUserId, user.id)
        )
        .orderBy(({ audit }) => audit.timestamp, 'desc'),
    {
      pageSize: 100,
    }
  )

  const auditsGroupedByDay = useMemo(() => {
    const map = new Map<
      string,
      {
        audit: Omit<AuditOutput, 'action'> & { action: AuditAction }
        user: UserOutput | null
      }[]
    >()

    const now = new Date()

    audits.forEach(({ audit, user }) => {
      const date = new Date(audit.timestamp)

      const isToday = isSameDay(date, now)
      const isYesterday = isSameDay(date, addDays(now, -1))
      const isTheDayBeforeYesterday = isSameDay(date, addDays(now, -2))
      const isThisWeek = isSameWeek(date, now)
      const isLastWeek = isSameWeek(date, addDays(now, -7))

      let dateString = 'Rest'

      if (isToday) {
        dateString = 'Heute'
      } else if (isYesterday) {
        dateString = 'Gestern'
      } else if (isTheDayBeforeYesterday) {
        dateString = 'Vorgestern'
      } else if (isThisWeek) {
        dateString = 'Diese Woche'
      } else if (isLastWeek) {
        dateString = 'Letzte Woche'
      }

      const parsedAuditAction = AuditActionSchema.parse(audit.action)

      map.getOrInsert(dateString, []).push({
        audit: { ...audit, action: parsedAuditAction },
        user: user || null,
      })
    })

    return Array.from(map.entries())
      .map(([date, adts]) => {
        return {
          audits: adts,
          title: date,
        }
      })
      .filter((group) => group.audits.length > 0)
  }, [audits])

  return (
    <div className="p-4">
      <Accordion.Root type="multiple">
        {auditsGroupedByDay.map((auditsByDay) => (
          <div key={auditsByDay.title} className="">
            <h2 className="mb-6 text-lg font-medium">{auditsByDay.title}</h2>
            <ul className="mb-10 ml-4 w-full space-y-4 border-l border-gray-200">
              {auditsByDay.audits.map(({ audit, user }) => {
                const AuditMessage = AUDIT_MESSAGES[audit.action.type] || null
                const AuditDetailComponent =
                  AUDIT_DETAILS[audit.action.type] || null

                const date = formatDateTime(new Date(audit.timestamp))

                return (
                  <Accordion.Item
                    key={audit.id}
                    value={audit.id.toString()}
                    className="flex w-full gap-6"
                  >
                    <AuditTrailIcon audit={audit} />

                    <div className="w-full overflow-hidden">
                      <header className="flex items-center gap-4">
                        <div className="text-gray-800">
                          {AuditMessage && (
                            <AuditMessage
                              audit={audit as any}
                              actionUser={user || null}
                            />
                          )}
                        </div>

                        <Render if={AuditDetailComponent}>
                          <Accordion.Trigger
                            type="button"
                            className={tw(
                              'flex size-6 flex-none cursor-pointer items-center justify-center gap-1 rounded-sm border border-gray-300 text-xs text-gray-900 transition-colors hover:bg-gray-100 hover:text-gray-700',
                              'data-[state=open]:rotate-180'
                            )}
                          >
                            <PiCaretDownBold />
                          </Accordion.Trigger>
                        </Render>
                      </header>

                      <Accordion.Content className="my-2 space-y-2">
                        <div>
                          {AuditDetailComponent && (
                            <AuditDetailComponent audit={audit as any} />
                          )}
                        </div>
                      </Accordion.Content>

                      <div className="mt-2 text-sm font-light text-gray-500">
                        {date} via <span className="">{audit.entrypoint}</span>
                      </div>
                    </div>
                  </Accordion.Item>
                )
              })}
            </ul>
          </div>
        ))}
      </Accordion.Root>

      <footer className="mt-8 flex items-center justify-center">
        {hasNextPage ? (
          <Button
            variant="gray"
            onClick={async () => {
              // bug: the documentation states that the fetchNextPage function
              // returns a promise that resolves when the next page is fetched,
              // but this is not the case at the moment
              // need to use
              return fetchNextPage()
            }}
            isPending={isFetchingNextPage}
          >
            Mehr Anzeigen
          </Button>
        ) : (
          <p className="text-gray-500">Keine weiteren Audits verfügbar.</p>
        )}
      </footer>
    </div>
  )
}
