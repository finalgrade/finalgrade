import template from '../report/template.config.js'
import { ReportMV } from './components/mv-report/index.jsx'

export const Sek01Page2 = template.createDocument((props) => {
  return (
    <ReportMV.Root data={props}>
      <ReportMV.HeaderPage2 />

      <ReportMV.IntegratedComprehensiveSchoolBanner />

      <div className="flex-1">
        <ReportMV.MainGradeTable />
      </div>

      <div className="mt-auto mb-6 space-y-10">
        <ReportMV.Attendance />
        <ReportMV.Signature />
        <ReportMV.Confirmation />
      </div>

      <ReportMV.Page2Footer />
    </ReportMV.Root>
  )
})
