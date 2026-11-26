import type { AuditOutput } from '@repo/api/library/services/audit/dto/output.js'
import type { FC } from 'react'
import { IoInformationSharp } from 'react-icons/io5'
import {
  PiFire,
  PiPencilSimple,
  PiShieldWarning,
  PiTerminal,
} from 'react-icons/pi'
import { AuditIcon } from './ui.js'

export const AuditTrailIcon: FC<{
  audit: AuditOutput
}> = ({ audit }) => {
  if (audit.severity === 'NOTICE') {
    return (
      <AuditIcon className="bg-sky-100">
        <PiPencilSimple className="text-sm text-sky-600" />
      </AuditIcon>
    )
  }

  if (audit.severity === 'WARNING') {
    return (
      <AuditIcon className="bg-amber-100">
        <PiShieldWarning className="text-amber-700" />
      </AuditIcon>
    )
  }

  if (audit.severity === 'CRITICAL') {
    return (
      <AuditIcon className="bg-orange-100">
        <PiFire className="text-orange-600" />
      </AuditIcon>
    )
  }

  let InfoIcon = IoInformationSharp

  if (audit.severity === 'INFO' && audit.entrypoint === 'cli') {
    InfoIcon = PiTerminal
  }

  return (
    <AuditIcon className="bg-gray-100">
      <InfoIcon className="text-gray-600" />
    </AuditIcon>
  )
}
