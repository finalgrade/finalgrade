import { type Kysely, sql } from 'kysely'
import type { StoreContext } from '#api/library/context/stores.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import { createSnapshotFileStore } from '../../files/snapshots.js'
import { createTemplatePackageStore } from '../../template-files/index.js'
import type { SqliteDB } from '../kysely/db.js'
import {
  createDbConnectionProxy,
  withDbConnection,
} from '../kysely/db-context.js'
import { createAssessmentStore } from './assessment-store.js'
import { createAuditStore } from './audit-store.js'
import { createCalculationSettingsStore } from './calculation-settings-store.js'
import { createClassGroupStore } from './class-group-store.js'
import { createClassGroupTeacherStore } from './class-group-teacher-store.js'
import { createCourseConfigStore } from './course-config-store.js'
import { createCurriculumItemSemesterStore } from './curriculum-item-semester-store.js'
import { createCurriculumItemStore } from './curriculum-item-store.js'
import { createGradeStore } from './grade-store.js'
import { createGradeScaleStore } from './gradescale-store.js'
import { createPasswordResetTokenStore } from './password-reset-token-store.js'
import { createSemesterStore } from './semester-store.js'
import { createSessionStore } from './session-store.js'
import { createSettingsStore } from './settings-store.js'
import { createStudentExamComponentStore } from './student-exam-component-store.js'
import { createStudentExamStore } from './student-exam-store.js'
import { createStudentExamSubjectStore } from './student-exam-subject-store.js'
import { createStudentSemesterStore } from './student-semester-store.js'
import { createStudentStore } from './student-store.js'
import { createStudentSubjectAssignmentStore } from './student-subject-assignment-store.js'
import { createStudentSubjectSemesterStore } from './student-subject-semester-store.js'
import { createSubjectSemesterStore } from './subject-semester-store.js'
import { createSubjectStore } from './subject-store.js'
import { createTeacherStore } from './teacher-store.js'
import { createTeacherSubjectAssignmentStore } from './teacher-subject-assignment-store.js'
import { createTeachingGroupStore } from './teaching-group-store.js'
import { createTemplateSemesterStore } from './template-semester-store.js'
import { createTemplateStore } from './template-store.js'
import { createTextTemplateStore } from './text-template-store.js'
import { createUploadStore } from './upload-store.js'
import { createUserStore } from './user-store.js'

export const createStoreContext = async (
  db: Kysely<SqliteDB>,
  systemCtx: SystemContext
): Promise<StoreContext> => {
  // every store below gets a proxy, so it transparently follows the currently active transaction
  const connection = createDbConnectionProxy(db)

  return {
    assessments: createAssessmentStore(connection),
    audits: createAuditStore(connection),
    calculationSettings: createCalculationSettingsStore(connection),
    checkDatabaseConnection: async () => {
      try {
        const res = await sql`select 1`.execute(db)
        return res.rows.length > 0
      } catch {
        return false
      }
    },
    classGroups: createClassGroupStore(connection),
    classGroupTeachers: createClassGroupTeacherStore(connection),
    courseConfigs: createCourseConfigStore(connection),
    curriculumItemSemesters: createCurriculumItemSemesterStore(connection),
    curriculumItems: createCurriculumItemStore(connection),
    gradeScales: createGradeScaleStore(connection),
    grades: createGradeStore(connection),
    passwordResetTokens: createPasswordResetTokenStore(connection),
    semesters: createSemesterStore(connection),
    sessions: createSessionStore(connection),
    settings: createSettingsStore(connection),
    snapshots: createSnapshotFileStore(systemCtx),
    studentExamComponents: createStudentExamComponentStore(connection),
    studentExamSubjects: createStudentExamSubjectStore(connection),
    studentExams: createStudentExamStore(connection),
    studentSemesters: createStudentSemesterStore(connection),
    studentSubjectAssignments: createStudentSubjectAssignmentStore(connection),
    studentSubjectSemesters: createStudentSubjectSemesterStore(connection),
    students: createStudentStore(connection),
    subjectSemesters: createSubjectSemesterStore(connection),
    subjects: createSubjectStore(connection),
    teacherSubjectAssignments: createTeacherSubjectAssignmentStore(connection),
    teachers: createTeacherStore(connection),
    teachingGroups: createTeachingGroupStore(connection),
    templatePackages: createTemplatePackageStore(systemCtx),
    templateSemesters: createTemplateSemesterStore(connection),
    templates: createTemplateStore(connection),
    textTemplates: createTextTemplateStore(connection),
    transactions: {
      start: async (cb) => {
        return db
          .transaction()
          .execute((trx) => withDbConnection(trx, () => cb()))
      },
    },
    uploads: createUploadStore(connection),
    users: createUserStore(connection),
  }
}
