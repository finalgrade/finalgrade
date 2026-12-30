import { tw } from 'finalgrade/studio'
import type { FC, ReactNode } from 'react'
import { Sup } from '../../../components/sup.jsx'
import type { SubjectGradeTableEntry } from '../data/types.js'
import { useReportDataSek2 } from '../data/use-report-data.jsx'

const LEFT_COLUMN_WIDTH = 156
const SUBJECT_AREA_COLUMN_WIDTH = 108
const RIGHT_COLUMN_WIDTH = 88
const SEMESTER_LABELS = [
  '1. Schulhalbjahr',
  '2. Schulhalbjahr',
  '3. Schulhalbjahr',
  '4. Schulhalbjahr',
]

const Table: FC<{
  allSemesters?: boolean
  children: ReactNode
}> = ({ allSemesters = false, children }) => {
  return (
    <table className="w-full table-fixed border-collapse">
      <colgroup>
        <col style={{ width: `${SUBJECT_AREA_COLUMN_WIDTH}px` }} />
        <col style={{ width: `${LEFT_COLUMN_WIDTH}px` }} />
        {allSemesters ? (
          SEMESTER_LABELS.map((label) => <col key={label} />)
        ) : (
          <>
            <col />
            <col style={{ width: `${RIGHT_COLUMN_WIDTH}px` }} />
          </>
        )}
      </colgroup>
      {children}
    </table>
  )
}

const Entry: FC<{
  entry: SubjectGradeTableEntry
  advanced?: boolean
  allSemesters?: boolean
  subjectArea?: string
  rowSpan?: number
}> = ({ entry, advanced, allSemesters, subjectArea, rowSpan }) => {
  const semesterGrades = Array.from(
    { length: SEMESTER_LABELS.length },
    (_, index) => entry.semesterGradeValues[index]
  )

  const bilingualInfo = entry.bilingual ? (
    <div className="text-xs text-gray-600">
      (bilingual {entry.bilingual}
      <Sup>3</Sup>)
    </div>
  ) : null

  return (
    <tr>
      {rowSpan !== undefined && (
        <td
          rowSpan={rowSpan}
          className={tw(
            'border align-middle',
            subjectArea
              ? 'border-gray-500'
              : 'border-transparent border-r-gray-500'
          )}
        >
          <div className="max-h-30 rotate-180 p-1 text-center [writing-mode:vertical-rl]">
            {subjectArea}
          </div>
        </td>
      )}
      <td
        colSpan={advanced ? 2 : undefined}
        className="h-5 border border-gray-500 px-2 align-middle"
      >
        {advanced ? (
          <>
            <div>
              Leistungskurs eA<Sup>2</Sup>: {entry.displayName}
            </div>
            {bilingualInfo}
          </>
        ) : (
          <>
            <div>{entry.displayName}</div>
            {bilingualInfo}
          </>
        )}
      </td>
      {allSemesters ? (
        semesterGrades.map((grade, index) => {
          const gradeValue = grade?.reportGradeValue
          const displayGrade =
            gradeValue && grade?.excluded ? `(${gradeValue})` : gradeValue

          return (
            <td
              key={SEMESTER_LABELS[index]}
              className={tw(
                'h-5 border border-gray-500 px-1 text-center align-middle',
                grade?.excluded && gradeValue && 'text-gray-500'
              )}
            >
              {displayGrade}
            </td>
          )
        })
      ) : (
        <>
          <td className="h-full border border-gray-500 px-2 align-middle text-xs">
            {entry.currentSemester.description}
          </td>
          <td className="h-5 border border-gray-500 px-2 text-center align-middle">
            {entry.currentSemester.reportGradeValue}
          </td>
        </>
      )}
    </tr>
  )
}

const ensureElementCount = (
  el: SubjectGradeTableEntry[],
  totalCount: number
): SubjectGradeTableEntry[] => {
  const currentCount = el.length
  if (currentCount < totalCount) {
    const emptyEntries = Array.from(
      { length: totalCount - currentCount },
      () =>
        ({
          bilingual: '',
          currentSemester: {
            description: '',
            reportGradeValue: '',
          },
          curriculumItemId: '',
          displayName: '',
          semesterGradeValues: [],
          subjectArea: '',
        }) satisfies SubjectGradeTableEntry
    )
    return [...el, ...emptyEntries]
  }

  return el
}

const SubjectAreaTable: FC<{
  subjectArea: string
  entries: SubjectGradeTableEntry[]
  minimumEntries: number
  allSemesters: boolean
}> = ({ subjectArea, entries, minimumEntries, allSemesters }) => {
  const rows = ensureElementCount(entries, minimumEntries)

  return (
    <Table allSemesters={allSemesters}>
      <tbody>
        {rows.map((entry, index) => (
          <Entry
            key={entry.curriculumItemId || `empty-${index}`}
            entry={entry}
            allSemesters={allSemesters}
            subjectArea={subjectArea}
            rowSpan={index === 0 ? rows.length : undefined}
          />
        ))}
      </tbody>
    </Table>
  )
}

export const SubjectGradeTable: FC<{
  mode: 'all-semesters' | 'current-semester'
}> = ({ mode }) => {
  const reportData = useReportDataSek2()

  return (
    <div className="space-y-2 text-sm">
      <Table allSemesters={mode === 'all-semesters'}>
        <thead>
          {mode === 'all-semesters' ? (
            <>
              <tr>
                <th
                  rowSpan={2}
                  colSpan={2}
                  className="h-5 border border-gray-500 px-2 text-left align-middle"
                >
                  Unterrichtsfächer
                </th>
                <th
                  colSpan={4}
                  className="h-5 border border-gray-500 px-2 text-center align-middle"
                >
                  Bewertung
                  <div className="font-normal">
                    Punktzahlen in einfacher Wertung
                  </div>
                </th>
              </tr>
              <tr>
                {SEMESTER_LABELS.map((label) => (
                  <th
                    key={label}
                    className="h-5 border border-gray-500 px-1 text-center align-middle text-xs text-nowrap"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </>
          ) : (
            <tr>
              <th
                colSpan={2}
                className="h-5 border border-gray-500 px-2 text-left align-middle"
              >
                Unterrichtsfächer<Sup>1</Sup>
              </th>
              <th className="h-5 border border-gray-500 px-2 text-left align-middle">
                Unterrichtsthema
              </th>
              <th className="h-5 border border-gray-500 px-2 text-left align-middle">
                Bewertung
              </th>
            </tr>
          )}
        </thead>
      </Table>

      <Table allSemesters={mode === 'all-semesters'}>
        <tbody>
          {reportData.subjectGradeTableEntries.advanced.map((entry) => (
            <Entry
              key={entry.curriculumItemId}
              entry={entry}
              advanced
              allSemesters={mode === 'all-semesters'}
            />
          ))}
        </tbody>
      </Table>

      <SubjectAreaTable
        subjectArea="sprachlich - literarisch - künstlerisches Aufgabenfeld"
        entries={reportData.subjectGradeTableEntries.languageArt}
        minimumEntries={5}
        allSemesters={mode === 'all-semesters'}
      />
      <SubjectAreaTable
        subjectArea="gesellschafts - wissenschaftliches Aufgabenfeld"
        entries={reportData.subjectGradeTableEntries.social}
        minimumEntries={6}
        allSemesters={mode === 'all-semesters'}
      />
      <SubjectAreaTable
        subjectArea="mathematisch – natur-wissenschaftlich - technisches Aufgabenfeld"
        entries={reportData.subjectGradeTableEntries.stem}
        minimumEntries={5}
        allSemesters={mode === 'all-semesters'}
      />
      <SubjectAreaTable
        subjectArea=""
        entries={reportData.subjectGradeTableEntries.none}
        minimumEntries={2}
        allSemesters={mode === 'all-semesters'}
      />
    </div>
  )
}
