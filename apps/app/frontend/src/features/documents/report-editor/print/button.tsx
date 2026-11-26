import type { Student } from '@repo/api/library/entites/student/student.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import { useNavigate } from '@tanstack/react-router'
import { PiPrinter } from 'react-icons/pi'
import { PopoverButton } from '@/components/popover-button.js'
import {
  useClassGroup,
  useDocumentPageParams,
  useStudent,
  useStudents,
} from '../hooks.js'
import { printStudents } from './action.js'

export const PrintButton = () => {
  const navigate = useNavigate({
    from: '/documents',
  })

  const { studentId, templateName, semesterId, classGroupId } =
    useDocumentPageParams()
  const { data: student } = useStudent(studentId)
  const { data: students } = useStudents({
    classGroupId,
    semesterId,
  })
  const { data: classGroup } = useClassGroup()

  const studentFirstName = shortenHumanFirstName(
    student?.student.firstName ?? ''
  )
  const studentLastName = shortenHumanLastName(student?.student.lastName ?? '')

  const handlePrint = (studentIds: Student['id'][]) => {
    return printStudents({
      semesterId,
      studentIds,
      templateName,
    })
  }

  const openPrintDialog = () => {
    navigate({
      replace: true,
      search: (prev) => ({ ...prev, printDialogIsOpen: true }),
    })
  }

  const classGroupDisplayName =
    classGroup &&
    createClassGroupDisplayName({
      gradeLevel: classGroup.gradeLevel,
      index: classGroup.index,
    })

  return (
    <PopoverButton.Root>
      <PopoverButton.Left label="Drucken" onClick={() => openPrintDialog()}>
        <PiPrinter /> drucken
      </PopoverButton.Left>
      <PopoverButton.Right />
      <PopoverButton.Items>
        <PopoverButton.Item onClick={() => handlePrint([studentId])}>
          {studentFirstName} {studentLastName}
        </PopoverButton.Item>
        <PopoverButton.Item
          onClick={() => handlePrint(students?.map((s) => s.student.id) ?? [])}
        >
          Klasse {classGroupDisplayName}
        </PopoverButton.Item>
        <PopoverButton.Item
          onClick={() => {
            openPrintDialog()
          }}
        >
          mehrere
        </PopoverButton.Item>
      </PopoverButton.Items>
    </PopoverButton.Root>
  )
}
