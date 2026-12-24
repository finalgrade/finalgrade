import { Page } from 'finalgrade/studio'
import { Field } from '../components/field.jsx'
import { formatDate } from '../components/mv-report/helper/date.js'
import template from './template.config.js'

const Line = () => <div className="my-20 border-t border-gray-500" />

export default template.createDocument((props) => {
  const { student, activeSemester } = props

  const schoolName = activeSemester.school.displayName
  const city = activeSemester.school.address.city

  const schoolYear = props.activeSemester.semester.schoolYearId

  return (
    <Page size="A4" orientation="portrait">
      <div className="p-10">
        <div className="border-t border-gray-300 pt-2 text-center text-sm">
          {schoolName} / {city}
        </div>

        <div className="mt-20">
          <h1 className="text-lg font-medium">
            Empfangsbekenntnis/Rechtsbehelfsbelehrung (zweifach):
          </h1>
        </div>

        <div className="my-10 space-y-4">
          <div>Anliegend übersende/übergebe ich Ihnen das Zeugnis über das</div>
          <div>
            Schuljahr{' '}
            <span className="font-medium">
              {schoolYear}/{schoolYear + 1}
            </span>{' '}
            von{' '}
            <span className="font-medium">
              {student.firstName} {student.lastName}
            </span>
          </div>
          <div>
            vom{' '}
            <span className="font-medium">
              {formatDate(activeSemester.dateOfIssue?.toString() || '')}.
            </span>
          </div>
        </div>

        <div className="my-10">
          Ein Exemplar des Empfangsbekenntnisses bitte ich unterschrieben
          zurückzugeben.
        </div>

        <Line />

        <div>
          Das vorgenannte Zeugnis habe ich erhalten.
          <div className="mt-20 flex justify-between gap-20">
            <Field.Root orientation="vertical" className="w-1/3">
              <Field.Content showBorder />
              <Field.Label>Ort, Datum</Field.Label>
            </Field.Root>

            <Field.Root orientation="vertical" className="w-2/3">
              <Field.Content showBorder />
              <Field.Label>
                <p>
                  Unterschrift der Erziehungsberechtigten/ des
                  Erziehungsberechtigten
                </p>
                <p>
                  bzw. der volljährigen Schülerin/ des volljährigen Schülers
                </p>
              </Field.Label>
            </Field.Root>
          </div>
        </div>

        <Line />

        <div className="mt-10 space-y-4">
          <div>Rechtsbehelfsbelehrung:</div>
          <div>
            <p>
              Gegen das Zeugnis kann innerhalb eines Monats nach Bekanntgabe
              Widerspruch bei der
            </p>
            <div className="my-4 ml-10 leading-relaxed">
              <div className="font-medium">
                {activeSemester.school.displayName}
              </div>
              <div>{activeSemester.school.address.street}</div>
              <div>
                {activeSemester.school.address.postalCode}{' '}
                {activeSemester.school.address.city}
              </div>
            </div>
            <p>erhoben werden.</p>
          </div>
        </div>
      </div>
    </Page>
  )
})
