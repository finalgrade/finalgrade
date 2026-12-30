import type { FC } from 'react'
import { Field } from '../../../../components/field.jsx'
import { useReportDataSek01 } from '../../data/use-report-data.jsx'

export const HeaderPage1: FC = () => {
  const { school } = useReportDataSek01()

  const schoolName = school.displayName
  const city = school.address.city

  return (
    <div className="border-t border-gray-300 pt-2 text-center text-sm">
      {schoolName} / {city}
    </div>
  )
}

export const HeaderPage2: FC = () => {
  const { student } = useReportDataSek01()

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
        <Field.Content>{student.birthDate}</Field.Content>
      </Field.Root>
    </div>
  )
}
