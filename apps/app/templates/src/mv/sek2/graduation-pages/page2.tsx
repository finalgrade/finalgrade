import template from '../../report/template.config.js'
import { Footer } from '../components/footer.jsx'
import { ReportSek2 } from '../components/index.jsx'

export const AbiturPage2 = template.createDocument((props) => {
  return (
    <ReportSek2.Root data={props}>
      <ReportSek2.Header />
      <ReportSek2.StudentInfoShort />
      <ReportSek2.AllSemesterGradeTable />
      <Footer>
        <ReportSek2.GradeInfo />
        <ReportSek2.AbiturPerformanceFootNotes />
      </Footer>
    </ReportSek2.Root>
  )
})
