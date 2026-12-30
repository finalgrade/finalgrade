import type { FC } from 'react'
import { CoatOfArmsMVsmall } from '../../../components/coat-of-arms/index.jsx'
import { useReportDataSek01 } from '../../data/use-report-data.jsx'
import { Render } from '../render.js'

const MainTitle: FC<{
  children: React.ReactNode
  subtitle?: React.ReactNode
}> = ({ children, subtitle }) => {
  return (
    <h1 className="text-5xl font-medium">
      <div>{children}</div>
      {subtitle && <div className="text-xl font-medium">{subtitle}</div>}
    </h1>
  )
}

export const Page1Title: FC = () => {
  const reportData = useReportDataSek01()

  const title = reportData.document.title

  const { isSchoolEntryPhase } = reportData

  const { isCoatOfArmsVisible } = reportData.style

  return (
    <div className="mt-10 text-center">
      <MainTitle subtitle={title.subtitle}>
        {title.mainTitle.main}
        {title.mainTitle.subtitle && <br />}
        {title.mainTitle.subtitle}
      </MainTitle>

      <Render if={isSchoolEntryPhase}>
        <div className="mt-4 text-2xl font-medium">Schuleingangsphase</div>
      </Render>

      <Render if={isCoatOfArmsVisible}>
        <div className="absolute top-30 right-20 w-[20mm]">
          <CoatOfArmsMVsmall />
        </div>
      </Render>

      <div className="mt-4 text-xl">{title.schoolYearText}</div>
    </div>
  )
}
