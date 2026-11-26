import type {
  DocumentDataV1 as OriginalDocumentData,
  SemesterDataV1 as OriginalSemesterData,
} from '@repo/api/library/contracts/document-data/v1/document-data-schema.js'

type Options = Record<any, any>

type SemesterData<
  O extends Options = Options,
  S extends Options = Options,
> = OriginalSemesterData & {
  semesterOptions: O
  styleOptions: S
}

export interface DocumentDataGenerics {
  styleOptions: Options
  semesterOptions: Options
}

export type DocumentData<G extends DocumentDataGenerics> = Omit<
  OriginalDocumentData,
  'styleOptions' | 'semesterOptions'
> & {
  activeSemester: SemesterData<G['semesterOptions'], G['styleOptions']>
  semesters: SemesterData<G['semesterOptions'], G['styleOptions']>[]
}
