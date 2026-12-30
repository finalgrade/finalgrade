import { CountryCodeSchema, NameSchema, SalutationSchema } from '@repo/utils'
import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SubjectCategorySchema } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { SubjectAreaSchema } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import { FontIdSchema } from '#api/library/entites/font/font-id.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { GermanStateSchema } from '#api/library/entites/settings/german-states.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSubjectSemesterIdSchema } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { OptionIdSchema } from '#api/library/entites/templates/options/option-id.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

// convenient data for Documents
// can include some calculated fields

export const SemesterDataV1 = z.object({
  absence: z.object({
    semesterExcused: z.number().nullable(),
    semesterUnexcused: z.number().nullable(),
    total: z.number().nullable(),
    totalExcused: z.number().nullable(),
    totalUnexcused: z.number().nullable(),
  }),
  classGroup: z
    .object({
      classGroupTeachers: z.array(
        z.object({
          firstName: NameSchema,
          id: TeacherIdSchema,
          lastName: NameSchema,
          salutation: SalutationSchema,
        })
      ),
      displayName: NameSchema,
      gradeLevel: GradeLevelSchema,
      id: ClassGroupIdSchema,
      index: z.number(),
    })
    .nullable(),
  comments: z.object({
    performance: z.string(),
    student: z.string(),
  }),
  curriculumItems: z
    .object({
      category: SubjectCategorySchema,
      description: z.string(),
      displayName: NameSchema,
      id: CurriculumItemIdSchema,
      isMandatory: z.boolean(),
      subject: z
        .object({
          achievementLevel: z.enum(['basic', 'extended']).nullable(),
          assessments: z.array(
            z.object({
              displayName: NameSchema,
              grade: z
                .discriminatedUnion('type', [
                  z.object({
                    suffix: z.enum(['+', '-']).nullable(),
                    type: z.literal('REGULAR'),
                    value: z.string(),
                  }),
                  z.object({
                    type: z.literal('NOT_PARTICIPATED'),
                  }),
                  z.object({
                    type: z.literal('EXEMPTED'),
                  }),
                ])
                .nullable(),
              id: AssessmentIdSchema,
            })
          ),
          bilingual: z.enum(['en', 'es', 'fr', 'pl', 'ru', 'sv']).nullable(),
          description: z.string(),
          displayName: NameSchema,
          enabledAchievementLevel: z.boolean(),
          excluded: z.boolean(),
          id: SubjectIdSchema,
          isCancelled: z.boolean(),
          isEpochal: z.boolean(),
          isEpochalActive: z.boolean(),
          reportGrade: z.object({
            type: z.enum(['REGULAR', 'NOT_ASSESSABLE']),
            value: z.string(),
          }),
        })
        .nullable(),
      subjectArea: z.object({
        displayName: NameSchema,
        name: SubjectAreaSchema,
      }),
    })
    .array(),
  dateOfClassConferenceDecision: IsoDateSchema.nullable(),
  dateOfIssue: IsoDateSchema.nullable(),
  educationTrack: z.enum([
    'PRIMARY',
    'LOWER_SECONDARY',
    'INTERMEDIATE_SECONDARY',
    'GYMNASIAL',
  ]),
  excludedStudentSubjectSemesters: StudentSubjectSemesterIdSchema.array(),
  fontSlots: z.array(
    z.object({
      fontId: FontIdSchema,
      fontVarNames: z.array(z.string()),
    })
  ),
  hasPromotionRisk: z.boolean().nullable(),
  isPromoted: z.boolean().nullable(),
  narrativeEvaluation: z.string(),
  school: z.object({
    abiturExamCommitteeChair: z.string(),
    address: z.object({
      city: NameSchema,
      country: NameSchema,
      postalCode: z.string(),
      state: GermanStateSchema,
      stateDisplayName: NameSchema,
      street: NameSchema,
    }),
    displayName: NameSchema,
    educationTracks: z
      .enum([
        'PRIMARY',
        'LOWER_SECONDARY',
        'INTERMEDIATE_SECONDARY',
        'GYMNASIAL',
      ])
      .array(),
    principale: z.object({
      displayName: NameSchema,
      salutation: SalutationSchema,
    }),
    sec2Coordinator: z.object({
      displayName: NameSchema,
      salutation: SalutationSchema,
    }),
  }),
  semester: z.object({
    displayName: NameSchema,
    endDate: IsoDateSchema,
    id: SemesterIdSchema,
    index: z.number(),
    schoolYearDisplayName: NameSchema,
    schoolYearId: SchoolYearIdSchema,
    startDate: IsoDateSchema,
  }),
  semesterOptions: z.record(OptionIdSchema, z.unknown()),
  styleOptions: z.record(OptionIdSchema, z.unknown()),
})

export type SemesterDataV1 = z.infer<typeof SemesterDataV1>

export const DocumentDataV1Schema = z.object({
  activeSemester: SemesterDataV1.nullable(),
  semesters: z.array(SemesterDataV1),
  student: z.object({
    birthCountry: z.object({
      code: CountryCodeSchema.nullable(),
      displayName: NameSchema,
    }),
    birthDate: IsoDateSchema.nullable(),
    birthPlace: z.string(),
    firstName: NameSchema,
    firstNameShort: NameSchema,
    id: StudentIdSchema,
    lastName: NameSchema,
    nationality: z.object({
      code: CountryCodeSchema.nullable(),
      displayName: NameSchema,
    }),
  }),
  version: z.enum(['v1']),
})

export type DocumentDataV1 = z.infer<typeof DocumentDataV1Schema>
