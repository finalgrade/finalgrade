import template from '../../report/template.config.js'
import { Footer } from '../components/footer.jsx'
import { ReportSek2 } from '../components/index.jsx'

export const StudyBookPage2 = template.createDocument((props) => {
  return (
    <ReportSek2.Root data={props} pageNumber={2}>
      <ReportSek2.Header />
      <ReportSek2.StudentInfoShort />
      <ReportSek2.SemesterInfo />
      <ReportSek2.GradeTable />
      <ReportSek2.PerformanceComment />
      <ReportSek2.Signature />
      <Footer>
        <ReportSek2.PerformanceFootNotes />
      </Footer>
    </ReportSek2.Root>
  )
})
