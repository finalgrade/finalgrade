import template from '../../report/template.config.js'
import { Footer } from '../components/footer.jsx'
import { ReportSek2 } from '../components/index.jsx'

export const AbiturPage1 = template.createDocument((props) => {
  return (
    <ReportSek2.Root data={props} className="p-20">
      {/* <ReportSek2.HeaderPage1 />
      <ReportSek2.Page1Footer /> */}
      <ReportSek2.Header showBorder />
      <ReportSek2.CoatOfArms />
      <ReportSek2.Page1Title />
      <ReportSek2.AbiturStudentInfo />
      <Footer>
        <ReportSek2.AbiturLegalInfo />
      </Footer>
    </ReportSek2.Root>
  )
})
