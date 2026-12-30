import { reorderForNewspaper } from '../../../helper/sort-curriculum-items.js'
import { useReportDataSek01 } from '../../data/use-report-data.jsx'
import { Grade } from '../grade.js'
import { SubjectGradesTable } from '../subject-grades-table.js'

export const MainGradeTable = () => {
  const reportData = useReportDataSek01()
  const { minor, major, flexible } = reportData.subjectGradeTableEntry

  const { isGradeTableVisible } = reportData.style

  if (!isGradeTableVisible) {
    return null
  }

  return (
    <div>
      <h1 className="my-10 text-center text-3xl font-medium">Noten</h1>

      <SubjectGradesTable
        cols={reportData.student.educationTrack === 'PRIMARY' ? '1' : '2'}
        subjects={reorderForNewspaper([...major, ...minor])}
      />

      {flexible.length > 0 && (
        <div className="mt-10 space-y-4">
          <h3 className="font-medium">Angebote aus den flexiblen Stunden</h3>

          <SubjectGradesTable cols="1" subjects={flexible} />
          <div className="flex items-center justify-between">
            <div className="">
              Gesamtnote für die Angebote aus den flexiblen Stunden
            </div>
            <Grade value={reportData.flexibleSubjectsOverallGrade} />
          </div>
        </div>
      )}
    </div>
  )
}
