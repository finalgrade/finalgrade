import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { DocumentDataOfAnyVersion } from '@repo/api/library/entites/document-data/output/types.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { createStudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import type { StudentSemesterConfig } from '@repo/api/library/entites/student-semester/student-semester-config.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import { Dialog } from '@repo/ui/components/dialog/dialog-base.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { DatePickerField } from '@repo/ui/components/forms/fields/date-picker.jsx'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Section } from '@repo/ui/components/section.js'
import { getByKey } from '@repo/utils'
import { inArray, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-form'
import { type FC, useEffect, useId, useMemo, useState } from 'react'
import { PiX } from 'react-icons/pi'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { textTemplateCollection } from '@/api/db/text-template.js'
import { useActiveSchoolYear, useIsAdmin } from '@/api/queries.jsx'
import { useSemesterOptionsResolver } from '@/api/template-hooks.js'
import { useAppForm } from '@/components/forms/form.js'
import { TemplateOptionMapField } from '@/components/forms/template-options/template-option-field.jsx'
import { Header } from '@/components/header.js'
import { useUnsavedChangesGuard } from '@/hooks/use-unsafed-changes-guard.jsx'
import {
  AbsenceNumberInput,
  type AbsenceNumberInputProps,
} from '../fields/absence-field.jsx'
import { ReportLockButtonInput } from '../fields/report-lock-button.jsx'
import { TextTemplatesCategoryField } from '../fields/text-template-field.jsx'
import {
  useClassGroup,
  useDocumentPageParams,
  useIsLastSemester,
  useStudent,
  useTemplateSemesterOptions,
} from '../hooks.js'
import { useStudentLiveFormStore } from '../live-form-store/student.js'
import { useSubscribeToDocumentData } from '../use-subscribe-to-document-data.jsx'
import type { StudentReportFormFields } from './form.js'

const AbsenceNumberField: FC<
  AbsenceNumberInputProps & {
    label: string
  }
> = ({ label, value, onChange, disabled, ...props }) => {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-gray-500">
        {label}
      </label>
      <AbsenceNumberInput
        value={value}
        onChange={onChange}
        disabled={disabled}
        id={id}
        {...props}
      />
    </div>
  )
}

export const StudentReportDetail: FC<{
  onClose?: () => void
}> = ({ onClose }) => {
  const { studentId, semesterId, templateName } = useDocumentPageParams()

  const isAdmin = useIsAdmin()

  const activeSchoolYear = useActiveSchoolYear()
  const currentSemester = activeSchoolYear.semester

  const { data: studentData } = useStudent(studentId)
  const { data: classGroup } = useClassGroup()

  const { resolvedSemesterOptions } = useSemesterOptionsResolver({
    semesterId,
    studentId,
    templateName,
  })

  const isLastSemester = useIsLastSemester(semesterId)

  const gradeLevel = classGroup?.gradeLevel ?? (0 as GradeLevel)
  const educationTrack = studentData?.studentSemester.config.educationTrack

  const semesterIndex = useMemo(
    () =>
      activeSchoolYear.semesters.find((s) => s.id === semesterId)?.index ?? -1,
    [activeSchoolYear, semesterId]
  )

  const { data: textTemplates = [] } = useLiveQuery({
    query: (q) =>
      q
        .from({ ct: textTemplateCollection })
        .where(({ ct }) => inArray(gradeLevel, ct.gradeLevels)),
  })

  const performanceTextTemplates = useMemo(
    () => textTemplates.filter((t) => t.type === 'performance'),
    [textTemplates]
  )
  const studentTextTemplates = useMemo(
    () => textTemplates.filter((t) => t.type === 'student'),
    [textTemplates]
  )

  const semesterOptionDefinitions = useTemplateSemesterOptions({
    scope: 'student',
    semesterId,
    templateName,
  })

  const studentSemesterId = createStudentSemesterId({ semesterId, studentId })
  const studentSemesterConfig = studentData?.studentSemester.config

  const lockedAt = studentSemesterConfig?.lockedAt ?? null

  const form = useAppForm({
    defaultValues: {
      absenceExcused: studentSemesterConfig?.absenceExcused ?? null,
      absenceUnexcused: studentSemesterConfig?.absenceUnexcused ?? null,
      comments: {
        performance: studentSemesterConfig?.comments.performance ?? {
          additionalComment: '' as DocumentText,
          selectedTemplates: [],
        },
        student: studentSemesterConfig?.comments.student ?? {
          additionalComment: '' as DocumentText,
          selectedTemplates: [],
        },
      },
      dateOfReportIssue: studentSemesterConfig?.dateOfReportIssue ?? null,
      hasPromotionRisk: studentSemesterConfig?.hasPromotionRisk ?? false,
      isLeaving: !!studentSemesterConfig?.isLeaving,
      isLocked: lockedAt !== null,
      isPromoted: studentSemesterConfig?.isPromoted ?? false,
      narrativeEvaluation:
        studentSemesterConfig?.narrativeEvaluation ?? ('' as DocumentText),
      semesterOptionsOverrideMap:
        getByKey(
          studentSemesterConfig?.templateSemesterOptionsOverrideMap,
          templateName
        ) ?? {},
    } satisfies StudentReportFormFields,

    onSubmit: async ({ value }) => {
      console.log('🚀 ~ StudentReportDetail ~ value:', value)
      if (!studentData) {
        return
      }

      const { studentSemester } = studentData

      const now = new Date().toISOString()

      const nextConfig = {
        absenceExcused: value.absenceExcused,
        absenceUnexcused: value.absenceUnexcused,
        comments: value.comments,
        dateOfReportIssue: value.dateOfReportIssue,
        educationTrack: studentSemester.config.educationTrack,
        excludedStudentSubjectSemesters:
          studentSemester.config.excludedStudentSubjectSemesters,
        hasPromotionRisk: value.hasPromotionRisk,
        isLeaving: value.isLeaving
          ? (studentSemester.config.isLeaving ?? now)
          : null,
        isPromoted: value.isPromoted,
        lockedAt: value.isLocked
          ? (studentSemester.config.lockedAt ?? now)
          : null,
        lockedByAdmin: studentSemester.config.lockedByAdmin,
        narrativeEvaluation: value.narrativeEvaluation,
        templateSemesterOptionsOverrideMap: {
          ...studentSemester.config.templateSemesterOptionsOverrideMap,
          [templateName]: value.semesterOptionsOverrideMap,
        },
        templateStylePresetMap: studentSemester.config.templateStylePresetMap,
      } satisfies StudentSemesterConfig

      await studentSemesterCollection
        .update(studentSemesterId, (draft) => {
          draft.config = nextConfig
        })
        .when('settled')

      form.reset()
    },
  })

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)
  const isLocked = useSelector(form.store, (s) => s.values.isLocked)

  const formIsDisabled = isAdmin ? false : isLocked

  useEffect(() => {
    const s = useStudentLiveFormStore.getState()
    const sub = form.store.subscribe(({ values }) => {
      if (values) {
        s.setLiveValues({ semesterId, studentId, values })
      }
    })

    return () => {
      sub.unsubscribe()
      s.clearLiveValues()
    }
  }, [studentId, semesterId, form.store])

  useUnsavedChangesGuard({
    disabled: form.store.state.isDefaultValue,
    onDiscard: () => {
      form.reset()
    },
    onSave: () => {
      form.handleSubmit()
    },
    shouldBlockFn: () => !form.state.isDefaultValue,
  })

  const firstName = shortenHumanFirstName(studentData?.student.firstName ?? '')
  const lastName = shortenHumanLastName(studentData?.student.lastName ?? '')
  const studentName = studentData ? `${firstName} ${lastName}` : ''

  const [studentDocumentData, setStudentDocumentData] =
    useState<DocumentDataOfAnyVersion | null>(null)

  useSubscribeToDocumentData({
    classGroupId: classGroup?.id ?? ('' as ClassGroup['id']),
    onDocumentDataChange: ({ documentData }) => {
      setStudentDocumentData(documentData)
    },
    schoolYearId: activeSchoolYear.schoolYearId,
    semesterId,
    studentId,
    templateName,
  })

  return (
    <FormWrapper.Root className="flex-1 overflow-hidden">
      <FormWrapper.Header showBorder>
        <Header.Root>
          <Header.Row>
            <Header.Items>
              <Dialog.Title asChild>
                <Header.Title>{studentName}</Header.Title>
              </Dialog.Title>
              <Dialog.Description className="sr-only">
                Detailansicht für {studentName}
              </Dialog.Description>
            </Header.Items>
            <Header.Items>
              <form.AppField name="isLocked">
                {(field) => (
                  <ReportLockButtonInput
                    studentId={studentId}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.AppField>

              <IconButton
                label="schließen"
                onClick={() => {
                  onClose?.()
                }}
              >
                <PiX />
              </IconButton>
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </FormWrapper.Header>

      <FormWrapper.Content className="py-6">
        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="horizontal">
              <FieldSet.Header>
                <FieldSet.Title>Fehltage</FieldSet.Title>
              </FieldSet.Header>
              <FieldSet.Content>
                <FieldSet.Group>
                  <form.Field name="absenceExcused">
                    {(field) => (
                      <AbsenceNumberField
                        label="Entschuldigt"
                        value={field.state.value}
                        onChange={field.handleChange}
                        disabled={formIsDisabled}
                      />
                    )}
                  </form.Field>
                  <form.Field name="absenceUnexcused">
                    {(field) => (
                      <AbsenceNumberField
                        label="Unentschuldigt"
                        value={field.state.value}
                        onChange={field.handleChange}
                        disabled={formIsDisabled}
                      />
                    )}
                  </form.Field>
                </FieldSet.Group>
              </FieldSet.Content>
            </FieldSet.Root>

            <FieldSet.Root>
              <FieldSet.Header>
                <FieldSet.Title>Abschluss</FieldSet.Title>
              </FieldSet.Header>
              <FieldSet.Content>
                {isLastSemester && (
                  <form.AppField name="isPromoted">
                    {(field) => (
                      <field.Switch
                        label="Versetzt?"
                        description="wird in die nächste Klassenstufe versetzt"
                        disabled={formIsDisabled}
                      />
                    )}
                  </form.AppField>
                )}
                {!isLastSemester && (
                  <form.AppField name="hasPromotionRisk">
                    {(field) => (
                      <field.Switch
                        description="Die Versetzung des Schülers ist gefährdet"
                        label="Versetzung gefährdet"
                        disabled={formIsDisabled}
                      />
                    )}
                  </form.AppField>
                )}
                <form.AppField name="isLeaving">
                  {(field) => (
                    <field.Switch
                      label="Verlässt die Schule?"
                      disabled={formIsDisabled}
                      description="Wenn aktiviert, wird der Schüler im nächsten Schuljahr nicht mehr in der Klasse geführt."
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Body>
            <FieldSet.Root>
              <FieldSet.Header>
                <FieldSet.Title>Berichte</FieldSet.Title>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.AppField name="narrativeEvaluation">
                  {(field) => (
                    <field.TextDialog
                      label="Lernentwicklungsbericht"
                      subtitle={studentName}
                      disabled={formIsDisabled}
                    />
                  )}
                </form.AppField>

                <form.Field name="comments.student">
                  {(field) => (
                    <TextTemplatesCategoryField
                      label="Schülerbericht"
                      textTemplates={studentTextTemplates}
                      value={field.state.value}
                      onChange={field.handleChange}
                      disabled={formIsDisabled}
                    />
                  )}
                </form.Field>

                <form.Field name="comments.performance">
                  {(field) => (
                    <TextTemplatesCategoryField
                      label="Leistungsbericht"
                      textTemplates={performanceTextTemplates}
                      value={field.state.value}
                      onChange={field.handleChange}
                      disabled={formIsDisabled}
                    />
                  )}
                </form.Field>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>

        {semesterOptionDefinitions.length > 0 && (
          <Section.Root>
            <Section.Body>
              <form.Field name="semesterOptionsOverrideMap">
                {(field) => (
                  <TemplateOptionMapField
                    optionDefinitions={semesterOptionDefinitions}
                    value={field.state.value}
                    defaultValueMap={
                      resolvedSemesterOptions.layers.student.effectiveMap
                    }
                    onChange={(v) => {
                      field.handleChange(v)
                    }}
                    canReset
                    disabled={formIsDisabled}
                    visibilityFilterValues={{
                      documentData: studentDocumentData || null,
                      educationTracks: educationTrack ? [educationTrack] : [],
                      gradeLevel,
                      semesterIndex,
                    }}
                  />
                )}
              </form.Field>
            </Section.Body>
          </Section.Root>
        )}

        <Section.Root>
          <Section.Body>
            <form.Field name="dateOfReportIssue">
              {(field) => (
                <DatePickerField
                  value={
                    field.state.value ??
                    (currentSemester?.dateOfReportIssue || null)
                  }
                  onChange={(v) => {
                    const nextValue =
                      v === currentSemester?.dateOfReportIssue ? null : v

                    field.handleChange(nextValue)
                  }}
                  id={field.name}
                  label="Ausstellungsdatum"
                  disabled={formIsDisabled}
                  description="Das Datum, an dem das Zeugnis ausgestellt wurde."
                  required
                  canReset
                  onReset={() => {
                    field.handleChange(null)
                  }}
                  resetDisabled={field.state.value === null}
                />
              )}
            </form.Field>
          </Section.Body>
        </Section.Root>
      </FormWrapper.Content>

      <FormWrapper.Footer
        hasChanges={hasChanges}
        onSave={async () => form.handleSubmit()}
        onDiscard={() => form.reset()}
        showSaveAndClose={false}
      />
    </FormWrapper.Root>
  )
}
