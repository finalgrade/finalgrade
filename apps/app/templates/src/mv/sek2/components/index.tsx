import { Page, tw } from 'finalgrade/studio'
import type { FC } from 'react'
import { Field } from '../../../components/field.jsx'
import { Sup } from '../../../components/sup.jsx'
import { CoatOfArmsMVsmall } from '../../components/coat-of-arms/index.jsx'
import { Render } from '../../sek-0-1/components/render.jsx'
import { BILINGUAL_DISPLAY_NAMES } from '../data/bilingual.js'
import type { DocumentData } from '../data/types.js'
import {
  ReportSek2Provider,
  useReportDataSek2,
} from '../data/use-report-data.jsx'
import { SubjectGradeTable } from './grade-table.jsx'

const Root: FC<{
  children: React.ReactNode
  data: DocumentData
  pageNumber?: number
  className?: string
}> = ({ children, data, pageNumber, className }) => {
  return (
    <ReportSek2Provider value={data}>
      <Page
        orientation="portrait"
        size="A4"
        className={tw(
          'relative flex h-full flex-col p-10 text-base',
          className
        )}
      >
        {children}
        {pageNumber && (
          <div className="absolute inset-x-0 bottom-0 p-3 text-center text-xs text-gray-500">
            {`Seite ${pageNumber}`}
          </div>
        )}
      </Page>
    </ReportSek2Provider>
  )
}

const Header: FC<{
  showBorder?: boolean
}> = ({ showBorder = false }) => {
  const reportData = useReportDataSek2()

  return (
    <header className="flex flex-col items-center pb-2">
      <div className="text-center text-xs italic">
        {reportData.school.displayName}, {reportData.school.address.city}
      </div>
      {showBorder && <div className="my-10 h-px w-1/2 bg-gray-300" />}
    </header>
  )
}

const Page1Title = () => {
  const reportData = useReportDataSek2()

  const title = reportData.document.title.main
  const subtitle = reportData.document.title.subtitle

  return (
    <h1 className="mt-6 text-center text-xl font-semibold tracking-widest uppercase">
      <div className="">{title}</div>
      {subtitle && <div className="mt-4">{subtitle}</div>}
    </h1>
  )
}

const LABEL_CLASSNAME = tw('w-40')

const Headline: FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  return <h2 className={tw('mb-4 font-semibold', className)}>{children}</h2>
}

const Organization: FC<{
  title: string
  entryDate: string
  schoolName: string
}> = ({ title, entryDate, schoolName }) => {
  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="w-4/5 font-semibold">{title}</div>
        <div className="w-1/5">
          <Field.Root>
            <Field.Label>Datum:</Field.Label>
            <Field.Content className="w-full">{entryDate}</Field.Content>
          </Field.Root>
        </div>
      </div>
      <Field.Root>
        <Field.Label>Schule:</Field.Label>
        <Field.Content className="w-full">{schoolName}</Field.Content>
      </Field.Root>
    </div>
  )
}

const StudentInfo = () => {
  const reportData = useReportDataSek2()

  return (
    <div>
      <article className="mt-10">
        <Headline>1. Grunddaten</Headline>

        <div className="mt-4 space-y-2">
          <Field.Root>
            <Field.Label className={LABEL_CLASSNAME}>
              Vorname, Name:
            </Field.Label>
            <Field.Content>
              {reportData.student.firstName}, {reportData.student.lastName}
            </Field.Content>
          </Field.Root>

          <Field.Root className="w-1/2">
            <Field.Label className={LABEL_CLASSNAME}>Geburtsdatum:</Field.Label>
            <Field.Content>{reportData.student.birthDate}</Field.Content>
          </Field.Root>

          <div className="flex items-start gap-4">
            <Field.Root className="w-3/5">
              <Field.Label className={LABEL_CLASSNAME}>
                Geburtsort / Staat:
              </Field.Label>
              <Field.Content>
                {reportData.student.birthPlace} /{' '}
                {reportData.student.birthCountry}
              </Field.Content>
            </Field.Root>

            <Field.Root className="w-2/5">
              <Field.Label>Staatsangehörigkeit:</Field.Label>
              <Field.Content>{reportData.student.nationality}</Field.Content>
            </Field.Root>
          </div>

          <Field.Root className="w-1/2">
            <Field.Label className={LABEL_CLASSNAME}>
              Volljährig am:
            </Field.Label>
            <Field.Content>{reportData.student.legalAgeDate}</Field.Content>
          </Field.Root>
        </div>
      </article>

      <article>
        <Headline className="mt-10">2. Organisationsdaten</Headline>

        <div className="space-y-8">
          <Organization
            title="Eintritt in die Einführungsphase"
            entryDate={reportData.introductoryPhase.entryDate}
            schoolName={reportData.introductoryPhase.schoolName}
          />

          <Organization
            title="Eintritt in die Qualifikationsphase"
            entryDate={reportData.qualificationPhase.entryDate}
            schoolName={reportData.qualificationPhase.schoolName}
          />
        </div>
      </article>
    </div>
  )
}

const StudentInfoShort = () => {
  const reportData = useReportDataSek2()

  return (
    <div className="mt-4">
      <Field.Root>
        <Field.Label className={LABEL_CLASSNAME}>Vorname, Name:</Field.Label>
        <Field.Content>
          {reportData.student.firstName}, {reportData.student.lastName}
        </Field.Content>
      </Field.Root>

      <Field.Root className="w-1/2">
        <Field.Label className={LABEL_CLASSNAME}>Geburtsdatum:</Field.Label>
        <Field.Content>{reportData.student.birthDate}</Field.Content>
      </Field.Root>

      <div className="flex items-start gap-4">
        <Field.Root className="w-5/8">
          <Field.Label className={LABEL_CLASSNAME}>
            Geburtsort / Staat:
          </Field.Label>
          <Field.Content>
            {reportData.student.birthPlace} / {reportData.student.birthCountry}
          </Field.Content>
        </Field.Root>

        <Field.Root className="w-3/8">
          <Field.Label>Staatsangehörigkeit:</Field.Label>
          <Field.Content>{reportData.student.nationality}</Field.Content>
        </Field.Root>
      </div>
    </div>
  )
}

const SemesterInfo = () => {
  const reportData = useReportDataSek2()

  return (
    <div className="flex justify-between gap-2">
      <Field.Root>
        <Field.Label className={LABEL_CLASSNAME}>
          Qualifikationsphase:
        </Field.Label>
        <Field.Content>
          {reportData.semester.displayNumber}. Schulhalbjahr
        </Field.Content>
      </Field.Root>

      <Field.Root>
        <Field.Label>Schuljahr</Field.Label>
        <Field.Content>{reportData.schoolYear.displayName}</Field.Content>
      </Field.Root>

      <Field.Root>
        <Field.Label>Klasse/Lerngruppe:</Field.Label>
        <Field.Content>{reportData.classGroup.displayName}</Field.Content>
      </Field.Root>
    </div>
  )
}

const StudentComment = () => {
  const reportData = useReportDataSek2()

  return (
    <article className="mt-10 mb-2 h-full">
      <Headline>Bemerkungen</Headline>
      {reportData.studentComment}
    </article>
  )
}

const PerformanceComment = () => {
  const reportData = useReportDataSek2()

  return (
    <article className="my-4 h-full text-sm">
      <Field.Root className="">
        <Field.Label>Bemerkungen:</Field.Label>
        <Field.Content>{reportData.performanceComment}</Field.Content>
      </Field.Root>
    </article>
  )
}

const StudyBookInfo = () => {
  return (
    <article className="text-xs">
      Das Studienbuch ist bei der Meldung zur Abiturprüfung vorzulegen. Nur ein
      ordnungsgemäß geführtes Studienbuch gemäß der Verwaltungsvorschrift „Die
      Zeugnisse der Qualifikationsphase der gymnasialen Oberstufe, der
      Abendgymnasien und der Beruflichen Gymnasien“ wird als Nachweis anerkannt.
    </article>
  )
}

const GradeInfo = () => {
  return (
    <article className="mt-10 text-xxs">
      <h2 className="mb-1">Für die Umsetzung der Noten in Punkte gilt:</h2>
      <table className="w-full border-collapse border border-gray-400 text-center [&_th]:font-normal">
        <tbody>
          <tr>
            <th rowSpan={2} className="border border-gray-400 p-0.5">
              Noten
            </th>
            <th colSpan={3} className="border border-gray-400 p-0.5">
              sehr gut
            </th>
            <th colSpan={3} className="border border-gray-400 p-0.5">
              gut
            </th>
            <th colSpan={3} className="border border-gray-400 p-0.5">
              befriedigend
            </th>
            <th colSpan={3} className="border border-gray-400 p-0.5">
              ausreichend
            </th>
            <th colSpan={3} className="border border-gray-400 p-0.5">
              mangelhaft
            </th>
            <th className="border border-gray-400 p-0.5">ungenügend</th>
          </tr>
          <tr>
            <td className="border border-gray-400 p-0.5">1+</td>
            <td className="border border-gray-400 p-0.5">1</td>
            <td className="border border-gray-400 p-0.5">1−</td>
            <td className="border border-gray-400 p-0.5">2+</td>
            <td className="border border-gray-400 p-0.5">2</td>
            <td className="border border-gray-400 p-0.5">2−</td>
            <td className="border border-gray-400 p-0.5">3+</td>
            <td className="border border-gray-400 p-0.5">3</td>
            <td className="border border-gray-400 p-0.5">3−</td>
            <td className="border border-gray-400 p-0.5">4+</td>
            <td className="border border-gray-400 p-0.5">4</td>
            <td className="border border-gray-400 p-0.5">4−</td>
            <td className="border border-gray-400 p-0.5">5+</td>
            <td className="border border-gray-400 p-0.5">5</td>
            <td className="border border-gray-400 p-0.5">5−</td>
            <td className="border border-gray-400 p-0.5">6</td>
          </tr>
          <tr>
            <th className="border border-gray-400 p-0.5">Punkte</th>
            <td className="border border-gray-400 p-0.5">15</td>
            <td className="border border-gray-400 p-0.5">14</td>
            <td className="border border-gray-400 p-0.5">13</td>
            <td className="border border-gray-400 p-0.5">12</td>
            <td className="border border-gray-400 p-0.5">11</td>
            <td className="border border-gray-400 p-0.5">10</td>
            <td className="border border-gray-400 p-0.5">09</td>
            <td className="border border-gray-400 p-0.5">08</td>
            <td className="border border-gray-400 p-0.5">07</td>
            <td className="border border-gray-400 p-0.5">06</td>
            <td className="border border-gray-400 p-0.5">05</td>
            <td className="border border-gray-400 p-0.5">04</td>
            <td className="border border-gray-400 p-0.5">03</td>
            <td className="border border-gray-400 p-0.5">02</td>
            <td className="border border-gray-400 p-0.5">01</td>
            <td className="border border-gray-400 p-0.5">00</td>
          </tr>
        </tbody>
      </table>
    </article>
  )
}

const GradeTable = () => {
  return (
    <article className="mt-2 space-y-2">
      <h1 className="text-center font-medium tracking-widest uppercase">
        Leistungen
      </h1>
      <SubjectGradeTable mode="current-semester" />
    </article>
  )
}

const AllSemesterGradeTable = () => {
  return (
    <article className="mt-4 space-y-2">
      <h2 className="text-lg font-semibold">
        Leistungen in der Qualifikationsphase
      </h2>
      <SubjectGradeTable mode="all-semesters" />
    </article>
  )
}

const Signature = () => {
  const reportData = useReportDataSek2()

  return (
    <article className="flex justify-between gap-8 border-t border-gray-300 pt-4 pb-2 text-sm">
      <div className="w-5/8">
        <Field.Root>
          <Field.Label>Ort und Datum:</Field.Label>
          <Field.Content>
            {reportData.school.address.city}, {reportData.document.dateOfIssue}
          </Field.Content>
        </Field.Root>

        <div className="mt-4 flex justify-between gap-8 text-xxs">
          {reportData.classGroup.teachers.map((t) => (
            <Field.Root key={t.id} className="w-full flex-col">
              <Field.Content showBorder className="w-full" />
              <Field.Label className="w-full text-center">
                <div>{t.displayName}</div>
                <div>Tutorin/ Tutor</div>
              </Field.Label>
            </Field.Root>
          ))}
          <Field.Root className="w-full flex-col">
            <Field.Content showBorder className="w-full" />
            <Field.Label className="w-full text-center">
              <div>{reportData.document.signature.displayName}</div>
              <div>{reportData.document.signature.title}</div>
            </Field.Label>
          </Field.Root>
        </div>
      </div>
      <div className="w-3/8 shrink-0">
        <div className="text-center">Kenntnis genommen:</div>

        <div className="mt-4 text-xxs">
          <Field.Root className="flex-col">
            <Field.Content showBorder className="w-full" />
            <Field.Label className="w-full text-center">
              <div>Erziehungsberechtigte / Erziehungsberechtigter bzw.</div>
              <div>volljährige Schülerin / volljähriger Schüler</div>
            </Field.Label>
          </Field.Root>
        </div>
      </div>
    </article>
  )
}

const PerformanceFootNotes = () => {
  return (
    <ul>
      <li>
        <Sup>1</Sup> Grundkurse (neu beginnende Fremdsprache, Niederdeutsch und
        Griechisch = 4 Wochenstunden (Wst) / Mathematik 11. Jahrgangsstufe = 4
        Wst, 12. Jahrgangsstufe = 3 Wst / Deutsch, fortgeführte Fremdsprache,
        Geschichte, Biologie, Chemie, Physik, Informatik = 3 Wst / sonstige
        Fächer = 2 Wst)
      </li>
      <li>
        <Sup>2</Sup> Leistungskurse = 5 Wst
      </li>
      <li>
        <Sup>3</Sup> durchgehend fremdsprachlich erteilter Sachfachunterricht (
        {Object.values(BILINGUAL_DISPLAY_NAMES)
          .map((bilingual) => `${bilingual.shortName}: ${bilingual.longName}`)
          .join(', ')}
        )
      </li>
    </ul>
  )
}

const CoatOfArms = () => {
  const reportData = useReportDataSek2()

  return (
    <Render if={reportData.style.isCoatOfArmsVisible}>
      <div className="flex flex-col items-center">
        <div className="font-bold">Mecklenburg-Vorpommern</div>
        <div className="mt-8 mb-4 w-[20mm]">
          <CoatOfArmsMVsmall />
        </div>
      </div>
    </Render>
  )
}

const AbiturStudentInfo = () => {
  const reportData = useReportDataSek2()

  return (
    <article className="mt-10 space-y-3">
      <div>
        <Field.Root className="flex-col">
          <Field.Content showBorder className="w-full">
            {reportData.student.firstName}, {reportData.student.lastName}
          </Field.Content>
          <Field.Label className="-mt-1 text-xs">(Vorname, Name)</Field.Label>
        </Field.Root>
      </div>

      <div>
        <Field.Root>
          <Field.Label>geb. am:</Field.Label>
          <Field.Content>{reportData.student.birthDate},</Field.Content>
        </Field.Root>
      </div>

      <div className="flex gap-4">
        <Field.Root>
          <Field.Label>Geburtsort/Staat:</Field.Label>
          <Field.Content>
            {reportData.student.birthPlace} / {reportData.student.birthCountry}
          </Field.Content>
        </Field.Root>

        <Field.Root>
          <Field.Label>Staatsangehörigkeit:</Field.Label>
          <Field.Content>{reportData.student.nationality}</Field.Content>
        </Field.Root>
      </div>

      <div>
        hat sich nach dem Besuch der gymnasialen Oberstufe der Abiturprüfung
        unterzogen.
      </div>
    </article>
  )
}

const AbiturLegalInfo = () => {
  return (
    <article className="text-xs hyphens-none">
      <h3 className="mb-4">Dem Zeugnis liegen zugrunde:</h3>
      <ol className="ml-4 list-decimal space-y-2">
        <li>
          Die „Vereinbarung zur Gestaltung der gymnasialen Oberstufe und der
          Abiturprüfung" (Beschluss der Kultusministerkonferenz (KMK) vom
          07.07.1972 in der jeweils geltenden Fassung), i. F.
          Oberstufenvereinbarung,
        </li>
        <li>
          die „Oberstufen- und Abiturprüfungsverordnung
          (Abiturprüfungsverordnung – APVO M-V)“ vom 19.02.2019 in der jeweils
          geltenden Fassung.
        </li>
      </ol>
    </article>
  )
}

const AbiturPerformanceFootNotes = () => {
  return (
    <article className="mt-4">
      <ul>
        <li>
          <Sup>1</Sup> Die Punktzahlen in Klammern sind nicht in die
          Gesamtqualifikation einbezogen worden.
        </li>
        <li>
          <Sup>2</Sup> Leistungskursfächer mit erhöhtem Anforderungsniveau gemäß
          vorgenanntem Beschluss der KMK
        </li>
        <li>
          <Sup>3</Sup> durchgehend fremdsprachlich erteilter Sachfachunterricht
          (
          {Object.values(BILINGUAL_DISPLAY_NAMES)
            .map((bilingual) => `${bilingual.shortName}: ${bilingual.longName}`)
            .join(', ')}
          )
        </li>
      </ul>
    </article>
  )
}

const AbiturExamFootNotes = () => {
  const reportData = useReportDataSek2()

  return (
    <article className="mt-4">
      <ul>
        <li>
          <Sup>3</Sup> zwei Leistungskursfächer mit erhöhtem Anforderungsniveau
          gemäß vorgenanntem Beschluss der KMK
        </li>
        <li>
          <Sup>4</Sup> Gemäß § 25 Absatz 8 APVO M-V kann anstelle des vierten
          oder fünften Prüfungsfaches eine besondere Lernleistung eingebracht
          werden.
        </li>
        <Render if={reportData.style.isBilingualExamFootNoteVisible}>
          <li>
            <Sup>5</Sup> gemäß § 25 Absatz 7 APVO M-V: durchgehend
            fremdsprachlich erteilter Sachfachunterricht (
            {Object.values(BILINGUAL_DISPLAY_NAMES)
              .map(
                (bilingual) => `${bilingual.shortName}: ${bilingual.longName}`
              )
              .join(', ')}
            )
          </li>
        </Render>
      </ul>
    </article>
  )
}

export const ReportSek2 = {
  AbiturExamFootNotes,
  AbiturLegalInfo,
  AbiturPerformanceFootNotes,
  AbiturStudentInfo,
  AllSemesterGradeTable,
  CoatOfArms,
  GradeInfo,
  GradeTable,
  Header,
  Page1Title,
  PerformanceComment,
  PerformanceFootNotes,
  Root,
  SemesterInfo,
  Signature,
  StudentComment,
  StudentInfo,
  StudentInfoShort,
  StudyBookInfo,
}
