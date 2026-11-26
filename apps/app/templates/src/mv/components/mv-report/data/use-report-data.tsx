import type { FC, ReactNode } from 'react'
import { createScope } from '../../../lib/create-scope.js'
import { createReportData } from './create-data.js'
import type { DocumentData, ReportData } from './types.js'

const [_ReportDataContextProvider, _useReportData] = createScope<ReportData>()

export const ReportProvider: FC<{
  value: DocumentData
  children?: ReactNode
}> = ({ value, children }) => {
  const reportData = createReportData(value)

  return (
    <_ReportDataContextProvider value={reportData}>
      {children}
    </_ReportDataContextProvider>
  )
}

// eslint-disable-next-line @eslint-react/no-unnecessary-use-prefix
export const useReportData = (): ReportData => {
  return _useReportData()
}
