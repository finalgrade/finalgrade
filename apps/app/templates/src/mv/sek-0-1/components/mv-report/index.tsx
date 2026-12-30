import { SYMBOLS } from '@repo/utils'
import { Page } from 'finalgrade/studio'
import type { FC } from 'react'
import { Field } from '../../../../components/field.jsx'
import type { DocumentData } from '../../data/types.js'
import {
  ReportSek01Provider,
  useReportDataSek01,
} from '../../data/use-report-data.jsx'
import { Article } from '../article.js'
import { Grade } from '../grade.js'
import { Page1Footer, Page2Footer } from './footer.js'
import { HeaderPage1, HeaderPage2 } from './header.js'
import { MainGradeTable } from './main-grade-table.js'
import { StudentInfo } from './student.js'
import { ReportComment } from './student-comment.js'
import { Page1Title } from './title.js'

const Root: FC<{
  children: React.ReactNode
  data: DocumentData
}> = ({ children, data }) => {
  return (
    <ReportSek01Provider value={data}>
      <Page
        orientation="portrait"
        size="A4"
        className="flex h-full flex-col p-10 text-base"
      >
        {children}
      </Page>
    </ReportSek01Provider>
  )
}

const Attendance: FC = () => {
  const { absence, style } = useReportDataSek01()

  const { isAbsenceVisible } = style

  if (!isAbsenceVisible) {
    return null
  }

  return (
    <div className="flex items-start gap-6">
      <div className="">
        <Field.Root orientation="horizontal">
          <Field.Label>Fehltage:</Field.Label>
          <Field.Content className="min-w-8 text-center font-medium">
            {absence.total || SYMBOLS.none}
          </Field.Content>
        </Field.Root>
      </div>

      <Field.Root>
        <Field.Label>davon entschuldigt: </Field.Label>
        <Field.Content className="min-w-8 text-center font-medium">
          {absence.totalExcused || SYMBOLS.none}
        </Field.Content>
      </Field.Root>
    </div>
  )
}

const Signature: FC = () => {
  const { school, style, document, classGroup } = useReportDataSek01()

  const { isSealEmblemVisible } = style

  return (
    <div className="space-y-14">
      <h2 className="font-medium">
        {school.address.city}, {document.dateOfIssue || SYMBOLS.none}
      </h2>
      <div className="flex justify-between gap-10">
        <div className="w-2/5">
          <Field.Root orientation="vertical">
            <Field.Content className="w-60" showBorder />
            <Field.Label className="text-sm">
              <div>{school.principale.title}</div>
              <div>{school.principale.displayName}</div>
            </Field.Label>
          </Field.Root>
        </div>

        <div className="w-1/5 text-center text-sm">
          {isSealEmblemVisible ? 'Stempel/Siegel' : 'Stempel'}
        </div>

        <div className="flex w-2/5 gap-10">
          {classGroup.teachers?.map((teacher) => {
            return (
              <Field.Root
                orientation="vertical"
                className="w-full"
                key={teacher.id}
              >
                <Field.Content className="w-full min-w-30" showBorder />
                <Field.Label className="text-sm">
                  <div>{teacher.title}</div>
                  {teacher.displayName}
                </Field.Label>
              </Field.Root>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const Confirmation = () => {
  const { isGymnasialLevel2 } = useReportDataSek01()

  return (
    <div>
      <h2 className="mb-6 text-sm">Empfangsbestätigung</h2>
      <div className="flex items-start justify-between gap-20">
        <Field.Root orientation="vertical">
          <Field.Content className="w-60" showBorder />
          <Field.Label>Ort, Datum</Field.Label>
        </Field.Root>

        <Field.Root orientation="vertical">
          <Field.Content className="min-w-60" showBorder />
          <Field.Label>
            Erziehungsberechtigte/Erziehungsberechtigter
            {isGymnasialLevel2 && (
              <div>volljährige Schülerin/volljähriger Schüler</div>
            )}
          </Field.Label>
        </Field.Root>
      </div>
    </div>
  )
}

const BehaviorAssessmentTitle: FC<{
  children: React.ReactNode
}> = (props) => <h2 className="mb-8 text-lg font-bold" {...props} />

const BehaviorAssessmentDetail: FC<{
  term: string
  grade: string
}> = ({ grade, term }) => (
  <dl className="mb-4 flex items-center justify-between pl-10">
    <dt>{term}</dt>
    <dd>
      <Grade value={grade} />
    </dd>
  </dl>
)

const BehaviorAssessment = () => {
  const reportData = useReportDataSek01()
  const { behaviorAssessment } = reportData

  const { isStudentBehaviorAssessmentVisible, behaviorAssessmentType } =
    reportData.style

  if (!isStudentBehaviorAssessmentVisible) {
    return null
  }

  if (behaviorAssessmentType === 'narrative') {
    return (
      <Article.Root>
        <Article.Header>
          Bemerkungen zur individuellen Lernentwicklung und zum Arbeits- und
          Sozialverhalten
        </Article.Header>
        <Article.Content>
          {behaviorAssessment.narrative || SYMBOLS.none}
        </Article.Content>
      </Article.Root>
    )
  }

  return (
    <div className="mt-10 flex justify-center">
      <div className="w-md space-y-10">
        <div>
          <BehaviorAssessmentTitle>Arbeitsverhalten</BehaviorAssessmentTitle>

          <BehaviorAssessmentDetail
            term="Fleiß"
            grade={behaviorAssessment.grades.fleiß || SYMBOLS.none}
          />

          <BehaviorAssessmentDetail
            term="Zuverlässigkeit"
            grade={behaviorAssessment.grades.zuverlässigkeit || SYMBOLS.none}
          />
        </div>
        <div>
          <BehaviorAssessmentTitle>Sozialverhalten</BehaviorAssessmentTitle>

          <BehaviorAssessmentDetail
            term="Umgangsformen"
            grade={behaviorAssessment.grades.umgangsformen || SYMBOLS.none}
          />

          <BehaviorAssessmentDetail
            term="Teamfähigkeit"
            grade={behaviorAssessment.grades.teamfähigkeit || SYMBOLS.none}
          />
        </div>
      </div>
    </div>
  )
}

const IntegratedComprehensiveSchoolBanner = () => {
  const reportData = useReportDataSek01()

  const isAchievementLevelVisible = reportData.style.isAchievementLevelVisible

  if (!isAchievementLevelVisible) {
    return null
  }

  const achievementLevel =
    reportData.student.educationTrack === 'GYMNASIAL'
      ? 'Gymnasium'
      : 'Mittlere Reife'

  return (
    <div className="mt-4">
      Alle Noten beziehen sich, soweit nicht anders ausgewiesen, auf die
      Anspruchsebene: <span className="font-medium">{achievementLevel}</span>
    </div>
  )
}

export const ReportMV = {
  Attendance,
  BehaviorAssessment,
  Comment: ReportComment,
  Confirmation,
  HeaderPage1,
  HeaderPage2,
  IntegratedComprehensiveSchoolBanner,
  MainGradeTable,
  Page1Footer,
  Page1Title,
  Page2Footer,
  Root,
  Signature,
  StudentInfo,
}
