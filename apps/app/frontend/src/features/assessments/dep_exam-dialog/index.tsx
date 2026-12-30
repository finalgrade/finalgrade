import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { createSchoolYearDisplayName } from '@repo/api/library/services/school-year/helper.js'
import type { StudentExamOutput } from '@repo/api/library/services/student-exam/dto/output.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs.js'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-store'
import { useCallback, useEffect, useRef, useState } from 'react'
import { last } from 'remeda'
import {
  createStudentExamTransaction,
  studentExamCollection,
} from '@/api/db/student-exam.js'
import {
  createStudentExamComponentTransaction,
  studentExamComponentCollection,
} from '@/api/db/student-exam-component.js'
import {
  createStudentExamSubjectTransaction,
  studentExamSubjectCollection,
} from '@/api/db/student-exam-subject.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import { Header } from '@/components/header.jsx'
import { queryClient } from '@/provider/query.js'
import { createGradeSelectorId } from '../grade-selector-table/student-grade-selector.jsx'
import { useCourseStudents, useSemestersOfSchoolYear } from '../hooks.js'
import {
  type ExamWithSubjects,
  getDefaultExamRow,
  getExamUpdate,
  type PendingExamUpdate,
  type StudentSubjectSemestersFormFields,
} from './form.js'
import { ExamGradeTable } from './grade-table.jsx'
import { useExamDialog } from './use-dialog.js'

export const ExamDialog = () => {
  const isOpen = useExamDialog((s) => s.isOpen)
  const subjectId = useExamDialog((s) => s.props?.subjectId)
  const activeSchoolYear = useActiveSchoolYear()
  const schoolYearId = activeSchoolYear.schoolYearId
  const students = useCourseStudents()
  const studentIds = students.map((student) => student.id)
  const semesterId = last(activeSchoolYear?.semesters ?? [])?.id
  const [readyState, setReadyState] = useState<{
    key: string
    exams: ExamWithSubjects[]
  } | null>(null)
  const [retryError, setRetryError] = useState(false)
  const queryKey = JSON.stringify([
    schoolYearId,
    semesterId,
    subjectId,
    [...studentIds].sort(),
  ])
  const examsQuery = useLiveQuery({
    query: (q) => {
      if (!isOpen || !semesterId || !subjectId || !studentIds.length) {
        return undefined
      }
      return q
        .from({ exam: studentExamCollection })
        .where(({ exam }) =>
          and(
            eq(exam.schoolYearId, schoolYearId),
            eq(exam.semesterId, semesterId),
            inArray(exam.studentId, studentIds)
          )
        )
    },
  })
  const exams = examsQuery.data ?? []
  const examIds = exams.map((exam) => exam.id)
  const subjectsQuery = useLiveQuery({
    query: (q) => {
      if (!isOpen || !subjectId || !examIds.length) {
        return undefined
      }
      return q
        .from({ subject: studentExamSubjectCollection })
        .where(({ subject }) =>
          and(
            inArray(subject.examId, examIds),
            eq(subject.subjectId, subjectId)
          )
        )
    },
  })
  const subjects = subjectsQuery.data ?? []
  const examSubjectIds = subjects.map((subject) => subject.id)
  const componentsQuery = useLiveQuery({
    query: (q) => {
      if (!isOpen || !examSubjectIds.length) {
        return undefined
      }
      return q
        .from({ component: studentExamComponentCollection })
        .where(({ component }) =>
          inArray(component.examSubjectId, examSubjectIds)
        )
    },
  })
  const loading =
    (studentIds.length > 0 && !examsQuery.isReady) ||
    (examIds.length > 0 && !subjectsQuery.isReady) ||
    (examSubjectIds.length > 0 && !componentsQuery.isReady)
  const loadFailed =
    examsQuery.isLoadingError ||
    subjectsQuery.isLoadingError ||
    componentsQuery.isLoadingError ||
    examsQuery.isCrashed ||
    subjectsQuery.isCrashed ||
    componentsQuery.isCrashed
  const refreshFailed =
    loadFailed ||
    examsQuery.isSyncError ||
    subjectsQuery.isSyncError ||
    componentsQuery.isSyncError
  const retry = async () => {
    setRetryError(false)
    try {
      const reload = (
        collection: { reload: () => Promise<void> } | undefined
      ) => {
        if (!collection) {
          throw new Error('Prüfungsabfrage fehlt')
        }
        return collection.reload()
      }
      await Promise.all([
        examsQuery.isLoadingError || examsQuery.isCrashed
          ? reload(examsQuery.collection)
          : studentExamCollection.utils.refetch({ throwOnError: true }),
        subjectsQuery.isLoadingError || subjectsQuery.isCrashed
          ? reload(subjectsQuery.collection)
          : studentExamSubjectCollection.utils.refetch({ throwOnError: true }),
        componentsQuery.isLoadingError || componentsQuery.isCrashed
          ? reload(componentsQuery.collection)
          : studentExamComponentCollection.utils.refetch({
              throwOnError: true,
            }),
      ])
    } catch {
      setRetryError(true)
    }
  }
  // Keep the form mounted while dependent queries load after a save.
  useEffect(() => {
    if (!isOpen) {
      setReadyState(null)
      return
    }
    if (!semesterId || !subjectId || loading || loadFailed) {
      return
    }
    setReadyState({
      exams: (examsQuery.data ?? []).map((exam) => ({
        ...exam,
        subjects: (subjectsQuery.data ?? [])
          .filter((subject) => subject.examId === exam.id)
          .map((subject) => ({
            ...subject,
            components: (componentsQuery.data ?? [])
              .filter((component) => component.examSubjectId === subject.id)
              .sort(
                (a, b) =>
                  a.createdAt.localeCompare(b.createdAt) ||
                  (a.id === b.id ? 0 : a.id < b.id ? -1 : 1)
              ),
          })),
      })),
      key: queryKey,
    })
  }, [
    isOpen,
    semesterId,
    subjectId,
    queryKey,
    loading,
    loadFailed,
    examsQuery.data,
    subjectsQuery.data,
    componentsQuery.data,
  ])

  if (!isOpen) {
    return null
  }
  if (!semesterId || !subjectId || !readyState || readyState.key !== queryKey) {
    return (
      <Dialog.Root
        isOpen
        onOpenChange={() =>
          useExamDialog.setState({ isOpen: false, props: {} })
        }
      >
        <Dialog.Overlay>
          <Dialog.Content>
            <Dialog.Title>Abschlussnoten</Dialog.Title>
            <p>
              {loadFailed || !semesterId || !subjectId
                ? 'Die Prüfungen konnten nicht geladen werden.'
                : 'Prüfungen werden geladen …'}
            </p>
            {loadFailed && (
              <button type="button" onClick={retry}>
                Erneut versuchen
              </button>
            )}
            {retryError && (
              <p role="alert">Der erneute Ladeversuch ist fehlgeschlagen.</p>
            )}
            <Dialog.Close />
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Root>
    )
  }
  return (
    <ExamDialogContent
      semesterId={semesterId}
      subjectId={subjectId}
      exams={readyState.exams}
      refreshFailed={refreshFailed}
      retryError={retryError}
      onRetry={retry}
      canSave={!loading && !loadFailed}
    />
  )
}

const ExamDialogContent = ({
  semesterId,
  subjectId,
  exams,
  refreshFailed,
  retryError,
  onRetry,
  canSave,
}: {
  semesterId: Semester['id']
  subjectId: Subject['id']
  exams: ExamWithSubjects[]
  refreshFailed: boolean
  retryError: boolean
  onRetry: () => Promise<void>
  canSave: boolean
}) => {
  const highlightedStudentId = useExamDialog((s) => s.props?.studentId)
  const activeSchoolYear = useActiveSchoolYear()
  const semestersOfSchoolYear = useSemestersOfSchoolYear(semesterId)
  const students = useCourseStudents()
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const saveInProgress = useRef(false)
  const pendingUpdates = useRef(
    new Map<StudentExamOutput['studentId'], PendingExamUpdate>()
  )

  const form = useAppForm({
    defaultValues: {
      grades: students.map((student) =>
        getDefaultExamRow(student, exams, subjectId)
      ),
    } satisfies StudentSubjectSemestersFormFields as StudentSubjectSemestersFormFields,
    onSubmit: async ({ value }) => {
      const changed = value.grades.filter((row) => row.dirty)
      if (changed.some((row) => !row.graduationType)) {
        setError(
          'Bitte für jeden bearbeiteten Schüler einen Abschluss auswählen.'
        )
        throw new Error('Abschluss fehlt')
      }

      const now = new Date().toISOString()
      const updates = changed.map((row) =>
        getExamUpdate(
          row,
          exams,
          semesterId,
          activeSchoolYear.schoolYearId,
          subjectId,
          pendingUpdates.current.get(row.studentId),
          now
        )
      )
      if (updates.length) {
        updates.forEach((update) => {
          pendingUpdates.current.set(update.exam.studentId, update)
        })

        try {
          const examTx = await createStudentExamTransaction()
            .mutate(() => {
              updates.forEach(({ exam }) => {
                if (studentExamCollection.has(exam.id)) {
                  studentExamCollection.update(exam.id, (draft) => {
                    Object.assign(draft, exam)
                  })
                } else {
                  studentExamCollection.insert(exam)
                }
              })
            })
            .commit()
          await examTx.when('settled')

          const subjectTx = await createStudentExamSubjectTransaction()
            .mutate(() => {
              updates.forEach(({ subject }) => {
                if (studentExamSubjectCollection.has(subject.id)) {
                  studentExamSubjectCollection.update(subject.id, (draft) => {
                    Object.assign(draft, subject)
                  })
                } else {
                  studentExamSubjectCollection.insert(subject)
                }
              })
            })
            .commit()
          await subjectTx.when('settled')

          const componentTx = await createStudentExamComponentTransaction()
            .mutate(() => {
              updates
                .flatMap((update) => update.components)
                .forEach((component) => {
                  if (studentExamComponentCollection.has(component.id)) {
                    studentExamComponentCollection.update(
                      component.id,
                      (draft) => {
                        Object.assign(draft, component)
                      }
                    )
                  } else {
                    studentExamComponentCollection.insert(component)
                  }
                })
            })
            .commit()
          await componentTx.when('settled')
        } catch (cause) {
          const detail = cause instanceof Error ? ` ${cause.message}` : ''
          let refreshMessage = ''
          try {
            await Promise.all(
              [
                'studentExams',
                'studentExamSubjects',
                'studentExamComponents',
              ].map((key) =>
                queryClient.invalidateQueries({
                  queryKey: [key],
                  refetchType: 'none',
                })
              )
            )
            await Promise.all([
              studentExamCollection.utils.refetch({ throwOnError: true }),
              studentExamSubjectCollection.utils.refetch({
                throwOnError: true,
              }),
              studentExamComponentCollection.utils.refetch({
                throwOnError: true,
              }),
            ])
          } catch {
            refreshMessage = ' Der aktuelle Stand konnte nicht geladen werden.'
          }
          throw new Error(
            `Die Änderungen konnten nicht vollständig gespeichert werden. Einige Daten wurden möglicherweise bereits gespeichert.${refreshMessage}${detail}`,
            { cause }
          )
        }
        updates.forEach((update) => {
          pendingUpdates.current.delete(update.exam.studentId)
        })
      }
      form.reset({
        grades: value.grades.map((row) => ({
          ...row,
          dirty: false,
          examId:
            updates.find((update) => update.exam.studentId === row.studentId)
              ?.exam.id ?? row.examId,
        })),
      })
      setError(null)
    },
  })

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)
  const closeDialog = () => useExamDialog.setState({ isOpen: false, props: {} })
  const save = async (close: boolean) => {
    if (saveInProgress.current) {
      setError('Die Prüfungsdaten werden bereits gespeichert.')
      return
    }
    if (!canSave) {
      setError(
        'Die Prüfungsdaten werden noch geladen oder konnten nicht aktualisiert werden.'
      )
      return
    }
    if (
      form.state.values.grades.some((row) => row.dirty && !row.graduationType)
    ) {
      setError(
        'Bitte für jeden bearbeiteten Schüler einen Abschluss auswählen.'
      )
      return
    }
    saveInProgress.current = true
    setIsSaving(true)
    try {
      await form.handleSubmit()
      if (close && form.state.isSubmitSuccessful) {
        closeDialog()
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Die Prüfungen konnten nicht gespeichert werden.'
      )
    } finally {
      saveInProgress.current = false
      setIsSaving(false)
    }
  }
  const handleAutoFocus = useCallback(() => {
    if (!highlightedStudentId) {
      return
    }
    const element = document.getElementById(
      createGradeSelectorId(highlightedStudentId)
    )
    element?.focus()
    element?.scrollIntoView()
  }, [highlightedStudentId])

  return (
    <Dialog.Root
      isOpen
      onOpenChange={(open) => {
        if (!open && saveInProgress.current) {
          setError('Die Prüfungsdaten werden noch gespeichert.')
          return
        }
        if (!open && hasChanges) {
          showAlertDialog({
            description: 'Möchten Sie die Änderungen wirklich verwerfen?',
            onConfirm: () => save(true),
            onDiscard: closeDialog,
            title: 'Änderungen verwerfen?',
          })
        } else if (!open) {
          closeDialog()
        }
      }}
    >
      <Dialog.Overlay>
        <Dialog.Content
          size="full"
          className="w-auto"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            handleAutoFocus()
          }}
        >
          <FormWrapper.Root className="h-full overflow-hidden">
            <FormWrapper.Header className="space-y-4 p-4">
              <Header.Root>
                <Header.Row>
                  <Header.Items>
                    <div>
                      <Breadcrumbs.Root className="text-gray-500">
                        <Breadcrumbs.Item>
                          <Breadcrumbs.ItemText>
                            {createSchoolYearDisplayName(
                              activeSchoolYear.schoolYearId,
                              semestersOfSchoolYear
                            )}
                          </Breadcrumbs.ItemText>
                        </Breadcrumbs.Item>
                        <Breadcrumbs.Item>
                          <Breadcrumbs.Icon />
                        </Breadcrumbs.Item>
                      </Breadcrumbs.Root>
                      <Header.Title>
                        <Dialog.Title>Abschlussnoten</Dialog.Title>
                        <Dialog.Description className="sr-only">
                          Hier können Sie die Prüfungs- und Abschlussnoten für
                          die Schüler festlegen.
                        </Dialog.Description>
                      </Header.Title>
                    </div>
                  </Header.Items>
                  <Header.Items>
                    <Dialog.Close />
                  </Header.Items>
                </Header.Row>
              </Header.Root>
            </FormWrapper.Header>
            <FormWrapper.Content>
              {error && (
                <p role="alert" className="px-4 text-red-600">
                  {error}
                </p>
              )}
              {refreshFailed && (
                <div role="alert" className="px-4 text-red-600">
                  <p>
                    Die Prüfungen konnten nicht aktualisiert werden. Die
                    angezeigten Daten können veraltet sein.
                  </p>
                  <button type="button" onClick={onRetry}>
                    Erneut versuchen
                  </button>
                  {retryError && (
                    <p>Der erneute Ladeversuch ist fehlgeschlagen.</p>
                  )}
                </div>
              )}
              <fieldset disabled={isSaving} className="min-w-0">
                <ExamGradeTable
                  form={form}
                  fields={{ grades: 'grades' }}
                  lastSemesterId={semesterId}
                  subjectId={subjectId}
                  exams={exams}
                />
              </fieldset>
            </FormWrapper.Content>
          </FormWrapper.Root>
          <FormWrapper.Footer
            hasChanges={hasChanges}
            onSave={save}
            onDiscard={async () => {
              if (saveInProgress.current) {
                setError('Die Prüfungsdaten werden noch gespeichert.')
                return
              }
              form.reset()
              setError(
                pendingUpdates.current.size
                  ? 'Bereits gespeicherte Teiländerungen bleiben erhalten. Bitte öffnen Sie den Dialog erneut, um die aktuellen Daten zu laden.'
                  : null
              )
            }}
          />
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
