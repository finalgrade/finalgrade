import { ReportMV } from '../components/mv-report/index.jsx'
import template from './template.config.js'

export const Page1 = template.createDocument((props) => {
  return (
    <ReportMV.Root data={props}>
      <ReportMV.HeaderPage1 />

      <ReportMV.Page1Title />

      <div className="mt-20">
        <ReportMV.StudentInfo />
      </div>

      <div className="mt-5 mb-6 flex-1">
        <ReportMV.BehaviorAssessment />
      </div>

      <ReportMV.Comment className="mt-auto mb-6 h-[60mm]" />

      <ReportMV.Page1Footer />
    </ReportMV.Root>
  )
})
