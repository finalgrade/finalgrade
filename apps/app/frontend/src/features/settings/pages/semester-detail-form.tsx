import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Section } from '@repo/ui/components/section.jsx'
import { useMemo } from 'react'
import { PiTrash } from 'react-icons/pi'
import { semesterCollection } from '@/api/db/semester.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import {
  type SemesterInputValue,
  SingleSemesterInput,
} from '@/components/forms/inputs/semester-input-single.jsx'
import { Page } from '../components/page-components.jsx'
import { useSettingsHashRouter } from '../hash-router.js'

export const SemesterDetailPage = ({
  semesterId,
}: {
  semesterId: Semester['id']
}) => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)

  const activeSchoolYear = useActiveSchoolYear()

  const semester = useMemo(() => {
    if (!activeSchoolYear) {
      return null
    }

    return activeSchoolYear.semesters.find((s) => s.id === semesterId) || null
  }, [activeSchoolYear, semesterId])

  const semesterIndex = useMemo(() => {
    if (!activeSchoolYear || !semester) {
      return -1
    }

    return activeSchoolYear.semesters.findIndex((s) => s.id === semester.id)
  }, [activeSchoolYear, semester])

  const form = useAppForm({
    defaultValues: {
      semester: {
        dateOfReportIssue: semester?.dateOfReportIssue || null,
        displayName: semester?.displayName || '',
        endsAt: semester?.endsAt || null,
        existing: true,
        gradeLevelConfig: semester?.gradeLevelConfig || {},
        id: semester?.id || ('' as Semester['id']),
        startsAt: semester?.startsAt || null,
      } satisfies SemesterInputValue as SemesterInputValue,
    },
    onSubmit: async (values) => {
      if (!semester) {
        return
      }

      const nextSemesterValue = values.value.semester

      if (semesterCollection.has(semester.id)) {
        semesterCollection.update(semester.id, (draft) => {
          draft.displayName = nextSemesterValue.displayName
          draft.gradeLevelConfig = nextSemesterValue.gradeLevelConfig
          draft.startsAt = nextSemesterValue.startsAt || ''
          draft.endsAt = nextSemesterValue.endsAt || ''
          draft.dateOfReportIssue = nextSemesterValue.dateOfReportIssue || ''
        })
      }

      form.reset()
    },
  })

  const handleDeleteSemester = async () => {
    if (!semester) {
      return
    }

    semesterCollection.delete(semester.id)

    navigateTo({
      detail: null,
      page: 'semesters',
    })

    form.reset()
  }

  return (
    <Page.Root>
      <Page.Header
        title={semester?.displayName || ''}
        description="Detailinformationen zum Halbjahr"
      >
        <IconButton
          label="löschen"
          variant="decent"
          colorMode="red"
          onClick={() => {
            showAlertDialog({
              confirmText: 'Löschen',
              description:
                'Möchten Sie dieses Halbjahr wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
              onConfirm: () => {
                handleDeleteSemester()
              },
              title: 'Halbjahr löschen',
            })
          }}
        >
          <PiTrash />
        </IconButton>
      </Page.Header>
      <Page.Content>
        <Section.Root>
          <Section.Header title="Einstellungen" />
          <Section.Body>
            <form.Field name="semester">
              {(field) => {
                return (
                  <SingleSemesterInput
                    value={field.state.value}
                    onChange={(nextValue) => {
                      field.handleChange(nextValue)
                    }}
                    semesterIndex={semesterIndex}
                  />
                )
              }}
            </form.Field>
          </Section.Body>
        </Section.Root>
      </Page.Content>
      <Page.Footer form={form as any} />
    </Page.Root>
  )
}
