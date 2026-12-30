import template from '../../report/template.config.js'
import { Footer } from '../components/footer.jsx'
import { ReportSek2 } from '../components/index.jsx'

export const AbiturPage3 = template.createDocument((props) => {
  return (
    <ReportSek2.Root data={props}>
      <ReportSek2.Header />
      <ReportSek2.StudentInfoShort />

      <Footer>
        <ReportSek2.AbiturExamFootNotes />
      </Footer>
    </ReportSek2.Root>
  )
})
