import { tw } from 'finalgrade/studio'
import type { FC } from 'react'
import { Field } from '../../../../components/field.jsx'
import { useReportDataSek01 } from '../../data/use-report-data.jsx'
import { Render } from '../render.jsx'

const StudentArticle: FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <article className={tw('mt-10 space-y-4 text-pretty', className)}>
      {children}
    </article>
  )
}

const GraduationTitle: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return <div className="text-center text-xl font-medium">{children}</div>
}

export const StudentInfo: FC = () => {
  const {
    student,
    document,
    classGroup,
    semester,
    school,
    nextSchoolAfterTransition,
    reportOverallGrade,
  } = useReportDataSek01()

  const {
    isFinalBerufsreifeReport,
    isExtraBerufsreifeReport,
    isFörderSchwerpunktLernenReport,
  } = document

  const mittlereReifeReportState = document.mittlereReifeReportState

  return (
    <div>
      <div className="flex items-start justify-between gap-20">
        <div className="flex-1">
          <Field.Root orientation="vertical">
            <Field.Content>
              {student.firstName} {student.lastName}
            </Field.Content>
            <Field.Label className="text-left">Vorname und Name</Field.Label>
          </Field.Root>
        </div>

        <Field.Root>
          <Field.Label>geb. am:</Field.Label>
          <Field.Content>{student.birthDate}</Field.Content>
        </Field.Root>

        {document.type !== 'graduation' && (
          <Field.Root>
            <Field.Label>Klasse:</Field.Label>
            <Field.Content>{classGroup.displayName}</Field.Content>
          </Field.Root>
        )}
      </div>

      {mittlereReifeReportState.isMittlereReifeReport &&
        mittlereReifeReportState.isMittlereReifeReport && (
          <StudentArticle>
            <p>
              {`war zuletzt Schülerin/Schüler in der Jahrgangsstufe ${classGroup.gradeLevel || '10'}, ${semester.index + 1}. Schulhalbjahr.`}
            </p>
            <p>
              {`
${student.firstNameShort} hat erfolgreich an der Abschlussprüfung gemäß § 19 Absatz 4 des Schulgesetzes des Landes 
Mecklenburg-Vorpommern und gemäß der Verordnung über den Erwerb von Schulabschlüssen im Sekundarbereich I teilgenommen und
          `.trim()}
              {mittlereReifeReportState.isQualified ? ' den' : ' die'}
            </p>
            <GraduationTitle>
              {mittlereReifeReportState.isQualified
                ? 'Qualifizierten Abschluss der Mittleren Reife'
                : 'Mittlere Reife'}
            </GraduationTitle>
            <p>erworben.</p>
          </StudentArticle>
        )}

      {mittlereReifeReportState.isMittlereReifeReport &&
        !mittlereReifeReportState.isGymnasial && (
          <StudentArticle>
            <p>
              hat erfolgreich an der Abschlussprüfung gemäß § 16 Absatz 7 des
              Schulgesetzes für das Land Mecklenburg-Vorpommern teilgenommen und
              {mittlereReifeReportState.isQualified ? ' den' : ' die'}
            </p>
            <GraduationTitle>
              {mittlereReifeReportState.isQualified
                ? 'Qualifizierten Abschluss der Mittleren Reife'
                : 'Mittlere Reife'}
            </GraduationTitle>
            <p>
              mit dem Gesamtprädikat{' '}
              <span className="font-semibold">{reportOverallGrade || '_'}</span>{' '}
              erworben.
            </p>
          </StudentArticle>
        )}

      {document.type === 'transition' && (
        <StudentArticle>
          <p>
            Die Schülerin/Der Schüler tritt in{' '}
            {nextSchoolAfterTransition ? (
              <span className="font-medium">{nextSchoolAfterTransition}</span>
            ) : (
              <i>Schule bzw. Schulart</i>
            )}{' '}
            Jahrgangsstufe {classGroup.nextGradeLevel} über.
          </p>
        </StudentArticle>
      )}

      <Render
        if={
          document.type === 'leaving' &&
          student.educationTrack === 'GYMNASIAL' &&
          !school.isIntegratedComprehensiveSchool
        }
      >
        <StudentArticle>
          <p>
            verlässt das Gymnasium (nach Erfüllung der Vollzeitschulpflicht){' '}
            {semester.index === 0 ? 'in der' : 'nach der'}{' '}
            {classGroup.gradeLevel} Jahrgangsstufe.
          </p>
        </StudentArticle>
      </Render>

      <Render
        if={
          document.type === 'leaving' &&
          student.educationTrack === 'GYMNASIAL' &&
          school.isIntegratedComprehensiveSchool
        }
      >
        <StudentArticle>
          <Render if={classGroup.gradeLevel < 10}>
            <p>
              wird nach Erfüllung seiner/ihrer Pflicht zum neunjährigen Besuch
              der allgemein bildenden Schule aus der {classGroup.gradeLevel}{' '}
              Jahrgangsstufe entlassen.
            </p>
          </Render>

          <Render if={classGroup.gradeLevel >= 10}>
            <p>
              Die Schülerin/der Schüler hat die Vollzeitschulpflicht erfüllt und
              verlässt die Schule {semester.index === 0 ? 'in der' : 'nach der'}{' '}
              10. Jahrgangsstufe.
            </p>
          </Render>
        </StudentArticle>
      </Render>

      {document.type === 'leaving' &&
        semester.index === 0 &&
        student.educationTrack === 'INTERMEDIATE_SECONDARY' && (
          <StudentArticle>
            <p>
              wird nach Erfüllung ihrer/seiner Pflicht zum neunjährigen Besuch
              der allgemein bildenden Schule aus der Jahrgangsstufe{' '}
              {classGroup.gradeLevel} der Regionalen Schule entlassen.
            </p>
          </StudentArticle>
        )}

      {isFinalBerufsreifeReport && (
        <StudentArticle className="mt-20">
          <p>
            hat erfolgreich am Unterricht der Jahrgangsstufe 9 teilgenommen und
            die
          </p>
          <GraduationTitle>Berufsreife</GraduationTitle>
          <p>
            mit dem Gesamtprädikat{' '}
            <span className="font-semibold">{reportOverallGrade || '_'}</span>{' '}
            erworben.
          </p>
        </StudentArticle>
      )}

      {isExtraBerufsreifeReport && (
        <StudentArticle className="mt-20">
          <p>
            Sie/Er hat gemäß § 16 Absatz 6 Satz 1 des Schulgesetzes des Landes
            Mecklenburg-Vorpommern mit dem erfolgreichen Besuch der
            Jahrgangsstufe 9 die
          </p>
          <GraduationTitle>Berufsreife</GraduationTitle>
          <p>erworben.</p>
        </StudentArticle>
      )}

      {isFörderSchwerpunktLernenReport && (
        <StudentArticle className="mt-20">
          <p>
            hat am gemeinsamen Unterricht der Jahrgangsstufe 9 gemäß § 34 Absatz
            6 des Schulgesetzes für das Land Mecklenburg-Vorpommern teilgenommen
            und wurde unter Beachtung des individualisierten Zugangs zum
            Rahmenplan der allgemein bildenden Schule unterrichtet und bewertet.
            Es wurde der Abschluss der Schule mit dem
          </p>
          <GraduationTitle>Förderschwerpunkt Lernen</GraduationTitle>
          <p>erworben.</p>
        </StudentArticle>
      )}
    </div>
  )
}
