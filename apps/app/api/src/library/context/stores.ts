import type { MaybeArray } from '@repo/utils'
import type { Assessment } from '../entites/assessment/assessment.js'
import type { AuditAction } from '../entites/audit/actions.js'
import type { Audit } from '../entites/audit/audit.js'
import type { CalculationSetting } from '../entites/calculation-settings/calculation-settings.js'
import type { ClassGroup } from '../entites/class-group/class-group.js'
import type { ClassGroupTeacher } from '../entites/class-group-teacher/class-group-teacher.js'
import type { CourseConfig } from '../entites/course-config/course-config.js'
import type { CurriculumItem } from '../entites/curriculum-item/curriculum-item.js'
import type { CurriculumItemSemester } from '../entites/curriculum-item-semester/curriculum-item-semester.js'
import type { Grade } from '../entites/grade/grade.js'
import type { GradeScale } from '../entites/grade-scale/grade-scale.js'
import type { GradeLevel } from '../entites/gradelevel/gradelevel.js'
import type { PasswordResetToken } from '../entites/password-reset-token/password-reset-token.js'
import type { SchoolYearId } from '../entites/semester/school-year-id.js'
import type { Semester } from '../entites/semester/semester.js'
import type { Session } from '../entites/session/session.js'
import type { EducationTrack } from '../entites/settings/education-tracks.js'
import type { Settings } from '../entites/settings/settings.js'
import type { Snapshot } from '../entites/snapshot/snapshot.js'
import type { Student } from '../entites/student/student.js'
import type { StudentExam } from '../entites/student-exam/student-exam.js'
import type { StudentExamComponent } from '../entites/student-exam-component/student-exam-component.js'
import type { StudentExamSubject } from '../entites/student-exam-subject/student-exam-subject.js'
import type { StudentSemester } from '../entites/student-semester/student-semester.js'
import type { StudentSubjectAssignment } from '../entites/student-subject-assignment/subject-assignment.js'
import type { StudentSubjectSemester } from '../entites/student-subject-semester/student-subject-semester.js'
import type { Subject } from '../entites/subject/subject.js'
import type { SubjectSemester } from '../entites/subject-semester/subject-semester.js'
import type { Teacher } from '../entites/teacher/teacher.js'
import type { TeacherSubjectAssignment } from '../entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { TeachingGroup } from '../entites/teaching-groups/teaching-group.js'
import type { TemplateSemester } from '../entites/template-semester/template-semester.js'
import type { Template } from '../entites/templates/template.js'
import type { TemplatesPackage } from '../entites/templates-input/template-package.js'
import type { TemplatesManifest } from '../entites/templates-input/templates-manifest.js'
import type { TextTemplate } from '../entites/text-template/text-template.js'
import type { Upload } from '../entites/uploads/upload.js'
import type { User } from '../entites/user/user.js'

export interface StoreContext {
  assessments: AssessmentStore
  classGroups: ClassGroupStore
  calculationSettings: CalculationSettingsStore
  textTemplates: TextTemplateStore
  curriculumItems: CurriculumItemStore
  studentSubjectSemesters: StudentSubjectSemesterStore
  courseConfigs: CourseConfigStore
  grades: GradeStore
  gradeScales: GradeScaleStore
  semesters: SemesterStore
  sessions: SessionStore
  settings: SettingsStore
  students: StudentStore
  studentExams: StudentExamStore
  studentExamSubjects: StudentExamSubjectStore
  studentExamComponents: StudentExamComponentStore
  studentSubjectAssignments: StudentSubjectAssignmentStore
  studentSemesters: StudentSemesterStore
  curriculumItemSemesters: CurriculumItemSemesterStore
  subjectSemesters: SubjectSemesterStore
  passwordResetTokens: PasswordResetTokenStore
  subjects: SubjectStore
  teacherSubjectAssignments: TeacherSubjectAssignmentStore
  teachers: TeacherStore
  classGroupTeachers: ClassGroupTeacherStore
  teachingGroups: TeachingGroupStore
  templates: TemplateStore
  templateSemesters: TemplateSemesterStore
  templatePackages: TemplatePackageStore
  users: UserStore
  uploads: UploadStore
  transactions: {
    start<T>(cb: () => Promise<T>): Promise<T>
  }
  snapshots: SnapshotStore
  audits: AuditStore
  checkDatabaseConnection: () => Promise<boolean>
}

export interface StudentExamStore {
  getAll: (input?: {
    ids?: StudentExam['id'][]
    semesterIds?: Semester['id'][]
    studentIds?: Student['id'][]
  }) => Promise<StudentExam[]>
  upsert: (input: MaybeArray<StudentExam>) => Promise<StudentExam[]>
}

export interface StudentExamSubjectStore {
  getAll: (input?: {
    ids?: StudentExamSubject['id'][]
    examIds?: StudentExam['id'][]
    subjectIds?: Subject['id'][]
  }) => Promise<StudentExamSubject[]>
  upsert: (input: MaybeArray<StudentExamSubject>) => Promise<StudentExamSubject[]>
  delete: (input: MaybeArray<StudentExamSubject['id']>) => Promise<void>
}

export interface StudentExamComponentStore {
  getAll: (input?: {
    ids?: StudentExamComponent['id'][]
    examSubjectIds?: StudentExamSubject['id'][]
  }) => Promise<StudentExamComponent[]>
  upsert: (input: MaybeArray<StudentExamComponent>) => Promise<StudentExamComponent[]>
  delete: (input: MaybeArray<StudentExamComponent['id']>) => Promise<void>
}

export interface AssessmentStore {
  getById: (id: Assessment['id']) => Promise<Assessment | null>
  getAll: (
    opts?: Partial<{
      ids: Assessment['id'][]
      subjectIds: Subject['id'][]
      classGroupIds: ClassGroup['id'][]
      teachingGroupIds: TeachingGroup['id'][]
      semesterIds: Semester['id'][]
    }>
  ) => Promise<Assessment[]>
  getByStudentId(input: {
    studentIds: Student['id'][]
    semesterIds: Semester['id'][]
  }): Promise<Assessment[]>
  upsert(input: Assessment[]): Promise<Assessment[]>
  delete: (ids: MaybeArray<Assessment['id']>) => Promise<void>
}

export interface GradeScaleStore {
  getById: (id: GradeScale['id']) => Promise<GradeScale | null>
  getAll: (opts?: { ids?: GradeScale['id'][] }) => Promise<GradeScale[]>
  upsert(inut: MaybeArray<GradeScale>): Promise<GradeScale[]>
  delete: (id: MaybeArray<GradeScale['id']>) => Promise<void>
}

export interface CalculationSettingsStore {
  getById: (
    id: CalculationSetting['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<CalculationSetting | null>
  getAll: (opts?: {
    ids?: CalculationSetting['id'][]
    includeDeleted?: boolean
  }) => Promise<CalculationSetting[]>
  upsert(inut: MaybeArray<CalculationSetting>): Promise<CalculationSetting[]>
  delete: (id: MaybeArray<CalculationSetting['id']>) => Promise<void>
  purge: (id: MaybeArray<CalculationSetting['id']>) => Promise<void>
}

export interface ClassGroupStore {
  getById: (
    id: ClassGroup['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<ClassGroup | null>
  getAll: (
    opts?: Partial<{
      ids: ClassGroup['id'][]
      schoolYearIds: SchoolYearId[]
      index: number[]
      includeDeleted?: boolean
    }>
  ) => Promise<ClassGroup[]>
  upsert: (input: MaybeArray<ClassGroup>) => Promise<ClassGroup[]>
  delete: (id: MaybeArray<ClassGroup['id']>) => Promise<void>
  purge: (id: MaybeArray<ClassGroup['id']>) => Promise<void>
}

export interface TextTemplateStore {
  getById: (id: TextTemplate['id']) => Promise<TextTemplate | null>
  getAll: () => Promise<TextTemplate[]>
  upsert: (input: MaybeArray<TextTemplate>) => Promise<TextTemplate[]>
  delete: (id: MaybeArray<TextTemplate['id']>) => Promise<void>
}

export interface CurriculumItemStore {
  getById: (
    id: CurriculumItem['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<CurriculumItem | null>
  getAll: (opts?: {
    ids?: CurriculumItem['id'][]
    includeDeleted?: boolean
  }) => Promise<CurriculumItem[]>
  upsert: (input: MaybeArray<CurriculumItem>) => Promise<CurriculumItem[]>
  delete: (id: MaybeArray<CurriculumItem['id']>) => Promise<void>
  purge: (id: MaybeArray<CurriculumItem['id']>) => Promise<void>
}

export interface StudentSubjectSemesterStore {
  getAll: (opts?: {
    subjectIds?: Subject['id'][]
    semesterIds?: Semester['id'][]
    studentIds?: Student['id'][]
  }) => Promise<StudentSubjectSemester[]>
  upsert: (
    input: MaybeArray<StudentSubjectSemester>
  ) => Promise<StudentSubjectSemester[]>
  delete: (
    input: MaybeArray<{
      subjectId: Subject['id']
      semesterId: Semester['id']
      studentId: Student['id']
    }>
  ) => Promise<void>
}

export interface CourseConfigStore {
  getAll: (opts?: {
    subjectIds?: Subject['id'][]
    schoolYearIds?: SchoolYearId[]
    classGroupIds?: ClassGroup['id'][]
    teachingGroupIds?: TeachingGroup['id'][]
  }) => Promise<CourseConfig[]>
  upsert: (input: MaybeArray<CourseConfig>) => Promise<CourseConfig[]>
  delete: (
    input: MaybeArray<{
      subjectId: Subject['id']
      schoolYearId: SchoolYearId
      classGroupId: ClassGroup['id'] | null
      teachingGroupId: TeachingGroup['id'] | null
    }>
  ) => Promise<void>
}

export interface GradeStore {
  getAll: (
    opts?: Partial<{
      assessmentIds: Assessment['id'][]
      studentIds: Student['id'][]
    }>
  ) => Promise<Grade[]>
  upsert: (input: MaybeArray<Grade>) => Promise<Grade[]>
  delete: (
    input: MaybeArray<{
      assessmentId: Assessment['id']
      studentId: Student['id']
    }>
  ) => Promise<void>
}

export interface SemesterStore {
  getById: (
    id: Semester['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<Semester | null>
  getAll: (opts?: {
    ids?: Semester['id'][]
    schoolYearIds?: SchoolYearId[]
    includeDeleted?: boolean
  }) => Promise<Semester[]>
  upsert: (input: MaybeArray<Semester>) => Promise<Semester[]>
  delete: (id: MaybeArray<Semester['id']>) => Promise<void>
  purge: (id: MaybeArray<Semester['id']>) => Promise<void>
}

export interface SettingsStore {
  get: () => Promise<Settings>
  update: (data: Partial<Settings>) => Promise<Settings>
}

export interface StudentStore {
  getById: (
    id: Student['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<Student | null>
  getByTeachingGroupId: (input: {
    teachingGroupIds: TeachingGroup['id'][]
    semesterIds: Semester['id'][]
  }) => Promise<
    Array<{
      student: Student
      semesterId: Semester['id'] | null
    }>
  >
  getByClassGroupId: (input: {
    groupIds: ClassGroup['id'][]
    semesterIds: Semester['id'][]
  }) => Promise<Student[]>
  getAll: (
    opts?: Partial<{
      ids: Student['id'][]
      firstName: string
      lastName: string
      active: boolean
      semesterId: Semester['id']
      includeDeleted?: boolean
    }>
  ) => Promise<Student[]>
  upsert: (input: MaybeArray<Student>) => Promise<Student[]>
  delete: (id: MaybeArray<Student['id']>) => Promise<void>
  purge: (id: MaybeArray<Student['id']>) => Promise<void>
}

export interface SubjectStore {
  getById: (
    id: Subject['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<Subject | null>
  getAll: (
    opts?: Partial<{
      curriculumItemId: CurriculumItem['id']
      includeDeleted?: boolean
    }>
  ) => Promise<Subject[]>
  upsert: (input: MaybeArray<Subject>) => Promise<Subject[]>
  delete: (id: MaybeArray<Subject['id']>) => Promise<void>
  purge: (id: MaybeArray<Subject['id']>) => Promise<void>
}

export interface CurriculumItemSemesterKey {
  curriculumItemId: CurriculumItem['id']
  semesterId: Semester['id']
  educationTrack: EducationTrack
  gradeLevel: GradeLevel
}

export interface CurriculumItemSemesterStore {
  getById: (
    input: CurriculumItemSemesterKey,
    opts?: { includeDeleted?: boolean }
  ) => Promise<CurriculumItemSemester | null>
  getAll: (
    opts?: Partial<{
      curriculumItemIds: CurriculumItem['id'][]
      semesterIds: Semester['id'][]
      includeDeleted?: boolean
    }>
  ) => Promise<CurriculumItemSemester[]>
  upsert: (
    input: MaybeArray<CurriculumItemSemester>
  ) => Promise<CurriculumItemSemester[]>
  delete: (input: MaybeArray<CurriculumItemSemesterKey>) => Promise<void>
  purge: (input: MaybeArray<CurriculumItemSemesterKey>) => Promise<void>
}

export interface SubjectSemesterKey extends CurriculumItemSemesterKey {
  subjectId: Subject['id']
}

export interface SubjectSemesterStore {
  getAll: (
    opts?: Partial<{
      curriculumItemIds: CurriculumItem['id'][]
      subjectIds: Subject['id'][]
      semesterIds: Semester['id'][]
    }>
  ) => Promise<SubjectSemester[]>
  upsert: (input: MaybeArray<SubjectSemester>) => Promise<SubjectSemester[]>
  delete: (input: MaybeArray<SubjectSemesterKey>) => Promise<void>
}

export interface TeacherSubjectAssignmentStore {
  getById: (
    id: TeacherSubjectAssignment['id']
  ) => Promise<TeacherSubjectAssignment | null>
  getAll: (
    opts?: Partial<{
      teacherIds?: Teacher['id'][]
      subjectIds?: Subject['id'][]
      semesterIds?: Semester['id'][]
      classGroupIds?: ClassGroup['id'][]
      teachingGroupIds?: TeachingGroup['id'][]
    }>
  ) => Promise<TeacherSubjectAssignment[]>
  upsert: (
    input: MaybeArray<TeacherSubjectAssignment>
  ) => Promise<TeacherSubjectAssignment[]>
  delete: (id: MaybeArray<TeacherSubjectAssignment['id']>) => Promise<void>
  deleteAll: () => Promise<void>
}

export interface TeacherStore {
  getById: (
    id: Teacher['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<Teacher | null>
  getAll: (opts?: {
    ids?: Teacher['id'][]
    userIds?: User['id'][]
    includeDeleted?: boolean
  }) => Promise<Teacher[]>
  upsert: (input: MaybeArray<Teacher>) => Promise<Teacher[]>
  delete: (id: MaybeArray<Teacher['id']>) => Promise<void>
  purge: (id: MaybeArray<Teacher['id']>) => Promise<void>
}

export interface TeachingGroupStore {
  getById: (
    id: TeachingGroup['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<TeachingGroup | null>
  getAll: (
    opts?: Partial<{
      ids: TeachingGroup['id'][]
      schoolYearIds: SchoolYearId[]
      includeDeleted?: boolean
    }>
  ) => Promise<TeachingGroup[]>
  upsert: (input: MaybeArray<TeachingGroup>) => Promise<TeachingGroup[]>
  delete: (id: MaybeArray<TeachingGroup['id']>) => Promise<void>
  purge: (id: MaybeArray<TeachingGroup['id']>) => Promise<void>
}

export interface TemplatePackageStore {
  readAll: () => Promise<
    Array<{ package: TemplatesPackage; manifest: TemplatesManifest }>
  >
}

export interface TemplateStore {
  getByName: (name: Template['name']) => Promise<Template | null>
  getAll: () => Promise<Template[]>
  upsert: (input: MaybeArray<Template>) => Promise<Template[]>
  delete: (names: MaybeArray<Template['name']>) => Promise<void>
}

export interface TemplateSemesterStore {
  getAll: (
    opts?: Partial<{
      templateNames?: TemplateSemester['templateName'][]
      semesterIds?: Semester['id'][]
    }>
  ) => Promise<TemplateSemester[]>
  upsert: (input: MaybeArray<TemplateSemester>) => Promise<TemplateSemester[]>
  delete: (
    args: MaybeArray<{
      templateName: TemplateSemester['templateName']
      semesterId: Semester['id']
    }>
  ) => Promise<void>
}

export interface UserStore {
  getById: (
    id: User['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<User | null>
  getByUserName: (name: User['name']) => Promise<User | null>
  getAll: (opts?: {
    ids?: User['id'][]
    includeDeleted?: boolean
    name?: string[]
  }) => Promise<User[]>
  upsert: (input: MaybeArray<User>) => Promise<User[]>
  delete: (id: MaybeArray<User['id']>) => Promise<void>
  purge: (id: MaybeArray<User['id']>) => Promise<void>
}

export interface PasswordResetTokenStore {
  getByTokenHash: (
    tokenHash: PasswordResetToken['tokenHash']
  ) => Promise<PasswordResetToken | null>
  getAll: (opts?: {
    ids?: PasswordResetToken['id'][]
    userIds?: PasswordResetToken['userId'][]
  }) => Promise<PasswordResetToken[]>
  insert: (
    input: MaybeArray<Omit<PasswordResetToken, 'id'>>
  ) => Promise<PasswordResetToken[]>
  delete: (id: MaybeArray<PasswordResetToken['id']>) => Promise<void>
}

export interface StudentSemesterStore {
  getById: (input: {
    studentId: Student['id']
    semesterId: Semester['id']
  }) => Promise<StudentSemester | null>

  getAll: (
    opts?: Partial<{
      studentIds?: Student['id'][]
      semesterIds?: Semester['id'][]
      classGroupIds?: ClassGroup['id'][]
    }>
  ) => Promise<StudentSemester[]>

  upsert: (input: MaybeArray<StudentSemester>) => Promise<StudentSemester[]>

  delete: (
    input: MaybeArray<{ studentId: Student['id']; semesterId: Semester['id'] }>
  ) => Promise<void>
}

export interface ClassGroupTeacherStore {
  getById: (input: {
    teacherId: Teacher['id']
    semesterId: Semester['id']
    classGroupId: ClassGroup['id']
  }) => Promise<ClassGroupTeacher | null>

  getAll: (
    opts?: Partial<{
      teacherIds?: Teacher['id'][]
      semesterIds?: Semester['id'][]
      classGroupIds?: ClassGroup['id'][]
    }>
  ) => Promise<ClassGroupTeacher[]>

  upsert: (input: MaybeArray<ClassGroupTeacher>) => Promise<ClassGroupTeacher[]>

  delete: (
    input: MaybeArray<{
      teacherId: Teacher['id']
      semesterId: Semester['id']
      classGroupId: ClassGroup['id']
    }>
  ) => Promise<void>
}

export interface StudentSubjectAssignmentStore {
  getAll: (opts?: {
    ids?: StudentSubjectAssignment['id'][]
    semesterIds?: Semester['id'][]
    studentIds?: Student['id'][]
    subjectIds?: Subject['id'][]
    teachingGroupId?: StudentSubjectAssignment['teachingGroupId']
    curriculumItemIds?: CurriculumItem['id'][]
  }) => Promise<StudentSubjectAssignment[]>

  upsert: (
    input: MaybeArray<StudentSubjectAssignment>
  ) => Promise<StudentSubjectAssignment[]>

  deleteAll: () => Promise<void>
}

export interface SessionStore {
  getAll: (
    opts?: Partial<{
      ids?: Session['id'][]
      userIds?: Session['userId'][]
    }>
  ) => Promise<Session[]>
  getById: (id: Session['id']) => Promise<Session | null>
  upsert: (input: MaybeArray<Session>) => Promise<Session[]>
  delete: (input: MaybeArray<Session['id']>) => Promise<void>
}

export interface UploadStore {
  getById: (id: Upload['id']) => Promise<Upload | null>
  getAll: (
    opts?: Partial<{
      ids?: Upload['id'][]
      userId?: Upload['userId'][]
    }>
  ) => Promise<Upload[]>
  upsert: (input: MaybeArray<Upload>) => Promise<Upload[]>
  delete: (input: MaybeArray<Upload['id']>) => Promise<void>
}

export interface SnapshotStore {
  getAll: (
    opts?: Partial<{
      ids?: Snapshot['id'][]
    }>
  ) => Promise<Snapshot[]>
  getById: (id: Snapshot['id']) => Promise<Snapshot | null>
  upsert: (input: MaybeArray<Snapshot>) => Promise<Snapshot[]>
  delete: (input: MaybeArray<Snapshot['id']>) => Promise<void>
}

export interface AuditStore {
  getAll: (opts: { limit: number; offset: number }) => Promise<Audit[]>
  create: (input: Omit<Audit, 'id' | 'createdAt'>) => Promise<Audit>
  deleteAfter: (input: {
    actionTypes: AuditAction['type'][]
    date: Date
  }) => Promise<void>
}
