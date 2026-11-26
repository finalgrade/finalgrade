import type { AuditAction } from '@repo/api/library/entites/audit/actions.js'
import type { AuditOutput } from '@repo/api/library/services/audit/dto/output.js'
import { Badge } from '@repo/ui/components/badge.jsx'
import { eq, useLiveQuery } from '@tanstack/react-db'
import type { JSX } from 'react/jsx-runtime'
import { PiArrowRightBold } from 'react-icons/pi'
import { userCollection } from '@/api/db/user.js'
import { B } from './ui.js'

export type AuditInput<T extends AuditAction['type'] = AuditAction['type']> =
  Omit<AuditOutput, 'action'> & {
    action: Extract<AuditAction, { type: T }>
  }

type AuditDetailRecord = {
  [T in AuditAction['type']]: (props: {
    audit: AuditInput<T>
  }) => JSX.Element | null
}

export const AUDIT_DETAILS = {
  'user.change-role': ({ audit }) => {
    const { data: user } = useLiveQuery({ query: (q) =>
        q
          .from({ u: userCollection })
          .where(({ u }) => eq(u.id, audit.action.userId))
          .findOne() })

    if (audit.action.result.type === 'success') {
      return (
        <>
          Die Rollen von <B>{user?.name || 'unbekannter Benutzer'}</B> haben
          sich verändert.
          <div className="my-4 flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <span className="flex gap-2">
                {audit.action.result.before.map((role) => (
                  <Badge key={role} colorMode="gray" size="sm">
                    {role}
                  </Badge>
                ))}
              </span>
            </div>

            <div>
              <PiArrowRightBold className="text-gray-400" />
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex gap-2">
                {audit.action.result.after.map((role) => (
                  <Badge key={role} colorMode="gray" size="sm">
                    {role}
                  </Badge>
                ))}
              </span>
            </div>
          </div>
        </>
      )
    }

    if (
      audit.action.result.type === 'failure' &&
      audit.action.result.reason.type === 'user-not-found'
    ) {
      return (
        <>
          Die Rollen wurden nicht geändert, da der Nutzer nicht gefunden wurde.
        </>
      )
    }

    return <>Der Versuch ist fehlgeschlagen.</>
  },
} satisfies Partial<AuditDetailRecord> as Partial<AuditDetailRecord>
