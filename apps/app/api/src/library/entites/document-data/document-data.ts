import { CountryCodeSchema, NameSchema, SalutationSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'
import { AssessmentIdSchema } from '../assessment/assessment.js'
import { ClassGroupIdSchema } from '../class-group/class-group.js'
import { CurriculumItemIdSchema } from '../curriculum-item/curriculum-item.js'
import { SubjectCategorySchema } from '../curriculum-item-semester/curriculum-item-semester.js'
import { SubjectAreaSchema } from '../curriculum-item-semester/subject-area.js'
import { GradeValueSchema } from '../grade/grade-value.js'
import { SchoolYearIdSchema } from '../semester/school-year-id.js'
import { SemesterIdSchema } from '../semester/semester.js'
import { EducationTrackSchema } from '../settings/education-tracks.js'
import { GermanStateSchema } from '../settings/german-states.js'
import { StudentIdSchema } from '../student/student.js'
import { ReportGradeTypeSchema } from '../student-subject-semester/final-grade-type.js'
import { AchievementLevelSchema } from '../student-subject-semester/student-subject-semester.js'
import { StudentSubjectSemesterIdSchema } from '../student-subject-semester/student-subject-semester-id.js'
import { SubjectIdSchema } from '../subject/subject.js'
import { BilingualSchema } from '../subject-semester/bilingual.js'
import { TeacherIdSchema } from '../teacher/teacher.js'
import { OptionDefinitionSchema } from '../templates/options/definitions/index.js'
import { OptionValueOverrideMapSchema } from '../templates/options/option-override.js'
import { ResolvedOptionValueMapSchema } from '../templates/options/option-value-map.js'
import { TemplateStylePresetIdentifierSchema } from '../templates/style-presets/custom-style-preset.js'
import { TemplateNameSchema } from '../templates/template.js'
import { DocumentTextSchema } from '../text-template/document-text.js'

// document data
// no derived fields here

export const SemesterData = z.object({
  absence: z.object({
    semesterExcused: z.number().nullable(),
    semesterUnexcused: z.number().nullable(),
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
      comments: z.object({
        performance: z.object({
          additionalComment: DocumentTextSchema,
          selectedTemplates: DocumentTextSchema.array(),
        }),
        student: z.object({
          additionalComment: DocumentTextSchema,
          selectedTemplates: DocumentTextSchema.array(),
        }),
      }),
      displayName: NameSchema,
      gradeLevel: GradeLevelSchema,
      id: ClassGroupIdSchema,
      index: z.number(),
      selectedStylePreset: TemplateStylePresetIdentifierSchema.nullable(),
      semesterOptions: ResolvedOptionValueMapSchema,
    })
    .nullable(),
  comments: z.object({
    performance: z.object({
      additionalComment: DocumentTextSchema,
      selectedTemplates: DocumentTextSchema.array(),
    }),
    student: z.object({
      additionalComment: DocumentTextSchema,
      selectedTemplates: DocumentTextSchema.array(),
    }),
  }),
  curriculumItems: z.array(
    z.object({
      category: SubjectCategorySchema,
      description: z.string(),
      displayName: NameSchema,
      id: CurriculumItemIdSchema,
      isMandatory: z.boolean(),
      subject: z
        .object({
          achievementLevel: AchievementLevelSchema.nullable(),
          assessments: z.array(
            z.object({
              categoryDisplayName: NameSchema,
              displayName: NameSchema,
              grade: GradeValueSchema.nullable(),
              id: AssessmentIdSchema,
            })
          ),
          bilingual: BilingualSchema,
          description: z.string(),
          displayName: NameSchema,
          enabledAchievementLevel: z.boolean(), // true if the achievement level is enabled for this subject in this semester
          id: SubjectIdSchema,
          isCancelled: z.boolean(),
          isEpochal: z.boolean(),
          isEpochalActive: z.boolean(), // true if the course is taught epochally in this semester, false if it is taught epochally in the other semester
          reportGrade: z.object({
            type: ReportGradeTypeSchema,
            value: z.string(),
          }),
        })
        .nullable(),
      subjectArea: SubjectAreaSchema,
    })
  ),
  dateOfConferenceDecision: z.string().nullable(), // Datum des Klassenkonferenzbeschlusses
  dateOfReportIssue: z.string().nullable(), // "Ausstellungsdatum"
  educationTrack: EducationTrackSchema,
  excludedStudentSubjectSemesters: StudentSubjectSemesterIdSchema.array(),
  hasPromotionRisk: z.boolean().nullable(),
  isPromoted: z.boolean().nullable(),
  narrativeEvaluation: DocumentTextSchema,
  school: z.object({
    abiturExamCommitteeChair: z.string(),
    address: z.object({
      city: z.string(),
      country: z.string(),
      postalCode: z.string(),
      state: GermanStateSchema,
      street: z.string(),
    }),
    displayName: NameSchema,
    educationTracks: EducationTrackSchema.array(),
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
    schoolYearId: SchoolYearIdSchema,
    startDate: IsoDateSchema,
  }),
  semesterOptions: OptionValueOverrideMapSchema,
})

export type SemesterData = z.infer<typeof SemesterData>

export const DocumentDataSchema = z.object({
  activeSemesterId: SemesterIdSchema,
  semesters: z.array(SemesterData),
  student: z.object({
    birthCountry: CountryCodeSchema.nullable(),
    birthDate: z.string().nullable(),
    birthPlace: z.string(),
    firstName: NameSchema,
    firstNameShort: z.string(),
    id: StudentIdSchema,
    lastName: NameSchema,
    nationality: CountryCodeSchema.nullable(),
  }),
  template: z.object({
    name: TemplateNameSchema,
    overrides: z.object({
      defaultPresetsByGradeLevel: z.record(
        z.string(), // grade level as string
        TemplateStylePresetIdentifierSchema
      ),
      semesterOptions: OptionValueOverrideMapSchema,
      styleOptions: OptionValueOverrideMapSchema,
    }),
    presets: z.record(
      TemplateStylePresetIdentifierSchema,
      z.object({
        styleOptions: OptionValueOverrideMapSchema,
      })
    ),
    semesterOptionDefinitions: OptionDefinitionSchema.array(),
    styleOptionDefinitions: OptionDefinitionSchema.array(),
  }),
})

export type DocumentData = z.infer<typeof DocumentDataSchema>
