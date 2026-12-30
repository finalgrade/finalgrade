import type { FC, ReactNode } from 'react'
import { createScope } from '../../../lib/create-scope.js'
import { createReportDataSek01 } from './create-data.js'
import type { DocumentData, ReportDataSek01 } from './types.js'

const [_ReportDataSek01ContextProvider, _useReportData] =
  createScope<ReportDataSek01>()

export const ReportSek01Provider: FC<{
  value: DocumentData
  children?: ReactNode
}> = ({ value, children }) => {
  const reportData = createReportDataSek01(value)

  return (
    <_ReportDataSek01ContextProvider value={reportData}>
      {children}
    </_ReportDataSek01ContextProvider>
  )
}

// eslint-disable-next-line @eslint-react/no-unnecessary-use-prefix
export const useReportDataSek01 = (): ReportDataSek01 => {
  return _useReportData()
}
