import z from 'zod'
import { CalculationSettingIdSchema } from '#api/library/entites/calculation-settings/calculation-settings.js'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { BilingualSchema } from '#api/library/entites/subject-semester/bilingual.js'
import { CalculationScopeSchema } from '#api/library/entites/subject-semester/subject-semester.js'
import { SubjectSemesterIdSchema } from '#api/library/entites/subject-semester/subject-semester-id.js'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'

export const SubjectSemesterOutputSchema = z.object({
  active: z.boolean(),
  bilingual: BilingualSchema,
  calculationScope: CalculationScopeSchema,
  calculationSettingsId: CalculationSettingIdSchema.nullable(),
  curriculumItemId: CurriculumItemIdSchema,
  educationTrack: EducationTrackSchema,
  examEnabled: z.boolean(),
  graded: z.boolean(),
  gradeLevel: GradeLevelSchema,
  id: SubjectSemesterIdSchema,
  reportComment: DocumentTextSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  subjectId: SubjectIdSchema,
})

export type SubjectSemesterOutput = z.infer<typeof SubjectSemesterOutputSchema>
