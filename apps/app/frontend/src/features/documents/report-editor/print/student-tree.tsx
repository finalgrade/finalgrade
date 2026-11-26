import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import type { StudentOutput } from '@repo/api/library/services/student/dto/output.js'
import { CheckBox } from '@repo/ui/components/forms/inputs/checkbox.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Accordion } from 'radix-ui'
import { PiCaretDown } from 'react-icons/pi'
import { ICONS } from '@/lib/icons.js'

export const createAccordionItemId = (classGroupId: ClassGroup['id']) =>
  `print-dialog-class-group-${classGroupId}`

export type ClassGroupItem = { id: ClassGroup['id']; label: string }
export type StudentItem = StudentOutput & {
  reportFinalized: boolean
  classGroupId: ClassGroup['id']
}

interface ClassGroupStudentSelectorProps {
  students: StudentItem[]
  classGroups: ClassGroupItem[]
  defaultSelectedClassGroups?: ClassGroup['id'][]
  value: Student['id'][]
  onChange: (value: Student['id'][]) => void
}

const ClassGroupAccordionItem = ({
  classGroup,
  students,
  value,
  onChange,
}: {
  classGroup: ClassGroupItem
  students: StudentItem[]
  value: Student['id'][]
  onChange: (value: Student['id'][]) => void
}) => {
  const checkedCount = students.filter((s) => value.includes(s.id)).length
  const allChecked = students.length > 0 && checkedCount === students.length
  const partial = checkedCount > 0 && !allChecked

  const toggleGroup = (checked: boolean) => {
    const groupIds = new Set(students.map((s) => s.id))
    if (checked) {
      const added = students
        .filter((s) => !value.includes(s.id))
        .map((s) => s.id)
      onChange([...value, ...added])
    } else {
      onChange(value.filter((id) => !groupIds.has(id)))
    }
  }

  return (
    <Accordion.Item
      value={classGroup.id as string}
      id={createAccordionItemId(classGroup.id)}
    >
      <Accordion.Header className="flex items-center gap-2 p-4">
        <CheckBox
          isChecked={allChecked ? true : partial ? 'indeterminate' : false}
          onChange={toggleGroup}
        />
        <Accordion.Trigger className="group flex flex-1 cursor-pointer items-center justify-between gap-2 text-sm font-medium text-gray-800 select-none [&[data-state=open]>svg]:rotate-180">
          {classGroup.label}
          <div className="flex items-center gap-2">
            <span className="text-gray-500">{checkedCount}</span>/
            <span>{students.length}</span>
            <PiCaretDown className="shrink-0 text-gray-400 transition-transform group-data-[state=open]:rotate-180" />
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="py-2 pl-7 data-[state=closed]:hidden">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 px-3 pb-3 sm:grid-cols-3 lg:grid-cols-4">
          {students.map((student) => {
            const disabled = !student.reportFinalized

            return (
              <label
                key={student.id}
                htmlFor={`student-cb-${student.id}`}
                className={tw(
                  'flex cursor-pointer items-center gap-2 text-sm text-gray-600',
                  disabled && 'text-gray-400'
                )}
              >
                <CheckBox
                  id={`student-cb-${student.id}`}
                  isChecked={value.includes(student.id)}
                  onChange={(checked) => {
                    if (checked) {
                      onChange([...value, student.id])
                    } else {
                      onChange(value.filter((id) => id !== student.id))
                    }
                  }}
                  disabled={disabled}
                />
                <span className="truncate">
                  {shortenHumanFirstName(student.firstName)}{' '}
                  {shortenHumanLastName(student.lastName)}
                </span>

                <div>
                  {student.reportFinalized ? (
                    <ICONS.lockClosed />
                  ) : (
                    <ICONS.lockOpen />
                  )}
                </div>
              </label>
            )
          })}
        </div>
      </Accordion.Content>
    </Accordion.Item>
  )
}

export const ClassGroupStudentSelector = ({
  students,
  classGroups,
  defaultSelectedClassGroups,
  value,
  onChange,
}: ClassGroupStudentSelectorProps) => (
  <Accordion.Root
    type="multiple"
    value={defaultSelectedClassGroups as string[] | undefined}
    className="divide-y divide-gray-100"
  >
    {classGroups.map((cg) => (
      <ClassGroupAccordionItem
        key={cg.id}
        classGroup={cg}
        students={students.filter((s) => s.classGroupId === cg.id)}
        value={value}
        onChange={onChange}
      />
    ))}
  </Accordion.Root>
)
