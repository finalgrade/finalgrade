import { fakerDE as faker } from '@faker-js/faker'
import {
  asyncFlatMap,
  createNanoId,
  getByKey,
  runBatchesInSequence,
} from '@repo/utils'
import { addDays } from 'date-fns'
import {
  capitalize,
  randomInteger,
  range,
  sample,
  shuffle,
  unique,
} from 'remeda'
import type { AuditAction } from '#api/library/entites/audit/actions.js'
import type { CalculationConfig } from '#api/library/entites/calculation-settings/calculation-config.js'
import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import type { CurriculumItem } from '#api/library/entites/curriculum-item/curriculum-item.js'
import type { GroupingMode } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import type { SubjectArea } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import { DEFAULT_GRADE_SCALE } from '#api/library/entites/grade-scale/default-grade-labels.js'
import { createGradeLevelRange } from '#api/library/entites/gradelevel/create-gradelevel-range.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import {
  DEFAULT_SEMESTER_SETTINGS,
  type SemesterSettings,
} from '#api/library/entites/semester/semester-settings.js'
import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'
import type { Student } from '#api/library/entites/student/student.js'
import type { StudentSemesterConfig } from '#api/library/entites/student-semester/student-semester-config.js'
import type { Subject } from '#api/library/entites/subject/subject.js'
import type { Teacher } from '#api/library/entites/teacher/teacher.js'
import { createTeacherSubjectAssignmentId } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { TeachingGroup } from '#api/library/entites/teaching-groups/teaching-group.js'
import type { DocumentText } from '#api/library/entites/text-template/document-text.js'
import type { TextTemplate } from '#api/library/entites/text-template/text-template.js'
import type { User } from '#api/library/entites/user/user.js'
import { toIsoDateString } from '#api/library/helper/schema.js'
import { guessSchoolYearByDate } from '#api/library/services/school-year/helper.js'
import { createDefaultAdminUser } from '#api/library/services/user/default-users.js'
import { hashPassword } from '#api/library/services/user/helper.js'
import type { KyselyDbConnection, SqliteDB } from './kysely/db.js'
import {
  type CalculationSettingsData,
  CalculationSettingsDataSchema,
  type SqliteCalculationSettings,
} from './schema/evergreen/calculation-settings.js'
import {
  type CurriculumItemData,
  CurriculumItemDataSchema,
} from './schema/evergreen/curriculm-items.js'
import {
  type GradeScaleData,
  GradeScaleDataSchema,
} from './schema/evergreen/gradescale.js'
import { SettingsDataSchema } from './schema/evergreen/settings.js'
import {
  type SqliteStudent,
  type StudentData,
  StudentDataSchema,
} from './schema/evergreen/students.js'
import {
  type SubjectData,
  SubjectDataSchema,
} from './schema/evergreen/subjects.js'
import {
  type TeacherData,
  TeacherDataSchema,
} from './schema/evergreen/teachers.js'
import {
  type TextTemplateData,
  TextTemplateDataSchema,
} from './schema/evergreen/text-templates.js'
import { type UserData, UserDataSchema } from './schema/evergreen/users.js'
import {
  type AssessmentData,
  AssessmentDataSchema,
} from './schema/timebased/assessment.js'
import { AuditDataSchema } from './schema/timebased/audit.js'
import {
  type ClassGroupTeacherData,
  ClassGroupTeacherDataSchema,
} from './schema/timebased/class-group-teachers.js'
import {
  type ClassGroupData,
  ClassGroupDataSchema,
} from './schema/timebased/class-groups.js'
import {
  type CurriculumItemSemesterData,
  CurriculumItemSemesterDataSchema,
} from './schema/timebased/curriculum-item-semesters.js'
import { type GradeData, GradeDataSchema } from './schema/timebased/grades.js'
import {
  type SemesterData,
  SemesterDataSchema,
} from './schema/timebased/semesters.js'
import {
  type StudentSemesterData,
  StudentSemesterDataSchema,
} from './schema/timebased/student-semesters.js'
import {
  type StudentSubjectSemesterData,
  StudentSubjectSemesterDataSchema,
} from './schema/timebased/student-subject-semester.js'
import {
  type StudentSubjectAssignmentData,
  StudentSubjectAssignmentDataSchema,
} from './schema/timebased/students-subject-assignments.js'
import {
  type SubjectSemesterData,
  SubjectSemesterDataSchema,
} from './schema/timebased/subject-semesters.js'
import {
  type TeacherSubjectAssignmentData,
  TeacherSubjectAssignmentDataSchema,
} from './schema/timebased/teacher-subject-assignments.js'
import {
  type SqliteTeachingGroup,
  type TeachingGroupData,
  TeachingGroupDataSchema,
} from './schema/timebased/teaching-groups.js'

type SqliteWithData<T, D> = Omit<T, 'data'> & { data: D }

type SqliteEnhancedCalculationSettings = SqliteWithData<
  SqliteCalculationSettings,
  CalculationSettingsData
>

type SqliteEnhancedCurriculumItem = SqliteWithData<
  SqliteDB['curriculum_items'],
  CurriculumItemData
>
type SqliteEnhancedGradeScale = SqliteWithData<
  SqliteDB['gradescales'],
  GradeScaleData
>
type SqliteEnhancedStudent = SqliteWithData<SqliteDB['students'], StudentData>
type SqliteEnhancedSubject = SqliteWithData<SqliteDB['subjects'], SubjectData>
type SqliteEnhancedTeacher = SqliteWithData<SqliteDB['teachers'], TeacherData>
type SqliteEnhancedTextTemplate = SqliteWithData<
  SqliteDB['text_templates'],
  TextTemplateData
>
type SqliteEnhancedUser = SqliteWithData<SqliteDB['users'], UserData>
type SqliteEnhancedAssessment = SqliteWithData<
  SqliteDB['assessments'],
  AssessmentData
>
type SqliteEnhancedClassGroupTeacher = SqliteWithData<
  SqliteDB['class_group_teachers'],
  ClassGroupTeacherData
>
type SqliteEnhancedClassGroup = SqliteWithData<
  SqliteDB['class_groups'],
  ClassGroupData
>
type SqliteEnhancedGrade = SqliteWithData<SqliteDB['grades'], GradeData>
type SqliteEnhancedSemester = SqliteWithData<
  SqliteDB['semesters'],
  SemesterData
>
type SqliteEnhancedStudentSemester = SqliteWithData<
  SqliteDB['student_semesters'],
  StudentSemesterData
>
type SqliteEnhancedStudentSubjectSemester = SqliteWithData<
  SqliteDB['student_subject_semesters'],
  StudentSubjectSemesterData
>
type SqliteEnhancedStudentSubjectAssignment = SqliteWithData<
  SqliteDB['student_subject_assignments'],
  StudentSubjectAssignmentData
>
type SqliteEnhancedCurriculumItemSemester = SqliteWithData<
  SqliteDB['curriculum_item_semesters'],
  CurriculumItemSemesterData
>
type SqliteEnhancedSubjectSemester = SqliteWithData<
  SqliteDB['subject_semesters'],
  SubjectSemesterData
>
// the seed only needs the grade level and grouping mode of the seeded subject semesters
type SeededSubjectSemester = {
  subjectId: string
  semesterId: string
  gradeLevel: GradeLevel
  groupingMode: GroupingMode
}
type SqliteEnhancedTeacherSubjectAssignment = SqliteWithData<
  SqliteDB['teacher_subject_assignments'],
  TeacherSubjectAssignmentData
>
type SqliteEnhancedTeachingGroup = SqliteWithData<
  SqliteTeachingGroup,
  TeachingGroupData
>

// ─── Constants ───────────────────────────────────────────────────────────────

const MIN_GRADE_LEVEL = 5 as GradeLevel
const COURSE_MIN_GRADE_LEVEL = 7 as GradeLevel
const MAX_GRADE_LEVEL = 12 as GradeLevel

const gradeLevels = createGradeLevelRange(MIN_GRADE_LEVEL, MAX_GRADE_LEVEL)

const SEED_SEMESTER_SETTINGS: SemesterSettings = {
  ...DEFAULT_SEMESTER_SETTINGS,
  educationTracks: ['GYMNASIAL'],
  gradeLevels,
  school_address_city: 'Entenhausen',
  school_address_country: 'DE',
  school_address_postalCode: '12345',
  school_address_state: 'MV',
  school_address_street: 'Entenstraße 1',
  school_contact_email: 'contact@goethe-entenhausen.de',
  school_contact_phone: '01234 567890',
  school_contact_website: 'https://www.goethe-entenhausen.de',
  school_displayName: 'Goethe Gymnasium Entenhausen',
  school_principal_displayName: 'Müller-Oberstein',
  school_principal_salutation: 'ms',
}

const REGULAR_GRADE_LEVELS = createGradeLevelRange(
  MIN_GRADE_LEVEL,
  MAX_GRADE_LEVEL
)
const COURSE_GRADE_LEVELS = createGradeLevelRange(
  COURSE_MIN_GRADE_LEVEL,
  MAX_GRADE_LEVEL
)
const CLASSES_PER_LEVEL = 3
const STUDENTS_PER_CLASS = 24
const TEACHERS_POOL_SIZE = 200
const AUDIT_LOOKBACK_DAYS = 60
const AUDIT_MIN_MESSAGES_PER_TYPE = 50
const AUDIT_MAX_MESSAGES_PER_TYPE = 120
const AUDIT_SERVER_START_COUNT = 1
const AUDIT_ACTION_TYPES = [
  'user.create',
  'user.delete',
  'user.change-password',
  'user.reset-password',
  'user.change-role',
  'session.create',
  'backup.create',
  'backup.remote-upload',
] as const satisfies ReadonlyArray<AuditAction['type']>

const CURRICULUM_ITEMS: Record<
  string,
  {
    displayName: string
    subjects: Record<string, string>
    subjectArea: SubjectArea
    isMajor?: boolean
  }
> = {
  awt: {
    displayName: 'Arbeit-Wirtschaft-Technik',
    subjectArea: 'SOCIAL',
    subjects: {
      awt: 'Arbeit-Wirtschaft-Technik',
    },
  },
  bio: {
    displayName: 'Biologie',
    subjectArea: 'STEM',
    subjects: {
      bio: 'Biologie',
    },
  },
  ch: {
    displayName: 'Chemie',
    subjectArea: 'STEM',
    subjects: {
      ch: 'Chemie',
    },
  },
  das: {
    displayName: 'Darstellendes Spiel',
    subjectArea: 'LANGUAGE_ART',
    subjects: {
      das: 'Darstellendes Spiel',
    },
  },
  de: {
    displayName: 'Deutsch',
    isMajor: true,
    subjectArea: 'LANGUAGE_ART',
    subjects: {
      de: 'Deutsch',
    },
  },
  'first-foreign-lang': {
    displayName: 'Erste Fremdsprache',
    isMajor: true,
    subjectArea: 'LANGUAGE_ART',
    subjects: {
      eng: 'Englisch',
    },
  },
  ge: {
    displayName: 'Geschichte',
    subjectArea: 'SOCIAL',
    subjects: {
      ge: 'Geschichte',
    },
  },
  geo: {
    displayName: 'Geografie',
    subjectArea: 'SOCIAL',
    subjects: {
      geo: 'Geografie',
    },
  },
  inf: {
    displayName: 'Informatik',
    subjectArea: 'STEM',
    subjects: {
      inf: 'Informatik und Medienbildung',
    },
  },
  ku: {
    displayName: 'Kunst und Gestaltung',
    subjectArea: 'LANGUAGE_ART',
    subjects: {
      ku: 'Kunst und Gestaltung',
    },
  },
  ma: {
    displayName: 'Mathematik',
    isMajor: true,
    subjectArea: 'STEM',
    subjects: {
      ma: 'Mathematik',
    },
  },
  mu: {
    displayName: 'Musik',
    subjectArea: 'LANGUAGE_ART',
    subjects: {
      mu: 'Musik',
    },
  },
  ph: {
    displayName: 'Physik',
    subjectArea: 'STEM',
    subjects: {
      ph: 'Physik',
    },
  },
  'rel/phil': {
    displayName: 'Religion/Philosophie',
    subjectArea: 'SOCIAL',
    subjects: {
      phil: 'Philosophieren mit Kindern',
      rel: 'Religion',
    },
  },
  'second-foreign-lang': {
    displayName: 'Zweite Fremdsprache',
    isMajor: true,
    subjectArea: 'LANGUAGE_ART',
    subjects: {
      fr: 'Französisch',
      lat: 'Latein',
      span: 'Spanisch',
    },
  },
  sk: {
    displayName: 'Sozialkunde',
    subjectArea: 'SOCIAL',
    subjects: {
      sk: 'Sozialkunde',
    },
  },
  sp: {
    displayName: 'Sport',
    subjectArea: 'NONE',
    subjects: {
      sp: 'Sport',
    },
  },
  wi: {
    displayName: 'Wirtschaft',
    subjectArea: 'SOCIAL',
    subjects: {
      wi: 'Wirtschaft',
    },
  },
}

const subjectIdtoCurriculumItemKeyMap = new Map<Subject['id'], string>()

const checkCurriculumItemHasMultipleSubjects = (
  subjectId: Subject['id']
): boolean => {
  const curriculumItemKey = subjectIdtoCurriculumItemKeyMap.get(subjectId)
  if (!curriculumItemKey) {
    return false
  }
  const curriculumItem = getByKey(CURRICULUM_ITEMS, curriculumItemKey)

  if (!curriculumItem) {
    return false
  }

  return Object.keys(curriculumItem.subjects).length > 1
}

const getIsSubjectMajor = (subjectId: Subject['id']): boolean => {
  const curriculumItemKey = subjectIdtoCurriculumItemKeyMap.get(subjectId)
  if (!curriculumItemKey) {
    return false
  }
  const curriculumItem = getByKey(CURRICULUM_ITEMS, curriculumItemKey)

  if (!curriculumItem) {
    return false
  }
  return curriculumItem.isMajor === true
}

const getSubjectArea = (subjectId: Subject['id']): SubjectArea => {
  const curriculumItemKey = subjectIdtoCurriculumItemKeyMap.get(subjectId)
  if (!curriculumItemKey) {
    throw new Error(`Subject ${subjectId} not found`)
  }
  const curriculumItem = getByKey(CURRICULUM_ITEMS, curriculumItemKey)

  if (!curriculumItem) {
    throw new Error(`Subject ${subjectId} not found`)
  }
  return curriculumItem.subjectArea
}

const getRandomGrade = () => {
  const rand = Math.random()
  if (rand < 0.35) {
    return '1'
  }
  if (rand < 0.65) {
    return '2'
  }
  if (rand < 0.8) {
    return '3'
  }
  if (rand < 0.9) {
    return '4'
  }
  if (rand < 0.97) {
    return '5'
  }
  return '6'
}

const getRandomAuditCreatedAt = (daysBack: number) => {
  const now = new Date()
  const min = new Date(now)
  min.setDate(min.getDate() - daysBack)

  const span = now.getTime() - min.getTime()
  return new Date(min.getTime() + Math.random() * span)
}

const buildAuditAction = (
  type: AuditAction['type'],
  userIds: User['id'][]
): AuditAction => {
  const randomUserId = sample(userIds, 1)[0] ?? ('' as User['id'])
  const failureReason =
    type === 'user.create'
      ? undefined
      : type === 'backup.create' || type === 'backup.remote-upload'
        ? undefined
        : type === 'session.create'
          ? sample(
              [
                'user-not-found',
                'invalid-password',
                'password-reset-token-not-found',
                'password-reset-token-expired',
              ],
              1
            )[0]
          : type === 'user.delete' ||
              type === 'user.change-password' ||
              type === 'user.reset-password'
            ? 'user-not-found'
            : type === 'user.change-role'
              ? 'user-not-found'
              : undefined

  const isFailure = Math.random() < 0.25

  switch (type) {
    case 'user.create':
      return {
        result: { type: 'success' },
        type,
        userId: randomUserId,
      }
    case 'user.delete':
      return {
        result: isFailure
          ? {
              reason: {
                type: 'user-not-found',
              },
              type: 'failure',
            }
          : { type: 'success' },
        type,
        userId: randomUserId,
      }
    case 'user.change-password':
      return {
        result: isFailure
          ? {
              reason: {
                type: 'invalid-password',
              },
              type: 'failure',
            }
          : { type: 'success' },
        type,
        userId: randomUserId,
      }
    case 'user.reset-password':
      return {
        result: isFailure
          ? {
              reason: {
                type: 'user-not-found',
                userName: 'admin',
              },
              type: 'failure',
            }
          : { type: 'success' },
        type,
        userId: randomUserId,
      }
    case 'user.change-role':
      return {
        result: isFailure
          ? {
              reason: {
                type: 'user-not-found',
              },
              type: 'failure',
            }
          : {
              after: sample(
                [['ADMIN', 'USER'], ['TEACHER', 'USER'], ['USER']],
                1
              )[0] as unknown as User['roles'],
              before: sample(
                [['USER'], ['TEACHER', 'USER'], ['ADMIN', 'USER']],
                1
              )[0] as unknown as User['roles'],
              type: 'success',
            },
        type,
        userId: randomUserId,
      }
    case 'session.create':
      return {
        result: isFailure
          ? {
              reason: {
                type: failureReason,
                userName: 'admin',
              } as any,
              type: 'failure',
            }
          : { type: 'success' },
        type,
        userId: Math.random() < 0.7 ? randomUserId : null,
      }
    case 'backup.create':
      return {
        result: isFailure
          ? {
              reason: {
                type: 'backup-failed',
              },
              type: 'failure',
            }
          : {
              type: 'success',
            },
        type,
      }
    case 'backup.remote-upload':
      return {
        result: isFailure
          ? {
              reason: {
                type: 'upload-failed',
              },
              type: 'failure',
            }
          : { type: 'success' },
        type,
      }
    default:
      return {
        result: { type: 'success' },
        type: 'user.create',
        userId: randomUserId,
      }
  }
}

const seedAuditTable = async (
  db: KyselyDbConnection,
  seededUsers: Array<{ id: User['id'] }>
): Promise<void> => {
  const userIds = seededUsers.map((user) => user.id as User['id'])

  const rows = [
    ...AUDIT_ACTION_TYPES.flatMap((type) =>
      range(
        0,
        randomInteger(AUDIT_MIN_MESSAGES_PER_TYPE, AUDIT_MAX_MESSAGES_PER_TYPE)
      ).map(() => {
        const action = buildAuditAction(type, userIds)
        const createdAt = getRandomAuditCreatedAt(AUDIT_LOOKBACK_DAYS)
        const auditData = AuditDataSchema.currentSchema.decode({
          action,
          entrypoint: sample(['http', 'cli'], 1)[0] ?? 'http',
          ipAddressHash: '',
          layer:
            sample(
              [
                'service.user.create',
                'service.user.delete',
                'service.user.changePassword',
                'service.session.create',
                'service.backup.create',
                'service.backup.remoteUpload',
              ],
              1
            )[0] ?? 'service.user.create',
          userAgentHash: '',
        })
        const row: any = {
          actionType: action.type,
          actionUserId:
            action.type === 'backup.create' ||
            action.type === 'backup.remote-upload' ||
            action.type === 'server.start'
              ? null
              : (('userId' in action ? action.userId : null) ?? null),
          createdAt: createdAt.getTime(),
          data: AuditDataSchema.toStore(auditData),
          entityId:
            action.type === 'backup.create' ||
            action.type === 'backup.remote-upload'
              ? `audit-${createNanoId()}`
              : 'userId' in action && action.userId
                ? action.userId
                : null,
          entityType:
            action.type === 'backup.create' ||
            action.type === 'backup.remote-upload'
              ? 'backup'
              : action.type.includes('session')
                ? 'session'
                : action.type.includes('user')
                  ? 'user'
                  : null,
          id: undefined,
        }

        return row
      })
    ),
    ...range(0, AUDIT_SERVER_START_COUNT).map(() => {
      const action: AuditAction = {
        result: { type: 'success' },
        type: 'server.start',
      }
      const createdAt = getRandomAuditCreatedAt(AUDIT_LOOKBACK_DAYS)

      const auditData = AuditDataSchema.currentSchema.decode({
        action,
        entrypoint: 'cli',
        ipAddressHash: '',
        layer: 'service.server.start',
        userAgentHash: '',
      })

      return {
        actionType: action.type,
        actionUserId: null,
        createdAt: createdAt.getTime(),
        data: AuditDataSchema.toStore(auditData),
        entityId: null,
        entityType: null,
        id: 0,
      }
    }),
  ]

  if (rows.length > 0) {
    await db.insertInto('audits').values(rows).execute()
  }

  console.log(`Seeded ${rows.length} audit log entries`)
}

// ─── Seed functions ───────────────────────────────────────────────────────────

const clearAll = async (db: KyselyDbConnection) => {
  console.log('clear old data')
  await db.deleteFrom('student_subject_assignments').execute()
  await db.deleteFrom('grades').execute()
  await db.deleteFrom('course_configs').execute()
  await db.deleteFrom('assessments').execute()
  await db.deleteFrom('student_subject_semesters').execute()
  await db.deleteFrom('teacher_subject_assignments').execute()
  await db.deleteFrom('student_semesters').execute()
  await db.deleteFrom('class_group_teachers').execute()
  await db.deleteFrom('audits').execute()
  await db.deleteFrom('students').execute()
  await db.deleteFrom('teaching_groups').execute()
  await db.deleteFrom('class_groups').execute()
  await db.deleteFrom('subject_semesters').execute()
  await db.deleteFrom('curriculum_item_semesters').execute()
  await db.deleteFrom('subjects').execute()
  await db.deleteFrom('curriculum_items').execute()
  await db.deleteFrom('calculation_settings').execute()
  await db.deleteFrom('teachers').execute()
  await db.deleteFrom('semesters').execute()
  await db.deleteFrom('gradescales').execute()
  await db.deleteFrom('users').execute()
  await db.deleteFrom('settings').execute()
  await db.deleteFrom('templates').execute()
  await db.deleteFrom('text_templates').execute()
  console.log('cleared old data')
}

const nonAdminUserId = createNanoId<User['id']>()

const seedUsersTable = async (
  db: KyselyDbConnection,
  now: number
): Promise<SqliteEnhancedUser[]> => {
  const admin = await createDefaultAdminUser()

  const adminUser: SqliteEnhancedUser = {
    createdAt: now,
    data: UserDataSchema.currentSchema.decode({
      active: true,
      lastLoginAt: null,
      roles: admin.roles,
    }),
    deletedAt: null,
    email: null,
    id: admin.id,
    name: admin.name,
    password: admin.password,
    updatedAt: now,
  }

  const nonAdminUser: SqliteEnhancedUser = {
    createdAt: now,
    data: UserDataSchema.currentSchema.decode({
      active: true,
      lastLoginAt: null,
      roles: ['TEACHER', 'USER'] as User['roles'],
    }),
    deletedAt: null,
    email: null,
    id: nonAdminUserId,
    name: 'müller',
    password: await hashPassword('123456'),
    updatedAt: now,
  }

  const rows = [adminUser, nonAdminUser]
  await db
    .insertInto('users')
    .values(
      rows.map((row) => ({
        ...row,
        data: UserDataSchema.toStore(row.data),
      }))
    )
    .execute()

  return rows
}

const seedSettingsTable = async (
  db: KyselyDbConnection,
  now: number
): Promise<void> => {
  const data = SettingsDataSchema.currentSchema.decode({
    settings: {
      isInitialSetupCompleted: true,
    },
  })
  await db
    .insertInto('settings')
    .values({
      createdAt: now,
      data: SettingsDataSchema.toStore(data),
      updatedAt: now,
    })
    .execute()
}

const seedGradeScalesTable = async (
  db: KyselyDbConnection,
  now: number
): Promise<SqliteEnhancedGradeScale> => {
  const id = createNanoId<SqliteEnhancedGradeScale['id']>()

  const data: GradeScaleData = GradeScaleDataSchema.currentSchema.decode({
    ...DEFAULT_GRADE_SCALE,
    isDeletable: false,
  })

  const row: SqliteEnhancedGradeScale = {
    createdAt: now,
    data,
    id,
    updatedAt: now,
  }

  await db
    .insertInto('gradescales')
    .values({
      ...row,
      data: GradeScaleDataSchema.toStore(row.data),
    })
    .execute()

  return row
}

const seedCalculationSettingsTable = async (
  db: KyselyDbConnection,
  now: number,
  gradeScaleId: SqliteEnhancedGradeScale['id']
): Promise<SqliteEnhancedCalculationSettings> => {
  const id = createNanoId<SqliteEnhancedCalculationSettings['id']>()
  const data: CalculationSettingsData =
    CalculationSettingsDataSchema.currentSchema.decode({
      config: {
        categories: {
          default: {
            displayName: 'Sonstige',
            id: 'other',
            locked: false,
            weights: [
              { minCount: 1, weight: 0.67 },
              { minCount: 2, weight: 0.6 },
              { minCount: 3, weight: 0.5 },
            ],
          },
          klausur: {
            displayName: 'Klausur',
            id: 'klausur',
            locked: false,
            weights: [
              { minCount: 1, weight: 0.33 },
              { minCount: 2, weight: 0.4 },
              { minCount: 3, weight: 0.5 },
            ],
          },
        },
        countedAssessmentType: 'klausur',
        rounding: {
          decimalPlaces: 2,
          method: 'nearest',
        },
        suffixes: {
          affectCalculation: false,
          allowInput: true,
        },
        weightInputMode: 'percentage',
      } satisfies CalculationConfig,
    })
  const row: SqliteEnhancedCalculationSettings = {
    createdAt: now,
    data: CalculationSettingsDataSchema.currentSchema.decode(data),
    deletedAt: null,
    displayName: 'Standard',
    gradeScaleId,
    id,
    updatedAt: now,
  }

  await db
    .insertInto('calculation_settings')
    .values({
      ...row,
      data: CalculationSettingsDataSchema.toStore(row.data),
    })
    .execute()
  return row
}

const seedTextTemplatesTable = async (
  db: KyselyDbConnection,
  now: number
): Promise<SqliteEnhancedTextTemplate[]> => {
  const rows: SqliteEnhancedTextTemplate[] = [
    {
      createdAt: now,
      data: TextTemplateDataSchema.currentSchema.decode({
        delimiter: ' ',
        description: 'Vorlage für Schüler mit Lese-Rechtschreib-Schwäche',
        gradeLevels: [5, 6, 7, 8, 9, 10] as GradeLevel[],
        multiSelect: false,
        type: 'performance',
        variants: [
          {
            content:
              'Dieser Schüler hat eine Lese-Rechtschreib-Schwäche.' as DocumentText,
            displayName: 'Standard',
            id: 'default',
          },
        ],
      }),
      displayName: 'LRS',
      id: createNanoId<TextTemplate['id']>(),
      updatedAt: now,
    },
    {
      createdAt: now,
      data: TextTemplateDataSchema.currentSchema.decode({
        delimiter: ' ',
        description:
          'Vorlage für Schüler die das Probehalbjahr bestanden haben',
        gradeLevels: [5, 6, 7, 8, 9, 10] as GradeLevel[],
        multiSelect: false,
        type: 'performance',
        variants: [
          {
            content: 'Das Probehalbjahr wurde bestanden.' as DocumentText,
            displayName: 'Bestanden',
            id: 'yes',
          },
          {
            content: 'Das Probehalbjahr wurde nicht bestanden.' as DocumentText,
            displayName: 'Nicht bestanden',
            id: 'no',
          },
        ],
      }),
      displayName: 'Probehalbjahr bestanden',
      id: createNanoId<TextTemplate['id']>(),
      updatedAt: now,
    },
  ]
  await db
    .insertInto('text_templates')
    .values(
      rows.map((row) => ({
        ...row,
        data: TextTemplateDataSchema.toStore(row.data),
      }))
    )
    .execute()
  return rows
}

const seedSchoolYearAndSemesters = async (
  db: KyselyDbConnection,
  now: number,
  year: number,
  schoolYearId: SchoolYearId
): Promise<{ semesters: SqliteEnhancedSemester[] }> => {
  const semesterData: SqliteEnhancedSemester[] = [
    {
      createdAt: now,
      data: SemesterDataSchema.currentSchema.decode({
        dateOfReportIssue: toIsoDateString(new Date(year + 1, 0, 30)),
        gradeLevelConfigByTrack: {},
        settings: SEED_SEMESTER_SETTINGS,
      }),
      deletedAt: null,
      displayName: '1. Halbjahr',
      endDate: toIsoDateString(new Date(year + 1, 1, 14)),
      id: createNanoId<Semester['id']>(),
      schoolYearId,
      startDate: toIsoDateString(new Date(year, 7, 1)),
      updatedAt: now,
    },
    {
      createdAt: now,
      data: SemesterDataSchema.currentSchema.decode({
        dateOfReportIssue: toIsoDateString(new Date(year + 1, 6, 28)),
        gradeLevelConfigByTrack: {},
        settings: SEED_SEMESTER_SETTINGS,
      }),
      deletedAt: null,
      displayName: '2. Halbjahr',
      endDate: toIsoDateString(new Date(year + 1, 7, 30)),
      id: createNanoId<Semester['id']>(),
      schoolYearId,
      startDate: toIsoDateString(new Date(year + 1, 1, 15)),
      updatedAt: now,
    },
  ]

  await db
    .insertInto('semesters')
    .values(
      semesterData.map((row) => ({
        ...row,
        data: SemesterDataSchema.toStore(row.data),
      }))
    )
    .execute()

  return { semesters: semesterData }
}

const seedTeachersTable = async (
  db: KyselyDbConnection,
  now: number,
  _adminUser: SqliteEnhancedUser,
  _seededUser: SqliteEnhancedUser,
  seededSubjects: SqliteEnhancedSubject[]
): Promise<SqliteEnhancedTeacher[]> => {
  const adminTeacher: SqliteEnhancedTeacher = {
    createdAt: now,
    data: TeacherDataSchema.currentSchema.decode({
      academicTitle: 'Dr',
      alias: ['mü'],
      salutation: 'mr',
      subjectIds: sample(seededSubjects, 6).map((s) => s.id as Subject['id']),
    }),
    deletedAt: null,
    firstName: 'Hans',
    id: createNanoId<Teacher['id']>(),
    lastName: 'Müller',
    updatedAt: now,
    userId: nonAdminUserId,
  }

  const additionalTeachers: SqliteEnhancedTeacher[] = range(
    0,
    TEACHERS_POOL_SIZE
  ).map(() => {
    const sexType = faker.person.sexType()
    const firstName = faker.person.firstName(sexType)
    const lastName = faker.person.lastName(sexType)
    const alias = capitalize(
      lastName
        .replaceAll(/[aeiou]/g, '')
        .slice(0, 4)
        .toLowerCase()
    )
    return {
      createdAt: now,
      data: TeacherDataSchema.currentSchema.decode({
        academicTitle: faker.helpers.arrayElement([
          'Dr',
          'Prof',
          '',
          '',
          '',
          '',
          '',
          '',
        ]),
        alias: [alias],
        salutation: sexType === 'male' ? 'mr' : 'ms',
        subjectIds: sample(
          seededSubjects,
          faker.number.int({ max: 2, min: 1 })
        ).map((s) => s.id as Subject['id']),
      }),
      deletedAt: null,
      firstName,
      id: createNanoId<Teacher['id']>(),
      lastName,
      updatedAt: now,
      userId: null,
    }
  })

  const allTeachers = [adminTeacher, ...additionalTeachers]
  await db
    .insertInto('teachers')
    .values(
      allTeachers.map((row) => ({
        ...row,
        data: TeacherDataSchema.toStore(row.data),
      }))
    )
    .execute()
  return allTeachers
}

const seedTeacherUsersTable = async (
  db: KyselyDbConnection,
  now: number,
  teacherList: SqliteEnhancedTeacher[]
): Promise<SqliteEnhancedUser[]> => {
  const password = await hashPassword('test123')

  const teacherUsers: Array<SqliteEnhancedUser & { _teacherId: string }> =
    await Promise.all(
      teacherList.slice(1).map(async (teacher) => {
        const username =
          `${teacher.firstName.toLowerCase()}.${teacher.lastName.toLowerCase()}`.replace(
            /\s+/g,
            ''
          )
        const nowTime = now
        const daysAgo = Math.floor(Math.random() * 30)
        const lastLoginAt = faker.date
          .between({
            from: new Date(nowTime - daysAgo * 24 * 60 * 60 * 1000),
            to: new Date(nowTime),
          })
          .toISOString()
        return {
          _teacherId: teacher.id,
          createdAt: now,
          data: UserDataSchema.currentSchema.decode({
            active: faker.datatype.boolean({ probability: 0.9 }),
            lastLoginAt,
            roles: ['TEACHER', 'USER'] as User['roles'],
          }),
          deletedAt: null as null,
          email: null as null,
          id: createNanoId<User['id']>(),
          name: username,
          password,
          updatedAt: now,
        }
      })
    )

  if (teacherUsers.length) {
    await db
      .insertInto('users')
      .values(
        teacherUsers.map(({ _teacherId: _, ...u }) => ({
          ...u,
          data: UserDataSchema.toStore(u.data),
        }))
      )
      .execute()

    // Update each teacher to reference its newly created user
    await Promise.all(
      teacherUsers.map(({ id: userId, _teacherId: teacherId }) =>
        db
          .updateTable('teachers')
          .set({ userId })
          .where('id', '=', teacherId)
          .execute()
      )
    )
  }

  return teacherUsers.map(({ _teacherId: _, ...user }) => user)
}

const seedClassGroupsTable = async (
  db: KyselyDbConnection,
  now: number,
  schoolYearId: SchoolYearId,
  allTeachers: SqliteEnhancedTeacher[],
  seededSemesters: SqliteEnhancedSemester[]
): Promise<SqliteEnhancedClassGroup[]> => {
  const seededClassGroups = await asyncFlatMap(
    REGULAR_GRADE_LEVELS,
    async (gradeLevel) =>
      asyncFlatMap(range(0, CLASSES_PER_LEVEL), async (groupNr) => {
        const row: SqliteEnhancedClassGroup = {
          createdAt: now,
          data: ClassGroupDataSchema.currentSchema.decode({
            gradeLevel,
            semesterConfig: {},
          }),
          deletedAt: null,
          groupIndex: groupNr,
          id: createNanoId<ClassGroup['id']>(),
          schoolYearId,
          updatedAt: now,
        }
        await db
          .insertInto('class_groups')
          .values({
            ...row,
            data: ClassGroupDataSchema.toStore(row.data),
          })
          .execute()
        return row
      })
  )

  const shuffledClassGroups = shuffle([...seededClassGroups])
  const shuffledTeachers = [...allTeachers].sort(() => Math.random() - 0.5)
  const membershipRows: SqliteEnhancedClassGroupTeacher[] =
    shuffledClassGroups.flatMap((classGroup) => {
      const teacher =
        shuffledTeachers[
          shuffledClassGroups.indexOf(classGroup) % shuffledTeachers.length
        ]
      return seededSemesters.map(
        (semester) =>
          ({
            classGroupId: classGroup.id,
            createdAt: now,
            data: ClassGroupTeacherDataSchema.currentSchema.decode({}),
            semesterId: semester.id,
            teacherId: teacher.id,
            updatedAt: now,
          }) satisfies SqliteEnhancedClassGroupTeacher
      )
    })

  const batchSize = 500
  for (let i = 0; i < membershipRows.length; i += batchSize) {
    await db
      .insertInto('class_group_teachers')
      .values(
        membershipRows.slice(i, i + batchSize).map((row) => ({
          ...row,
          data: ClassGroupTeacherDataSchema.toStore(row.data),
        }))
      )
      .execute()
  }

  return seededClassGroups
}

const seedStudentsAndMemberships = async (
  db: KyselyDbConnection,
  now: number,
  seededClassGroups: SqliteEnhancedClassGroup[],
  seededSemesters: SqliteEnhancedSemester[]
): Promise<{
  students: SqliteEnhancedStudent[]
  studentsByClassGroup: Map<
    ClassGroup['id'],
    Array<Pick<SqliteEnhancedStudent, 'id' | 'firstName' | 'lastName'>>
  >
}> => {
  const studentsByClassGroup = new Map<
    ClassGroup['id'],
    Array<Pick<SqliteEnhancedStudent, 'id' | 'firstName' | 'lastName'>>
  >()

  const allStudents = await asyncFlatMap(seededClassGroups, async (group) => {
    const created = range(0, STUDENTS_PER_CLASS).map(() => ({
      active: 1 as unknown as SqliteEnhancedStudent['active'],
      birthDate: toIsoDateString(
        faker.date.birthdate({ max: 18, min: 11, mode: 'age' })
      ),
      createdAt: now,
      data: StudentDataSchema.currentSchema.decode({
        birthCountry: 'DE',
        birthPlace: faker.location.city(),
        nationality: 'DE',
      }),
      deletedAt: null,
      firstName: faker.person.firstName(),
      id: createNanoId<Student['id']>(),
      lastName: faker.person.lastName(),
      updatedAt: now,
      userId: null,
    }))

    await db
      .insertInto('students')
      .values(
        created.map((row) => ({
          ...row,
          data: StudentDataSchema.toStore(row.data),
        })) as any
      )
      .execute()

    const membershipRows: SqliteEnhancedStudentSemester[] = created.flatMap(
      (student) => {
        const absenceExcused1 = faker.number.int({ max: 5, min: 0 })
        const absenceExcused2 = faker.number.int({ max: 5, min: 0 })
        const absenceUnexcused1 = faker.number.int({ max: 2, min: 0 })
        const absenceUnexcused2 = faker.number.int({ max: 2, min: 0 })
        const nowDate = new Date(now)

        return seededSemesters.map((semester, idx) => {
          const isPromoted =
            idx === 1 ? faker.datatype.boolean({ probability: 0.95 }) : false

          const isLeaving =
            idx === 1 && !isPromoted
              ? faker.datatype.boolean({ probability: 0.3 })
              : faker.datatype.boolean({ probability: 0.05 })

          return {
            classGroupId: group.id,
            createdAt: now,
            data: StudentSemesterDataSchema.currentSchema.decode({
              config: {
                absenceExcused: idx === 0 ? absenceExcused1 : absenceExcused2,
                absenceUnexcused:
                  idx === 0 ? absenceUnexcused1 : absenceUnexcused2,
                comments: {
                  performance: {
                    additionalComment: '' as DocumentText,
                    selectedTemplates: [],
                  },
                  student: {
                    additionalComment: '' as DocumentText,
                    selectedTemplates: [],
                  },
                },
                dateOfReportIssue: null,
                educationTrack: 'GYMNASIAL',
                excludedStudentSubjectSemesters: [],
                hasPromotionRisk: false,
                isLeaving: isLeaving ? nowDate.toISOString() : null,
                isPromoted,
                lockedAt:
                  idx === 0
                    ? nowDate.toISOString()
                    : faker.datatype.boolean({ probability: 0.75 })
                      ? addDays(
                          nowDate,
                          -faker.number.int({ max: 2, min: 0 })
                        ).toISOString()
                      : null,
                lockedByAdmin: false,
                narrativeEvaluation: (idx === 0
                  ? ''
                  : faker.lorem.paragraph({
                      max: 40,
                      min: 16,
                    })) as DocumentText,
                templateSemesterOptionsOverrideMap: {},
                templateStylePresetMap: {},
              } satisfies StudentSemesterConfig,
            }),
            semesterId: semester.id,
            studentId: student.id,
            updatedAt: now,
          }
        })
      }
    )

    if (membershipRows.length) {
      await db
        .insertInto('student_semesters')
        .values(
          membershipRows.map((row) => ({
            ...row,
            data: StudentSemesterDataSchema.toStore(row.data),
          }))
        )
        .execute()
    }

    studentsByClassGroup.set(
      group.id as ClassGroup['id'],
      created.map((s) => ({
        firstName: s.firstName,
        id: s.id,
        lastName: s.lastName,
      }))
    )
    return created
  })

  return { students: allStudents, studentsByClassGroup }
}

const seedRegularCurriculumAndSubjects = async (
  db: KyselyDbConnection,
  now: number,
  calculationSetting: SqliteEnhancedCalculationSettings,
  seededSemesters: SqliteEnhancedSemester[],
  schoolYearId: SchoolYearId
): Promise<{
  curriculumItems: SqliteEnhancedCurriculumItem[]
  subjects: SqliteEnhancedSubject[]
  subjectSemesters: SeededSubjectSemester[]
  teachingGroups: SqliteEnhancedTeachingGroup[]
}> => {
  const curriculumItemIdMap = new Map<string, CurriculumItem['id']>()

  const seededCurriculumItems: SqliteEnhancedCurriculumItem[] = Object.entries(
    CURRICULUM_ITEMS
  ).map(([key, item]) => {
    const id = createNanoId<CurriculumItem['id']>()

    curriculumItemIdMap.set(key, id)

    return {
      createdAt: now,
      data: CurriculumItemDataSchema.currentSchema.decode({
        description: `Curriculum item for ${item.displayName}`,
      }),
      deletedAt: null,
      displayName: item.displayName,
      id,
      updatedAt: now,
    } satisfies SqliteEnhancedCurriculumItem
  })

  await db
    .insertInto('curriculum_items')
    .values(
      seededCurriculumItems.map((row) => ({
        ...row,
        data: CurriculumItemDataSchema.toStore(row.data),
      }))
    )
    .execute()

  const regularSubjects: SqliteEnhancedSubject[] = Object.entries(
    CURRICULUM_ITEMS
  ).flatMap(([curriculumItemKey, item]) =>
    Object.values(item.subjects).map((subjectDisplayName) => {
      const curriculumItemId = curriculumItemIdMap.get(curriculumItemKey)
      if (!curriculumItemId) {
        throw new Error(
          `Curriculum item ID not found for key: ${curriculumItemKey}`
        )
      }

      const id = createNanoId<Subject['id']>()
      subjectIdtoCurriculumItemKeyMap.set(id, curriculumItemKey)

      return {
        createdAt: now,
        curriculumItemId,
        data: SubjectDataSchema.currentSchema.decode({}),
        deletedAt: null,
        displayName: subjectDisplayName,
        id,
        updatedAt: now,
      } satisfies SqliteEnhancedSubject
    })
  )

  await db
    .insertInto('subjects')
    .values(
      regularSubjects.map((row) => ({
        ...row,
        data: SubjectDataSchema.toStore(row.data),
      }))
    )
    .execute()

  const subjectsByCurriculumItemId = new Map<string, SqliteEnhancedSubject[]>()
  regularSubjects.forEach((subject) => {
    subjectsByCurriculumItemId
      .getOrInsert(subject.curriculumItemId, [])
      .push(subject)
  })

  const seededCurriculumItemSemesters: SqliteEnhancedCurriculumItemSemester[] =
    []
  const seededSubjectSemesterRows: SqliteEnhancedSubjectSemester[] = []
  const seededSubjectSemesters: SeededSubjectSemester[] = []

  subjectsByCurriculumItemId.forEach((itemSubjects, curriculumItemId) => {
    const [firstSubject] = itemSubjects
    const curriculumItemHasMultipleSubjects =
      checkCurriculumItemHasMultipleSubjects(firstSubject.id as Subject['id'])

    const gradeLevels = curriculumItemHasMultipleSubjects
      ? COURSE_GRADE_LEVELS
      : REGULAR_GRADE_LEVELS

    const subjectArea = getSubjectArea(firstSubject.id as Subject['id'])
    const isMajor = getIsSubjectMajor(firstSubject.id as Subject['id'])
    const groupingMode = curriculumItemHasMultipleSubjects ? 'group' : 'class'

    seededSemesters.forEach((semester) => {
      gradeLevels.forEach((gradeLevel) => {
        seededCurriculumItemSemesters.push({
          createdAt: now,
          curriculumItemId,
          data: CurriculumItemSemesterDataSchema.currentSchema.decode({
            active: true,
            category: isMajor ? 'major' : 'minor',
            groupingMode,
            isMandatory: true,
            reportComment: '',
            subjectArea,
          }),
          deletedAt: null,
          educationTrack: 'GYMNASIAL' satisfies EducationTrack,
          gradeLevel,
          semesterId: semester.id,
          updatedAt: now,
        })

        itemSubjects.forEach((subject) => {
          seededSubjectSemesterRows.push({
            calculationSettingsId: calculationSetting.id,
            createdAt: now,
            curriculumItemId,
            data: SubjectSemesterDataSchema.currentSchema.decode({
              active: true,
              bilingual: null,
              calculationScope: 'year',
              examEnabled: gradeLevel === 10 || gradeLevel === 12,
              graded: true,
              reportComment: '',
            }),
            educationTrack: 'GYMNASIAL' satisfies EducationTrack,
            gradeLevel,
            semesterId: semester.id,
            subjectId: subject.id,
            updatedAt: now,
          })

          seededSubjectSemesters.push({
            gradeLevel,
            groupingMode,
            semesterId: semester.id,
            subjectId: subject.id,
          })
        })
      })
    })
  })

  await runBatchesInSequence(
    seededCurriculumItemSemesters,
    async (batch) => {
      await db
        .insertInto('curriculum_item_semesters')
        .values(
          batch.map((row) => ({
            ...row,
            data: CurriculumItemSemesterDataSchema.toStore(row.data),
          }))
        )
        .execute()
    },
    500
  )

  await runBatchesInSequence(
    seededSubjectSemesterRows,
    async (batch) => {
      await db
        .insertInto('subject_semesters')
        .values(
          batch.map((row) => ({
            ...row,
            data: SubjectSemesterDataSchema.toStore(row.data),
          }))
        )
        .execute()
    },
    500
  )

  const teachingGroups: SqliteEnhancedTeachingGroup[] =
    COURSE_GRADE_LEVELS.flatMap((gradeLevel) =>
      regularSubjects.flatMap((subject) => {
        const curriculumItemHasMultipleSubjects =
          checkCurriculumItemHasMultipleSubjects(subject.id as Subject['id'])

        if (!curriculumItemHasMultipleSubjects) {
          return []
        }

        return range(0, 2).map(
          (courseNumber) =>
            ({
              createdAt: now,
              data: TeachingGroupDataSchema.currentSchema.decode({
                gradeLevels: [gradeLevel],
                index: courseNumber,
              }),
              deletedAt: null,
              id: createNanoId<TeachingGroup['id']>(),
              schoolYearId,
              subjectId: subject.id,
              updatedAt: now,
            }) satisfies SqliteEnhancedTeachingGroup
        )
      })
    )

  await db
    .insertInto('teaching_groups')
    .values(
      teachingGroups.map((row) => ({
        ...row,
        data: TeachingGroupDataSchema.toStore(row.data),
      }))
    )
    .execute()

  return {
    curriculumItems: seededCurriculumItems,
    subjectSemesters: seededSubjectSemesters,
    subjects: regularSubjects,
    teachingGroups,
  }
}

interface TeachingGroupStudents {
  studentId: Student['id']
  subjectId: Subject['id']
  teachingGroupId: TeachingGroup['id']
  curriculumItemId: CurriculumItem['id']
}

const seedStudentSubjectAssignments = async ({
  db,
  now,
  allStudents,
  subjects,
  teachingGroups,
  subjectSemesters,
  seededSemesters,
  studentsByClassGroup,
  seededClassGroups,
}: {
  db: KyselyDbConnection
  now: number
  allStudents: SqliteEnhancedStudent[]
  subjectSemesters: SeededSubjectSemester[]
  teachingGroups: SqliteEnhancedTeachingGroup[]
  subjects: SqliteEnhancedSubject[]
  seededSemesters: SqliteEnhancedSemester[]
  studentsByClassGroup: Map<
    ClassGroup['id'],
    Array<Pick<SqliteEnhancedStudent, 'id' | 'firstName' | 'lastName'>>
  >
  seededClassGroups: SqliteEnhancedClassGroup[]
}): Promise<{
  assignments: SqliteEnhancedStudentSubjectAssignment[]
  chosenCourseSubjectsByStudent: Map<Student['id'], Subject['id'][]>
  teachingGroupStudentMap: Map<
    TeachingGroup['id'],
    Array<TeachingGroupStudents>
  >
}> => {
  const coursedSubjectSemesters = unique(
    subjectSemesters
      .filter((s) => {
        return (
          s.gradeLevel === COURSE_MIN_GRADE_LEVEL && s.groupingMode === 'group'
        )
      })
      .map((s) => s.subjectId)
  ) as Subject['id'][]

  const subjectMap = new Map<
    SqliteEnhancedSubject['id'],
    SqliteEnhancedSubject
  >()

  subjects.forEach((subject) => {
    subjectMap.set(subject.id as Subject['id'], subject)
  })

  const chosenCourseSubjectsByStudent = new Map<
    Student['id'],
    Subject['id'][]
  >()
  const teachingGroupStudentMap = new Map<
    TeachingGroup['id'],
    Array<TeachingGroupStudents>
  >()

  // Subjects with multiple options per curriculum item (e.g. rel/phil, second-foreign-lang)
  // need exactly one chosen subject + teaching group per student.
  const coursedSubjectIdsByCurriculumItem = new Map<
    CurriculumItem['id'],
    Subject['id'][]
  >()

  coursedSubjectSemesters.forEach((subjectId) => {
    const subject = subjectMap.get(subjectId)
    if (!subject) {
      return
    }
    coursedSubjectIdsByCurriculumItem
      .getOrInsert(subject.curriculumItemId as CurriculumItem['id'], [])
      .push(subjectId)
  })

  const studentAssignments: SqliteEnhancedStudentSubjectAssignment[] =
    allStudents.flatMap((student) => {
      const classGroup = Array.from(studentsByClassGroup.entries()).find(
        ([, list]) => list.some((s) => s.id === student.id)
      )?.[0]
      const groupObj = seededClassGroups.find((g) => g.id === classGroup)
      const studentGradeLevel =
        groupObj != null ? groupObj.data.gradeLevel : COURSE_MIN_GRADE_LEVEL

      return Array.from(coursedSubjectIdsByCurriculumItem.entries()).flatMap(
        ([curriculumItemId, subjectIds]) => {
          const chosenSubjectId = sample(subjectIds, 1)[0]

          const candidateGroups = teachingGroups.filter(
            (tg) =>
              tg.subjectId === chosenSubjectId &&
              tg.data.gradeLevels.includes(studentGradeLevel)
          )

          const chosenGroup = sample(candidateGroups, 1)[0]

          if (!chosenSubjectId || !chosenGroup) {
            return []
          }

          chosenCourseSubjectsByStudent
            .getOrInsert(student.id as Student['id'], [])
            .push(chosenSubjectId)

          teachingGroupStudentMap.set(chosenGroup.id as TeachingGroup['id'], [
            ...(teachingGroupStudentMap.get(
              chosenGroup.id as TeachingGroup['id']
            ) || []),
            {
              curriculumItemId,
              studentId: student.id as Student['id'],
              subjectId: chosenSubjectId,
              teachingGroupId: chosenGroup.id as TeachingGroup['id'],
            },
          ])

          return seededSemesters.map((semester) => ({
            createdAt: now,
            curriculumItemId,
            data: StudentSubjectAssignmentDataSchema.currentSchema.decode({}),
            semesterId: semester.id,
            studentId: student.id,
            subjectId: chosenSubjectId,
            teachingGroupId: chosenGroup.id,
            updatedAt: now,
          }))
        }
      )
    })

  if (studentAssignments.length) {
    await db
      .insertInto('student_subject_assignments')
      .values(
        studentAssignments.map((row) => ({
          ...row,
          data: StudentSubjectAssignmentDataSchema.toStore(row.data),
        }))
      )
      .execute()
  }

  return {
    assignments: studentAssignments,
    chosenCourseSubjectsByStudent,
    teachingGroupStudentMap,
  }
}

const seedSubjectTeachers = async (
  db: KyselyDbConnection,
  now: number,
  allTeachers: SqliteEnhancedTeacher[],
  allSubjects: SqliteEnhancedSubject[],
  allSubjectSemesters: SeededSubjectSemester[],
  seededClassGroups: SqliteEnhancedClassGroup[],
  relPhilTeachingGroups: SqliteEnhancedTeachingGroup[]
): Promise<SqliteEnhancedTeacherSubjectAssignment[]> => {
  const assignments: SqliteEnhancedTeacherSubjectAssignment[] = []

  allSubjectSemesters.forEach((subjectSemester) => {
    const subject = allSubjects.find((s) => s.id === subjectSemester.subjectId)
    if (!subject) {
      return
    }

    const subjectTeachers = allTeachers.filter((teacher) =>
      teacher.data.subjectIds.includes(subject.id as Subject['id'])
    )

    if (subjectTeachers.length === 0) {
      return
    }

    const gradeLevelsFromData = [subjectSemester.gradeLevel]

    if (checkCurriculumItemHasMultipleSubjects(subject.id as Subject['id'])) {
      gradeLevelsFromData.forEach((gradeLevel) => {
        const groupsForSubject = relPhilTeachingGroups.filter(
          (tg) =>
            tg.subjectId === subject.id &&
            tg.data.gradeLevels.includes(gradeLevel)
        )
        groupsForSubject.forEach((group) => {
          const teacher = sample(subjectTeachers, 1)[0]
          if (!teacher) {
            return
          }

          assignments.push({
            classGroupId: null,
            createdAt: now,
            data: TeacherSubjectAssignmentDataSchema.currentSchema.decode({}),
            id: createTeacherSubjectAssignmentId({
              groupId: group.id as TeachingGroup['id'],
              semesterId: subjectSemester.semesterId as Semester['id'],
              subjectId: subject.id as Subject['id'],
              teacherId: teacher.id as Teacher['id'],
              type: 'teachingGroup',
            }),
            semesterId: subjectSemester.semesterId,
            subjectId: subject.id,
            teacherId: teacher.id,
            teachingGroupId: group.id,
            updatedAt: now,
          })
        })
      })
    } else {
      gradeLevelsFromData.forEach((gradeLevel) => {
        const groups = seededClassGroups.filter(
          (cg) => cg.data.gradeLevel === gradeLevel
        )
        groups.forEach((group) => {
          const teacher = sample(subjectTeachers, 1)[0]
          if (!teacher) {
            return
          }

          assignments.push({
            classGroupId: group.id,
            createdAt: now,
            data: TeacherSubjectAssignmentDataSchema.currentSchema.decode({}),
            id: createTeacherSubjectAssignmentId({
              groupId: group.id as ClassGroup['id'],
              semesterId: subjectSemester.semesterId as Semester['id'],
              subjectId: subject.id as Subject['id'],
              teacherId: teacher.id as Teacher['id'],
              type: 'classGroup',
            }),
            semesterId: subjectSemester.semesterId,
            subjectId: subject.id,
            teacherId: teacher.id,
            teachingGroupId: null,
            updatedAt: now,
          })
        })
      })
    }
  })

  if (assignments.length > 0) {
    await db
      .insertInto('teacher_subject_assignments')
      .values(
        assignments.map((row) => ({
          ...row,
          data: TeacherSubjectAssignmentDataSchema.toStore(row.data),
        }))
      )
      .execute()
  }

  return assignments
}

const seedAssessmentsAndGrades = async (
  db: KyselyDbConnection,
  now: number,
  seededSubjects: SqliteEnhancedSubject[],
  teachingGroups: SqliteEnhancedTeachingGroup[],
  seededClassGroups: SqliteEnhancedClassGroup[],
  seededSemesters: SqliteEnhancedSemester[],
  studentsByClassGroup: Map<
    string,
    Array<Pick<SqliteStudent, 'id' | 'firstName' | 'lastName'>>
  >,
  teachingGroupStudentMap: Map<string, Array<TeachingGroupStudents>>,
  seededStudents: SqliteEnhancedStudent[]
): Promise<void> => {
  const allAssessmentData: SqliteEnhancedAssessment[] = []

  seededSemesters.forEach((semester) => {
    seededSubjects.forEach((subject) => {
      REGULAR_GRADE_LEVELS.forEach((gradeLevel) => {
        const matchingClassGroups = seededClassGroups.filter(
          (group) => group.data.gradeLevel === gradeLevel
        )

        const teachingGroupsOfSubjectAndGradeLevel = teachingGroups.filter(
          (tg) =>
            tg.subjectId === subject.id &&
            tg.data.gradeLevels.includes(gradeLevel)
        )

        if (teachingGroupsOfSubjectAndGradeLevel.length) {
          teachingGroupsOfSubjectAndGradeLevel.forEach((teachingGroup) => {
            allAssessmentData.push(
              ...range(0, 10).map((i) => ({
                classGroupId: null,
                createdAt: now,
                data: AssessmentDataSchema.currentSchema.decode({
                  type: 'default',
                  writtenAt: toIsoDateString(
                    addDays(new Date(semester.startDate), i)
                  ),
                }),
                displayName: `${faker.word.adjective()} ${faker.word.noun()} (#${i + 1})`,
                id: createNanoId<SqliteEnhancedAssessment['id']>(),
                semesterId: semester.id,
                subjectId: subject.id,
                teachingGroupId: teachingGroup.id,
                updatedAt: now,
              })),
              {
                classGroupId: null,
                createdAt: now,
                data: AssessmentDataSchema.currentSchema.decode({
                  type: 'klausur',
                  writtenAt: toIsoDateString(
                    addDays(new Date(semester.startDate), 14)
                  ),
                }),
                displayName: `${subject.displayName} - Klassenarbeit`,
                id: createNanoId<SqliteEnhancedAssessment['id']>(),
                semesterId: semester.id,
                subjectId: subject.id,
                teachingGroupId: teachingGroup.id,
                updatedAt: now,
              }
            )
          })
          return
        }

        matchingClassGroups.forEach((group) => {
          allAssessmentData.push(
            ...range(0, 5).map((i) => ({
              classGroupId: group.id,
              createdAt: now,
              data: AssessmentDataSchema.currentSchema.decode({
                type: 'default',
                writtenAt: toIsoDateString(
                  addDays(new Date(semester.startDate), i)
                ),
              }),
              displayName: `${faker.word.adjective()} ${faker.word.noun()} (#${i + 1})`,
              id: createNanoId<SqliteEnhancedAssessment['id']>(),
              semesterId: semester.id,
              subjectId: subject.id,
              teachingGroupId: null,
              updatedAt: now,
            })),
            {
              classGroupId: group.id,
              createdAt: now,
              data: AssessmentDataSchema.currentSchema.decode({
                type: 'klausur',
                writtenAt: toIsoDateString(
                  addDays(new Date(semester.startDate), 14)
                ),
              }),
              displayName: `${faker.word.adjective()} ${faker.word.noun()} Klausur`,
              id: createNanoId<SqliteEnhancedAssessment['id']>(),
              semesterId: semester.id,
              subjectId: subject.id,
              teachingGroupId: null,
              updatedAt: now,
            }
          )
        })
      })
    })
  })

  console.log(`Creating ${allAssessmentData.length} assessments in batches`)

  const assessmentBatchSize = 100
  const totalAssessmentBatches = Math.ceil(
    allAssessmentData.length / assessmentBatchSize
  )
  const insertedAssessments = await runBatchesInSequence(
    allAssessmentData,
    async (batch, batchIndex) => {
      await db
        .insertInto('assessments')
        .values(
          batch.map((row) => ({
            ...row,
            data: AssessmentDataSchema.toStore(row.data),
          }))
        )
        .execute()
      console.log(
        `Inserted assessment batch ${batchIndex + 1}/${totalAssessmentBatches}`
      )
      return batch
    },
    assessmentBatchSize
  )

  console.log(`Created ${insertedAssessments.length} assessments`)

  const gradesData: SqliteEnhancedGrade[] = insertedAssessments.flatMap(
    (assessment) => {
      let studentsInGroup: Pick<SqliteStudent, 'id'>[] = []
      if (assessment.classGroupId) {
        studentsInGroup =
          studentsByClassGroup.get(assessment.classGroupId) || []
      } else if (assessment.teachingGroupId) {
        const teachingGroupStudents =
          teachingGroupStudentMap.get(assessment.teachingGroupId) || []
        const studentIds = new Set(
          teachingGroupStudents.map((s) => s.studentId)
        )
        studentsInGroup = seededStudents.filter((s) =>
          studentIds.has(s.id as Student['id'])
        )
      }

      return studentsInGroup.map((student) => ({
        assessmentId: assessment.id,
        createdAt: now,
        data: GradeDataSchema.currentSchema.decode({
          value: {
            suffix:
              randomInteger(0, 4) === 0
                ? faker.helpers.arrayElement(['+', '-'])
                : null,
            type: 'REGULAR',
            value: getRandomGrade(),
          },
        }),
        studentId: student.id,
        updatedAt: now,
      }))
    }
  )

  console.log(`Creating ${gradesData.length} grades`)

  const gradeBatchSize = 1000
  const totalGradeBatches = Math.ceil(gradesData.length / gradeBatchSize)
  await runBatchesInSequence(
    gradesData,
    async (batch, batchIndex) => {
      await db
        .insertInto('grades')
        .values(
          batch.map((row) => ({
            ...row,
            data: GradeDataSchema.toStore(row.data),
          }))
        )
        .execute()
      console.log(`Inserted grade batch ${batchIndex + 1}/${totalGradeBatches}`)
      return []
    },
    gradeBatchSize
  )

  console.log(`Created ${gradesData.length} grades`)
}

const seedStudentSubjectSemesters = async (
  db: KyselyDbConnection,
  now: number,
  allStudents: SqliteEnhancedStudent[],
  regularSubjects: SqliteEnhancedSubject[],
  chosenCourseSubjectsByStudent: Map<Student['id'], Subject['id'][]>,
  seededSemesters: SqliteEnhancedSemester[]
): Promise<void> => {
  console.log('seed finale grades')

  const StudentSubjectSemestersData: SqliteEnhancedStudentSubjectSemester[] = []

  // Class-taught subjects (single-subject curriculum items) apply to every student,
  // course subjects (multi-subject curriculum items) only to the student's chosen subject.
  const classTaughtSubjectIds = regularSubjects
    .filter(
      (subject) =>
        !checkCurriculumItemHasMultipleSubjects(subject.id as Subject['id'])
    )
    .map((subject) => subject.id as Subject['id'])

  allStudents.forEach((student) => {
    const subjectIdsForStudent = [
      ...classTaughtSubjectIds,
      ...(chosenCourseSubjectsByStudent.get(student.id as Student['id']) ?? []),
    ]

    seededSemesters.forEach((semester) => {
      subjectIdsForStudent.forEach((subjectId) => {
        StudentSubjectSemestersData.push({
          createdAt: now,
          data: StudentSubjectSemesterDataSchema.currentSchema.decode({
            achievementLevel: null,
            grades: {
              exam: {
                finalGrade: {
                  value: '',
                },
                oralExam: {
                  value: '',
                },
                writtenExam: {
                  value: '',
                },
                yearlyGrade: {
                  value: '',
                },
              },
              reportGrade: {
                type: 'REGULAR',
                value: getRandomGrade(),
              },
            },
          }),
          semesterId: semester.id,
          studentId: student.id,
          subjectId,
          updatedAt: now,
        })
      })
    })
  })

  console.log(`Creating ${StudentSubjectSemestersData.length} finale grades`)

  const finaleBatchSize = 1000
  const totalFinaleBatches = Math.ceil(
    StudentSubjectSemestersData.length / finaleBatchSize
  )
  await runBatchesInSequence(
    StudentSubjectSemestersData,
    async (batch, batchIndex) => {
      await db
        .insertInto('student_subject_semesters')
        .values(
          batch.map((row) => ({
            ...row,
            data: StudentSubjectSemesterDataSchema.toStore(row.data),
          }))
        )
        .execute()
      console.log(
        `Inserted finale grade batch ${batchIndex + 1}/${totalFinaleBatches}`
      )
      return []
    },
    finaleBatchSize
  )

  console.log(`Created ${StudentSubjectSemestersData.length} finale grades`)
}

export const seedTestData = async ({ db }: { db: KyselyDbConnection }) => {
  const schoolYearId = guessSchoolYearByDate(new Date()).id

  console.time('seed-test-data')
  const now = Date.now()

  await clearAll(db)
  const [defaultAdminUser, seededUser] = await seedUsersTable(db, now)
  await seedSettingsTable(db, now)

  const { semesters: seededSemesters } = await seedSchoolYearAndSemesters(
    db,
    now,
    schoolYearId,
    schoolYearId
  )

  console.log('seed default grade scale')
  const gradeScale = await seedGradeScalesTable(db, now)

  console.log('seed default calculation settings')
  const calculationSetting = await seedCalculationSettingsTable(
    db,
    now,
    gradeScale.id
  )

  console.log('seed default comment templates')
  await seedTextTemplatesTable(db, now)

  console.log('seed curriculum items')
  const {
    curriculumItems: seededCurriculumItems,
    subjects: seededSubjects,
    subjectSemesters: seededSubjectSemesters,
    teachingGroups: seededTeachingGroups,
  } = await seedRegularCurriculumAndSubjects(
    db,
    now,
    calculationSetting,
    seededSemesters,
    schoolYearId
  )

  console.log(
    'seeded',
    seededCurriculumItems.length + 1,
    'curriculum items with',
    seededSubjectSemesters.length,
    'semester subjects'
  )

  console.log('seed teachers')
  const allTeachers = await seedTeachersTable(
    db,
    now,
    defaultAdminUser,
    seededUser,
    seededSubjects
  )
  console.log(`Created ${allTeachers.length} teachers total`)

  console.log('create users for teachers')
  const teacherUsers = await seedTeacherUsersTable(db, now, allTeachers)
  const seededUsers = [defaultAdminUser, seededUser, ...teacherUsers]
  await seedAuditTable(
    db,
    seededUsers.map((user) => ({ id: user.id as User['id'] }))
  )

  console.log('seeding class groups')
  const seededClassGroups = await seedClassGroupsTable(
    db,
    now,
    schoolYearId,
    allTeachers,
    seededSemesters
  )

  console.log(
    'seeded',
    seededClassGroups.length,
    'class groups',
    seededClassGroups
      .map(
        (g) =>
          `${g.data.gradeLevel + (schoolYearId - g.schoolYearId)}${String.fromCharCode(65 + g.groupIndex)}`
      )
      .join(', ')
  )

  console.log('seed students')
  const { students: seededStudents, studentsByClassGroup } =
    await seedStudentsAndMemberships(
      db,
      now,
      seededClassGroups,
      seededSemesters
    )
  console.log('seeded', seededStudents.length, 'students')

  console.log('seed students to rel/philo teaching groups')
  const {
    chosenCourseSubjectsByStudent: chosenCourseSubjectByStudent,
    teachingGroupStudentMap,
  } = await seedStudentSubjectAssignments({
    allStudents: seededStudents,
    db,
    now,
    seededClassGroups,
    seededSemesters,
    studentsByClassGroup,
    subjectSemesters: seededSubjectSemesters,
    subjects: seededSubjects,
    teachingGroups: seededTeachingGroups,
  })

  console.log('assign teachers to subject groups')
  const subjectTeacherAssignments = await seedSubjectTeachers(
    db,
    now,
    allTeachers,
    seededSubjects,
    seededSubjectSemesters,
    seededClassGroups,
    seededTeachingGroups
  )
  console.log(
    `Created ${subjectTeacherAssignments.length} subject group teacher assignments`
  )

  console.log('seed assessments and grades')
  await seedAssessmentsAndGrades(
    db,
    now,
    seededSubjects,
    seededTeachingGroups,
    seededClassGroups,
    seededSemesters,
    studentsByClassGroup,
    teachingGroupStudentMap,
    seededStudents
  )

  await seedStudentSubjectSemesters(
    db,
    now,
    seededStudents,
    seededSubjects,
    chosenCourseSubjectByStudent,
    seededSemesters
  )

  console.timeEnd('seed-test-data')
}
