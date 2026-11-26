import { formOptions } from '@tanstack/react-form'

export interface SubjectFormValue {
  subjectId: string
  displayName: string
  deletedAt: number | null
  isNew: boolean
}

export interface CurriculumFormValue {
  displayName: string
  description: string
  subjects: SubjectFormValue[]
}

export const curriculumFormOpts = formOptions({
  defaultValues: {
    description: '',
    displayName: '',
    subjects: [],
  } satisfies CurriculumFormValue as CurriculumFormValue,
})
