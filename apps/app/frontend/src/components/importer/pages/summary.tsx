import { Button } from '@repo/ui/components/button.js'
import { showToast } from '@repo/ui/components/toaster.js'
import { useMutation } from '@tanstack/react-query'
import type { FC } from 'react'
import { PiArrowBendDownRight, PiCheckBold } from 'react-icons/pi'
import { partition } from 'remeda'
import { shallow } from 'zustand/shallow'
import { trpc } from '@/api/adapters/trpc.js'
import { queryClient } from '@/provider/query.js'
import { Heading } from '../parts/header.jsx'
import {
  useImporterStore,
  useRawImporterStore,
  useResetImporterStore,
} from '../store/store.jsx'

export type ImporterSummaryProps = {
  children?: React.ReactNode
  onClose: () => void
}

interface SummaryData {
  excludeCount: number
  includeCount: number
  duplicateCount: number
  newCount: number
}

const Item: FC<{
  title: string
  summary: SummaryData
}> = ({ title, summary }) => {
  return (
    <div className="flex gap-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="pt-1">
        <div className="shrink-0 rounded-full bg-green-500 p-1 text-sm">
          <PiCheckBold className="text-white" />
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="font-medium">{title}</div>
          <div className="font-medium">{summary.includeCount}</div>
        </div>
        <div>
          <div className="flex justify-between text-gray-500">
            <div className="flex items-center gap-2">
              <PiArrowBendDownRight /> neu
            </div>
            <div>{summary.newCount}</div>
          </div>
          <div className="flex justify-between text-gray-500">
            <div className="flex items-center gap-2">
              <PiArrowBendDownRight /> Duplikate
            </div>
            <div>{summary.duplicateCount}</div>
          </div>
          <div className="flex justify-between text-gray-500">
            <div className="flex items-center gap-2">
              <PiArrowBendDownRight /> ignoriert
            </div>
            <div>{summary.excludeCount}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const calculateSummary = (
  items: Array<{
    includeInImport: boolean
    includeInExport: boolean
    targetId: string | null
  }>
): SummaryData => {
  const includedInImportItems = items.filter((t) => t.includeInImport)

  const [includedItems, excludedItems] = partition(
    includedInImportItems,
    (t) => t.includeInExport === true
  )

  const duplicateCount = includedInImportItems.filter(
    (t) => t.includeInExport && t.targetId
  ).length

  const includeCount = includedItems.length

  return {
    duplicateCount,
    excludeCount: excludedItems.length,
    includeCount,
    newCount: includeCount - duplicateCount,
  }
}

export const Summary: FC<ImporterSummaryProps> = ({ onClose }) => {
  const resetImporterStore = useResetImporterStore()
  const rawStore = useRawImporterStore()
  const summary = useImporterStore((state) => {
    const teachers = state.getTeachers()
    const classGroups = state.getClassGroups()
    const students = state.getStudents()
    const teachingGroups = state.getTeachingGroups()
    const subjectItemTeachers = state.getSubjectTeachers()

    return {
      classGroups: {
        included: state.entities.classGroups.includeInExport,
        summary: calculateSummary(classGroups),
        title: 'Klassen',
      },
      students: {
        included: state.entities.students.includeInExport,
        summary: calculateSummary(students),
        title: 'Schüler',
      },
      subjectItemTeachers: {
        included: state.entities.courseSemesters.includeInExport,
        summary: calculateSummary(subjectItemTeachers),
        title: 'Fachlehrer Zuordnungen',
      },
      teachers: {
        included: state.entities.teachers.includeInExport,
        summary: calculateSummary(teachers),
        title: 'Lehrer',
      },
      teachingGroups: {
        included: state.entities.teachingGroups.includeInExport,
        summary: calculateSummary(teachingGroups),
        title: 'Kursgruppen',
      },
    }
  }, shallow)

  const importMutation = useMutation({
    mutationFn: async () => {
      const data = rawStore.getState().getImportDataFromStore()

      await trpc.importer.performImport.mutate(data)
    },
    onError: (error) => {
      showToast({
        description: error.message,
        title: 'Import fehlgeschlagen',
        type: 'error',
      })
    },
    onSuccess: async () => {
      const importedTeacherCount = summary.teachers.summary.includeCount
      const importedStudentCount = summary.students.summary.includeCount
      const importedClassGroupCount = summary.classGroups.summary.includeCount
      const importedTeachingGroupCount =
        summary.teachingGroups.summary.includeCount
      const importedSubjectTeacherAssignmentCount =
        summary.subjectItemTeachers.summary.includeCount

      // invalidate all queries to ensure the UI is up to date with the newly imported data
      await queryClient.invalidateQueries()
      onClose()
      showToast({
        description: (
          <>
            Die folgenden Daten wurden erfolgreich importiert:
            <ul className="mt-2 [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-brand-500">
              {importedTeacherCount > 0 && (
                <li>
                  <mark>{importedTeacherCount}</mark> Lehrer
                </li>
              )}
              {importedStudentCount > 0 && (
                <li>
                  <mark>{importedStudentCount}</mark> Schüler
                </li>
              )}
              {importedClassGroupCount > 0 && (
                <li>
                  <mark>{importedClassGroupCount}</mark> Klassen
                </li>
              )}
              {importedTeachingGroupCount > 0 && (
                <li>
                  <mark>{importedTeachingGroupCount}</mark> Kursgruppen
                </li>
              )}
              {importedSubjectTeacherAssignmentCount > 0 && (
                <li>
                  <mark>{importedSubjectTeacherAssignmentCount}</mark>{' '}
                  Fachlehrer Zuordnungen
                </li>
              )}
            </ul>
          </>
        ),
        title: 'Import erfolgreich',
        type: 'success',
      })

      resetImporterStore()
    },
  })

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Zusammenfassung</Heading.Title>
            <Heading.Description>
              Überprüfe und bestätige deine Auswahl.
            </Heading.Description>
          </div>
        </Heading.Items>
      </Heading.Root>

      <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-10">
        <Item {...summary.teachers} />
        <Item {...summary.students} />
        <Item {...summary.classGroups} />
        <Item {...summary.teachingGroups} />
        <Item {...summary.subjectItemTeachers} />
      </div>

      <div className="mt-10 flex justify-end">
        <Button
          onClick={async () => {
            await importMutation.mutateAsync()
          }}
          disabled={importMutation.isPending}
        >
          Importieren
        </Button>
      </div>
    </>
  )
}
