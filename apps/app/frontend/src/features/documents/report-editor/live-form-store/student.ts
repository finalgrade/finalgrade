import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { create } from 'zustand'
import type { StudentReportFormFields } from '../student-detail/form.js'

export interface StudentLiveFormState {
  studentId: Student['id'] | null
  semesterId: Semester['id'] | null
  values: StudentReportFormFields | null
  setLiveValues: (input: {
    studentId: Student['id']
    semesterId: Semester['id']
    values: StudentReportFormFields
  }) => void
  clearLiveValues: () => void
}

export const useStudentLiveFormStore = create<StudentLiveFormState>((set) => ({
  clearLiveValues: () =>
    set({ semesterId: null, studentId: null, values: null }),
  semesterId: null,
  setLiveValues: ({ studentId, semesterId, values }) =>
    set({ semesterId, studentId, values }),
  studentId: null,
  values: null,
}))
