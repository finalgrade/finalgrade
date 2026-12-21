import type { CalculationSetting } from '@repo/api/library/entites/calculation-settings/calculation-settings.js'
import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { and, eq, isNull, useLiveQuery } from '@tanstack/react-db'
import { first } from 'remeda'
import {
  createCurriculumItemSemesterTransaction,
  curriculumItemSemesterCollection,
} from '@/api/db/curriculum-item-semesters.js'
import { useSettings } from '@/api/db/settings.js'
import {
  createSubjectSemesterTransaction,
  subjectSemesterCollection,
} from '@/api/db/subject-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import {
  useActiveSchoolYear,
  useCalculationSettingList,
} from '@/api/queries.js'
import { useGradeLevelRange } from '@/components/forms/fields/gradelevels.jsx'
import { useAppForm } from '@/components/forms/form.js'
import { CurriculumItemForm } from './curriculum-form.jsx'
import {
  getCurriculumFormValue,
  getCurriculumItemUpsertData,
} from './helper.js'
import { curriculumFormOpts } from './shared-form.js'

export const SemesterTab = ({
  curriculumItemId,
}: {
  curriculumItemId: CurriculumItem['id']
}) => {
  const { data: subjects } = useLiveQuery({
    query: (q) =>
      q
        .from({ subject: subjectCollection })
        .where(({ subject }) =>
          and(
            eq(subject.curriculumItemId, curriculumItemId),
            isNull(subject.deletedAt)
          )
        ),
  })

  const activeSchoolYear = useActiveSchoolYear()
  const settings = useSettings()

  const { gradeLevels } = useGradeLevelRange()

  const { data: curriculumItemSemesters } = useLiveQuery({
    query: (q) =>
      q
        .from({ cis: curriculumItemSemesterCollection })
        .where(({ cis }) =>
          and(
            eq(cis.curriculumItemId, curriculumItemId),
            eq(cis.schoolYearId, activeSchoolYear.schoolYearId)
          )
        ),
  })

  const { data: subjectSemesters } = useLiveQuery({
    query: (q) =>
      q
        .from({ ss: subjectSemesterCollection })
        .where(({ ss }) =>
          and(
            eq(ss.curriculumItemId, curriculumItemId),
            eq(ss.schoolYearId, activeSchoolYear.schoolYearId)
          )
        ),
  })

  const { data: calculationSettings = [] } = useCalculationSettingList()

  const defaultCalculationSettingsId =
    first(calculationSettings)?.id || ('' as CalculationSetting['id'])

  const defaultFormValue = getCurriculumFormValue({
    curriculumItemId,
    curriculumItemSemesters,
    defaultItemGradeLevel: {
      active: false,
      category: 'minor',
      groupingMode: 'class',
      isMandatory: true,
      reportComment: '' as DocumentText,
      subjectArea: 'NONE',
    },
    defaultSubjectGradeLevel: {
      bilingual: null,
      calculationScope: 'year',
      calculationSettingsId: defaultCalculationSettingsId,
      examEnabled: false,
      graded: true,
      reportComment: '' as DocumentText,
    },
    educationTracks: settings?.educationTracks || [],
    gradeLevels,
    subjectSemesters,
    subjects,
  })

  const form = useAppForm({
    ...curriculumFormOpts,
    defaultValues: defaultFormValue,
    onSubmit: async ({ value }) => {
      const next = getCurriculumItemUpsertData({
        curriculumItemId,
        formValue: value,
        schoolYearId: activeSchoolYear.schoolYearId,
        semesters: activeSchoolYear.semesters,
      })

      // the subject semesters reference the curriculum item semesters, so those have to be saved first
      const itemSemesterTx = createCurriculumItemSemesterTransaction()

      const itemSemesterTxResult = await itemSemesterTx
        .mutate(() => {
          next.curriculumItemSemesters.forEach((cis) => {
            if (curriculumItemSemesterCollection.has(cis.id)) {
              curriculumItemSemesterCollection.update(cis.id, (draft) => {
                Object.assign(draft, cis)
              })
              return
            }

            curriculumItemSemesterCollection.insert(cis)
          })
        })
        .commit()

      await itemSemesterTxResult.when('settled')

      const subjectSemesterTx = createSubjectSemesterTransaction()

      const subjectSemesterTxResult = await subjectSemesterTx
        .mutate(() => {
          next.subjectSemesters.forEach((ss) => {
            if (subjectSemesterCollection.has(ss.id)) {
              subjectSemesterCollection.update(ss.id, (draft) => {
                Object.assign(draft, ss)
              })
              return
            }

            subjectSemesterCollection.insert(ss)
          })
        })
        .commit()

      await subjectSemesterTxResult.when('settled')

      form.reset()
    },
  })

  return (
    <Sheet.Tab
      value="semester"
      title="Semester"
      description="Semester Informationen zum Curriculum Item"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <CurriculumItemForm form={form} />
          </Section.Body>
        </Section.Root>
      </Sheet.Body>

      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
