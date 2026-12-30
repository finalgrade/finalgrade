import template from '../../report/template.config.js'
import { Footer } from '../components/footer.jsx'
import { ReportSek2 } from '../components/index.jsx'

export const StudyBookPage1 = template.createDocument((props) => {
  return (
    <ReportSek2.Root data={props} pageNumber={1}>
      {/* <ReportSek2.HeaderPage1 />
      <ReportSek2.Page1Footer /> */}
      <ReportSek2.Header />
      <ReportSek2.Page1Title />
      <ReportSek2.StudentInfo />
      <ReportSek2.StudentComment />
      <ReportSek2.StudyBookInfo />
      <Footer>
        <ReportSek2.GradeInfo />
      </Footer>
    </ReportSek2.Root>
  )
})
