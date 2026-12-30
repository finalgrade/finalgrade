import type { FC, ReactNode } from 'react'
import { createScope } from '../../../lib/create-scope.js'
import { createReportDataSek2 } from './create-data.js'
import type { DocumentData, ReportDataSek2 } from './types.js'

const [_ReportDataSek2ContextProvider, _useReportData] =
  createScope<ReportDataSek2>()

export const ReportSek2Provider: FC<{
  value: DocumentData
  children?: ReactNode
}> = ({ value, children }) => {
  const reportData = createReportDataSek2(value)

  return (
    <_ReportDataSek2ContextProvider value={reportData}>
      {children}
    </_ReportDataSek2ContextProvider>
  )
}

// eslint-disable-next-line @eslint-react/no-unnecessary-use-prefix
export const useReportDataSek2 = (): ReportDataSek2 => {
  return _useReportData()
}
