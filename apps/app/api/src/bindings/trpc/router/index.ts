import { t } from '../trpc.js'
import { assessmentRouter } from './assessment-router.js'
import { auditRouter } from './audit-router.js'
import { calculationSettingsRouter } from './calculation-router.js'
import { classGroupRouter } from './class-group-router.js'
import { classGroupTeacherRouter } from './class-group-teacher-router.js'
import { courseConfigRouter } from './course-config-router.js'
import { teacherSubjectAssignmentRouter } from './course-teacher-router.js'
import { curriculumItemRouter } from './curriculum-item-router.js'
import { curriculumItemSemesterRouter } from './curriculum-item-semester-router.js'
import { documentRouter } from './document-router.js'
import { fontRouter } from './font-router.js'
import { gradeRouter } from './grade-router.js'
import { gradeScaleRouter } from './gradescale-router.js'
import { importerRouter } from './importer-route.js'
import { itemRecoveryRouter } from './item-recovery-router.js'
import { schoolYearRouter } from './school-year-router.js'
import { semesterRouter } from './semester-router.js'
import { sessionRouter } from './session-router.js'
import { settingsRouter } from './settings-router.js'
import { snapshotRouter } from './snapshot-router.js'
import { studentExamComponentRouter } from './student-exam-component-router.js'
import { studentExamRouter } from './student-exam-router.js'
import { studentExamSubjectRouter } from './student-exam-subject-router.js'
import { studentRouter } from './student-router.js'
import { studentSemesterRouter } from './student-semester-membership-router.js'
import { studentSubjectAssignmentRouter } from './student-subject-assignment-router.js'
import { studentSubjectSemesterRouter } from './student-subject-semester.js'
import { subjectRouter } from './subject-router.js'
import { subjectSemesterRouter } from './subject-semester-router.js'
import { systemRouter } from './system-router.js'
import { teacherRouter } from './teacher-router.js'
import { teachingGroupRouter } from './teaching-group-router.js'
import { templateSemestersRouter } from './template-semesters-router.js'
import { templatesRouter } from './templates-router.js'
import { textTemplateRouter } from './text-template-router.js'
import { uploadRouter } from './upload-router.js'
import { userRouter } from './user-router.js'

export const appRouter = t.router({
  assessments: assessmentRouter,
  audits: auditRouter,
  calculationSettings: calculationSettingsRouter,
  classGroups: classGroupRouter,
  classGroupTeachers: classGroupTeacherRouter,
  courseConfigs: courseConfigRouter,
  curriculumItemSemesters: curriculumItemSemesterRouter,
  curriculumItems: curriculumItemRouter,
  documents: documentRouter,
  fonts: fontRouter,
  gradeScales: gradeScaleRouter,
  grades: gradeRouter,
  importer: importerRouter,
  itemRecovery: itemRecoveryRouter,
  schoolYears: schoolYearRouter,
  semesters: semesterRouter,
  sessions: sessionRouter,
  settings: settingsRouter,
  snapshots: snapshotRouter,
  studentExamComponents: studentExamComponentRouter,
  studentExamSubjects: studentExamSubjectRouter,
  studentExams: studentExamRouter,
  studentSemesters: studentSemesterRouter,
  studentSubjectAssignments: studentSubjectAssignmentRouter,
  studentSubjectSemesters: studentSubjectSemesterRouter,
  students: studentRouter,
  subjectSemesters: subjectSemesterRouter,
  subjects: subjectRouter,
  system: systemRouter,
  teacherSubjectAssignments: teacherSubjectAssignmentRouter,
  teachers: teacherRouter,
  teachingGroups: teachingGroupRouter,
  templateSemesters: templateSemestersRouter,
  templates: templatesRouter,
  textTemplates: textTemplateRouter,
  uploads: uploadRouter,
  users: userRouter,
})

export type AppRouter = typeof appRouter
