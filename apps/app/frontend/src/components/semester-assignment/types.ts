import type { Semester } from '@repo/api/library/entites/semester/semester.js'

export interface SemesterPickerValue<Id> {
  id: Id
  isNew: boolean
  semesterIds: Semester['id'][]
}
