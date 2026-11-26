import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { TagSelector } from '@repo/ui/components/forms/inputs/tag-selector/index.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Toggle } from 'radix-ui'
import { type FC, useState } from 'react'
import { PiLinkBold } from 'react-icons/pi'

export interface TeacherPickerBaseValue {
  semesterId: Semester['id']
  teacherId: Teacher['id']
}

export interface TeacherValue {
  id: Teacher['id']
  firstName: string
  lastName: string
  subjectIds: Subject['id'][]
}

export interface TeacherPickerBaseProps {
  teachers: TeacherValue[]
  subjectId: Subject['id']
  semesters: Array<{ id: Semester['id']; index: number }>
  defaultSelectedTeachers: TeacherPickerBaseValue[]
  value: TeacherPickerBaseValue[]
  onAdd?: (data: TeacherPickerBaseValue[]) => void
  onRemove?: (data: TeacherPickerBaseValue[]) => void
  onChange?: (data: TeacherPickerBaseValue[]) => void
}

export const TeacherSubjectBasePicker: FC<TeacherPickerBaseProps> = ({
  subjectId,
  semesters,
  defaultSelectedTeachers,
  onAdd,
  onRemove,
  onChange,
  value,
  teachers,
}) => {
  const [semesterMode, setSemesterMode] = useState<'all' | 'single'>('all')

  const selectedTeachers = value

  const effectiveTeachers =
    selectedTeachers.length > 0 ? selectedTeachers : defaultSelectedTeachers

  const teacherOptions = teachers.map((t) => {
    const label = `${t.firstName} ${t.lastName}`
    return { label, value: String(t.id) }
  })

  const teacherOfSubject = teachers.filter((t) =>
    t.subjectIds.includes(subjectId)
  )

  const allModeValues = Array.from(
    new Set(effectiveTeachers.map((t) => t.teacherId))
  )

  const perSemesterMap = new Map<string, Set<string>>()
  for (const s of semesters) {
    perSemesterMap.set(s.id, new Set<string>())
  }
  for (const t of effectiveTeachers) {
    if (!perSemesterMap.has(t.semesterId)) {
      perSemesterMap.set(t.semesterId, new Set<string>())
    }
    perSemesterMap.get(t.semesterId)?.add(t.teacherId)
  }

  const dispatchChanges = (nextValues: TeacherPickerBaseValue[]) => {
    const key = (v: TeacherPickerBaseValue) => `${v.semesterId}:${v.teacherId}`
    const currentSet = new Set(effectiveTeachers.map(key))
    const nextSet = new Set(nextValues.map(key))

    const added = nextValues.filter((v) => !currentSet.has(key(v)))
    const removed = effectiveTeachers.filter((v) => !nextSet.has(key(v)))

    if (added.length > 0) {
      onAdd?.(added)
    }
    if (removed.length > 0) {
      onRemove?.(removed)
    }
    onChange?.(nextValues)
  }

  const persistAll = (teacherIds: Teacher['id'][]) => {
    const next: TeacherPickerBaseValue[] = []
    for (const s of semesters) {
      for (const tid of teacherIds) {
        next.push({ semesterId: s.id, teacherId: tid })
      }
    }
    dispatchChanges(next)
  }

  const persistSingle = (
    semesterId: Semester['id'],
    teacherIds: Teacher['id'][]
  ) => {
    const current =
      selectedTeachers.length > 0 ? selectedTeachers : defaultSelectedTeachers

    const map = new Map<Semester['id'], Set<Teacher['id']>>()
    for (const s of semesters) {
      map.set(s.id, new Set<Teacher['id']>())
    }
    for (const t of current) {
      if (!map.has(t.semesterId)) {
        map.set(t.semesterId, new Set<Teacher['id']>())
      }
      map.get(t.semesterId)?.add(t.teacherId)
    }
    map.set(semesterId, new Set(teacherIds))

    const next: TeacherPickerBaseValue[] = []
    for (const s of semesters) {
      for (const tid of map.get(s.id) ?? []) {
        next.push({ semesterId: s.id, teacherId: tid })
      }
    }
    dispatchChanges(next)
  }

  return (
    <div className={tw('flex w-full gap-2 p-1 text-left')}>
      <div className="">
        <Toggle.Root
          pressed={semesterMode === 'single'}
          onPressedChange={(isPressed) =>
            setSemesterMode(isPressed ? 'single' : 'all')
          }
          className={tw(
            'inline-flex cursor-pointer items-center rounded-sm border border-gray-300 bg-gray-100 p-1 tracking-wide transition-colors',
            'data-[state=on]:border-brand-500 data-[state=on]:bg-brand-500 data-[state=on]:text-white'
          )}
        >
          <PiLinkBold />
        </Toggle.Root>
      </div>

      <div>
        {semesterMode === 'all' ? (
          <TagSelector
            options={teacherOptions}
            pinnedOptions={teacherOfSubject.map((t) => String(t.id))}
            value={allModeValues}
            onChange={(vals) => persistAll(vals as Teacher['id'][])}
            placeholder="Lehrer auswählen..."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {semesters.map((sem) => (
              <div key={sem.id}>
                <div className="mb-1 text-xs font-medium text-gray-600">
                  {sem.index + 1}. Semester
                </div>
                <TagSelector
                  options={teacherOptions}
                  pinnedOptions={teacherOfSubject.map((t) => String(t.id))}
                  value={Array.from(perSemesterMap.get(sem.id) ?? [])}
                  onChange={(vals) =>
                    persistSingle(sem.id, vals as Teacher['id'][])
                  }
                  placeholder="Lehrer auswählen..."
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
