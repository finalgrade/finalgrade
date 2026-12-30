import type { FC } from 'react'
import { useReportDataSek01 } from '../../data/use-report-data.jsx'

const Footer: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <div className="relative mt-auto border-t border-gray-300 text-base">
      <div className="mt-2 text-xs text-gray-900">{children}</div>
    </div>
  )
}

export const Page1Footer = () => {
  const { document } = useReportDataSek01()
  const { isFinalBerufsreifeReport } = document

  const mittlereReifeReportState = document.mittlereReifeReportState

  return (
    <Footer>
      {mittlereReifeReportState.isMittlereReifeReport && (
        <>
          Der Abschluss ist im Deutschen und Europäischen Qualifikationsrahmen
          dem Niveau 3 zugeordnet.
        </>
      )}
      {/* might be a mistake, to not show this for extra berufsreife report*/}
      {isFinalBerufsreifeReport && (
        <>
          Der Abschluss ist im Deutschen und Europäischen Qualifikationsrahmen
          dem Niveau 2 zugeordnet.
        </>
      )}
    </Footer>
  )
}

export const Page2Footer = () => {
  const reportData = useReportDataSek01()

  const { isAchievementLevelVisible, isGradeExplanationVisible } =
    reportData.style

  const { isFörderSchwerpunktLernenReport } = reportData.document

  const isGymnasialTrack = reportData.student.educationTrack === 'GYMNASIAL'

  return (
    <Footer>
      {isGradeExplanationVisible && (
        <>
          Notenstufen gemäß § 62 SchulG M-V: sehr gut (1), gut (2), befriedigend
          (3), ausreichend (4), mangelhaft (5), ungenügend (6)
        </>
      )}
      {isAchievementLevelVisible && (
        <div>
          {isGymnasialTrack ? (
            <div>*G = Gymnasialkurs</div>
          ) : (
            <>
              <div>*B = Anspruchsebene Berufsreife</div>
              <div>*M = Anspruchsebene Mittlere Reife</div>
            </>
          )}
        </div>
      )}

      {isFörderSchwerpunktLernenReport && (
        <div>* Anspruchsebene der Schule mit dem Förderschwerpunkt Lernen</div>
      )}
    </Footer>
  )
}
