import type { FC } from 'react'
import { useReportData } from '../../data/use-report-data.jsx'
import { Field } from '../field.js'

export const HeaderPage1: FC = () => {
  const { school } = useReportData()

  const schoolName = school.displayName
  const city = school.address.city

  return (
    <div className="border-t border-gray-300 pt-2 text-center text-sm">
      {schoolName} / {city}
    </div>
  )
}

export const HeaderPage2: FC = () => {
  const { student } = useReportData()

  return (
    <div className="flex items-start justify-between gap-10">
      <div className="flex-1">
        <Field.Root orientation="horizontal">
          <Field.Label>Vorname und Name:</Field.Label>
          <Field.Content>
            {student.firstName} {student.lastName}
          </Field.Content>
        </Field.Root>
      </div>

      <Field.Root>
        <Field.Label>geb. am:</Field.Label>
        <Field.Content>{student.dateOfBirth}</Field.Content>
      </Field.Root>
    </div>
  )
}
