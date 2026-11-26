import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import type { FC } from 'react'

export const StudentLabel: FC<{
  firstName: string
  lastName: string
}> = ({ firstName, lastName }) => {
  const studentFirstName = shortenHumanFirstName(firstName)
  const studentLastName = shortenHumanLastName(lastName)

  return (
    <div className="text-sm font-medium text-gray-700">
      {studentFirstName} {studentLastName}
    </div>
  )
}
