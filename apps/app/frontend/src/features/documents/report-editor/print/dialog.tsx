import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { Button } from '@repo/ui/components/button.js'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Panel } from '@repo/ui/components/panel.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { PiCaretDown, PiCheckCircle, PiX, PiXCircle } from 'react-icons/pi'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { templateCollection } from '@/api/db/template.js'
import { useActiveSchoolYear, useClassGroups } from '@/api/queries.js'
import { Header } from '@/components/header.jsx'
import { hasReportFinalized } from '../fields/report-lock-button.jsx'
import { useDocumentPageParams } from '../hooks.js'
import { NavSelect } from '../nav-select.js'
import { printStudents } from './action.js'
import {
  type ClassGroupItem,
  ClassGroupStudentSelector,
  createAccordionItemId,
  type StudentItem,
} from './student-tree.js'

const PrintDialogInner = ({ onClose }: { onClose: () => void }) => {
  const { semesterId, templateName, classGroupId } = useDocumentPageParams()

  const activeSchoolYear = useActiveSchoolYear()

  const navigate = useNavigate({ from: '/documents' })

  const { data: classGroups = [] } = useClassGroups()

  const { data: allStudents } = useLiveQuery({
    query: (q) => {
      if (!semesterId) {
        return undefined
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin(
          { student: studentCollection },
          ({ student, studentSemester }) =>
            eq(studentSemester.studentId, student.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.semesterId, semesterId),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .orderBy(({ student }) => student.lastName, 'asc')
    },
  })

  const { data: templates = [] } = useLiveQuery({
    query: (q) => {
      return q
        .from({ t: templateCollection })
        .where(({ t }) =>
          and(
            eq(t.schoolYearId, activeSchoolYear.schoolYearId),
            eq(t.isVisible, true),
            eq(t.semesterId, semesterId)
          )
        )
        .orderBy(({ t }) => t.displayName, 'asc')
    },
  })

  const currentTemplate = templates.find((t) => t.name === templateName)

  const classGroupItems = useMemo<ClassGroupItem[]>(
    () =>
      classGroups.map((classGroup) => ({
        id: classGroup.id,
        label: createClassGroupDisplayName({
          gradeLevel: classGroup.gradeLevel,
          index: classGroup.index,
        }),
      })),
    [classGroups]
  )

  const studentItems = useMemo<StudentItem[]>(
    () =>
      (allStudents ?? []).flatMap(({ student, studentSemester }) => {
        if (!studentSemester.classGroupId) {
          return []
        }
        return [
          {
            ...student,
            classGroupId: studentSemester.classGroupId,
            reportFinalized:
              hasReportFinalized(studentSemester.config.lockedAt) ||
              studentSemester.config.lockedByAdmin,
          },
        ]
      }),
    [allStudents]
  )

  const classGroupIdSet = useMemo(
    () => new Set(classGroups.map((classGroup) => classGroup.id as string)),
    [classGroups]
  )

  // Component only mounts when dialog opens — initializer runs once with current data
  const [checkedValue, setCheckedValue] = useState<Student['id'][]>(() => {
    if (!classGroupId) {
      return []
    }
    return studentItems
      .filter((s) => s.classGroupId === classGroupId)
      .filter(
        (s) => s.reportFinalized // include only students with finalized reports
      )
      .map((s) => s.id)
  })

  const handleTemplateChange = (name: string) => {
    navigate({
      replace: true,
      search: (prev) => ({ ...prev, templateName: name as Template['name'] }),
    })
  }

  const selectedStudentIds = checkedValue.filter(
    (id) => !classGroupIdSet.has(id)
  )

  useEffect(() => {
    if (!classGroupId) {
      return
    }
    const itemId = createAccordionItemId(classGroupId)
    document
      .getElementById(itemId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [classGroupId])

  const handlePrint = async () => {
    await printStudents({
      semesterId,
      studentIds: selectedStudentIds as Student['id'][],
      templateName,
    })
    onClose()
  }

  return (
    <Panel.Root className="h-full">
      <Panel.Header className="border-b border-gray-200 px-4 py-3">
        <Header.Root>
          <Header.Row>
            <Header.Items>
              <div>
                <Dialog.Title asChild>
                  <Header.Title>Drucken</Header.Title>
                </Dialog.Title>
                <Dialog.Description className="sr-only text-gray-500 md:not-sr-only">
                  Wähle die Schüler aus, deren Zeugnis du drucken möchtest.
                </Dialog.Description>
              </div>
            </Header.Items>
            <Header.Items>
              <IconButton
                label="alle abwählen"
                onClick={() => {
                  setCheckedValue([])
                }}
              >
                <PiXCircle />
              </IconButton>
              <IconButton
                label="alle auswählen"
                onClick={() => {
                  const allIds = studentItems
                    .filter((s) => s.reportFinalized)
                    .map((s) => s.id)
                  setCheckedValue(allIds)
                }}
              >
                <PiCheckCircle />
              </IconButton>

              <NavSelect.Root
                onChange={handleTemplateChange}
                value={templateName}
              >
                <NavSelect.Trigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-sm px-2 py-1 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {currentTemplate?.displayName ?? '—'}
                    <PiCaretDown className="text-gray-400" />
                  </button>
                </NavSelect.Trigger>
                <NavSelect.Content>
                  {templates.map((t) => (
                    <NavSelect.Item key={t.id} value={t.name}>
                      {t.displayName}
                    </NavSelect.Item>
                  ))}
                </NavSelect.Content>
              </NavSelect.Root>

              <IconButton
                label="Schließen"
                onClick={() => {
                  onClose()
                }}
              >
                <PiX />
              </IconButton>
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Panel.Header>
      <Panel.Content>
        <ClassGroupStudentSelector
          students={studentItems}
          classGroups={classGroupItems}
          defaultSelectedClassGroups={classGroupId ? [classGroupId] : []}
          value={checkedValue}
          onChange={setCheckedValue}
        />
      </Panel.Content>
      <Panel.Footer className="flex justify-end gap-2 border-t border-gray-200 px-4 py-3">
        <Button
          variant="primary"
          disabled={selectedStudentIds.length === 0}
          onClick={handlePrint}
        >
          {selectedStudentIds.length} Schüler drucken
        </Button>
      </Panel.Footer>
    </Panel.Root>
  )
}

export const PrintDialog = () => {
  const { printDialogIsOpen } = useDocumentPageParams()
  const navigate = useNavigate({ from: '/documents' })

  const closeDialog = () => {
    navigate({
      replace: true,
      search: (prev) => ({ ...prev, printDialogIsOpen: false }),
    })
  }

  return (
    <Dialog.Root
      isOpen={printDialogIsOpen}
      onOpenChange={(isOpen) => {
        navigate({
          replace: true,
          search: (prev) => ({ ...prev, printDialogIsOpen: isOpen }),
        })
      }}
    >
      <Dialog.Overlay>
        <Dialog.Content size="large">
          {printDialogIsOpen && <PrintDialogInner onClose={closeDialog} />}
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
