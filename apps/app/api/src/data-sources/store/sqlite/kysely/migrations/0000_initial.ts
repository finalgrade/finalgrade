import { type Kysely, sql } from 'kysely'

export const up = async (db: Kysely<any>): Promise<void> => {
  // ── Tables with no FK dependencies

  // users
  // ----------------------------------------------------------------
  await db.schema
    .createTable('users')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('email', 'text')
    .addColumn('password', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('users_name_unique')
    .unique()
    .on('users')
    .column(sql`name COLLATE NOCASE`)
    .execute()
  await db.schema
    .createIndex('users_email_unique')
    .unique()
    .on('users')
    .column(sql`email COLLATE NOCASE`)
    .execute()
  await db.schema
    .createIndex('users_deletedAt_idx')
    .on('users')
    .column('deletedAt')
    .execute()

  // gradescales
  // ----------------------------------------------------------------
  await db.schema
    .createTable('gradescales')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()

  // calculation_settings
  // ----------------------------------------------------------------
  await db.schema
    .createTable('calculation_settings')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('gradeScaleId', 'text', (col) =>
      col.references('gradescales.id').onDelete('cascade').notNull()
    )
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()

  await db.schema
    .createIndex('calculation_settings_deletedAt_idx')
    .on('calculation_settings')
    .column('deletedAt')
    .execute()
  await db.schema
    .createIndex('calculation_settings_grade_scale_idx')
    .on('calculation_settings')
    .column('gradeScaleId')
    .execute()

  // class_groups
  // ----------------------------------------------------------------
  await db.schema
    .createTable('class_groups')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('schoolYearId', 'integer', (col) => col.notNull())
    .addColumn('groupIndex', 'integer', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()

  // curriculum_items
  // ----------------------------------------------------------------
  await db.schema
    .createTable('curriculum_items')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('curriculum_items_deletedAt_idx')
    .on('curriculum_items')
    .column('deletedAt')
    .execute()

  // semesters
  // ----------------------------------------------------------------
  await db.schema
    .createTable('semesters')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('schoolYearId', 'integer', (col) => col.notNull())
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('startDate', 'text', (col) => col.notNull())
    .addColumn('endDate', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('semesters_deletedAt_idx')
    .on('semesters')
    .column('deletedAt')
    .execute()
  await db.schema
    .createIndex('semesters_schoolYearId_idx')
    .on('semesters')
    .column('schoolYearId')
    .execute()

  // settings
  // ----------------------------------------------------------------
  await db.schema
    .createTable('settings')
    .addColumn('id', 'integer', (col) => col.primaryKey().notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()

  // templates
  // ----------------------------------------------------------------
  await db.schema
    .createTable('templates')
    .addColumn('name', 'text', (col) => col.primaryKey().notNull())
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('description', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()

  // text_templates
  // ----------------------------------------------------------------
  await db.schema
    .createTable('text_templates')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()

  // ── Tables that depend on users ──────────────────────────────────────────

  // parents
  // ----------------------------------------------------------------
  await db.schema
    .createTable('parents')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('userId', 'text', (col) =>
      col.references('users.id').onDelete('set null')
    )
    .addColumn('firstName', 'text', (col) => col.notNull())
    .addColumn('lastName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()
  await db.schema
    .createIndex('parents_userId_unique')
    .unique()
    .on('parents')
    .column('userId')
    .execute()

  // students
  // ----------------------------------------------------------------
  await db.schema
    .createTable('students')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('userId', 'text', (col) =>
      col.references('users.id').onDelete('set null')
    )
    .addColumn('firstName', 'text', (col) => col.notNull())
    .addColumn('lastName', 'text', (col) => col.notNull())
    .addColumn('birthDate', 'text')
    .addColumn('active', 'integer', (col) => col.defaultTo(1).notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('students_userId_unique')
    .unique()
    .on('students')
    .column('userId')
    .execute()

  await db.schema
    .createIndex('students_deletedAt_idx')
    .on('students')
    .column('deletedAt')
    .execute()

  // teachers
  // ----------------------------------------------------------------
  await db.schema
    .createTable('teachers')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('userId', 'text', (col) =>
      col.references('users.id').onDelete('set null')
    )
    .addColumn('firstName', 'text', (col) => col.notNull())
    .addColumn('lastName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('teachers_userId_unique')
    .unique()
    .on('teachers')
    .column('userId')
    .execute()
  await db.schema
    .createIndex('teachers_deletedAt_idx')
    .on('teachers')
    .column('deletedAt')
    .execute()

  // sessions
  // ----------------------------------------------------------------
  await db.schema
    .createTable('sessions')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('userId', 'text', (col) =>
      col.references('users.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()
  await db.schema
    .createIndex('sessions_userId_idx')
    .on('sessions')
    .column('userId')
    .execute()

  // password_reset_tokens
  // ----------------------------------------------------------------
  await db.schema
    .createTable('password_reset_tokens')
    .addColumn('id', 'integer', (col) => col.primaryKey().notNull())
    .addColumn('tokenHash', 'text', (col) => col.notNull())
    .addColumn('userId', 'text', (col) =>
      col.references('users.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()
  await db.schema
    .createIndex('password_reset_tokens_tokenHash_unique')
    .unique()
    .on('password_reset_tokens')
    .column('tokenHash')
    .execute()

  // uploads
  // ----------------------------------------------------------------
  await db.schema
    .createTable('uploads')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('userId', 'text', (col) =>
      col.references('users.id').onDelete('set null')
    )
    .addColumn('mimeType', 'text', (col) => col.notNull())
    .addColumn('extension', 'text', (col) => col.notNull())
    .addColumn('sizeBytes', 'integer', (col) => col.notNull())
    .addColumn('filePath', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()
  await db.schema
    .createIndex('uploads_userId_idx')
    .on('uploads')
    .column('userId')
    .execute()

  // ── subjects depends on curriculum_items ─────────────────

  // subjects
  // ----------------------------------------------------------------
  await db.schema
    .createTable('subjects')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('curriculumItemId', 'text', (col) =>
      col.references('curriculum_items.id').onDelete('cascade').notNull()
    )
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('subjects_curriculumItem_idx')
    .on('subjects')
    .columns(['curriculumItemId'])
    .execute()
  await db.schema
    .createIndex('subjects_curriculumItem_id_unique')
    .unique()
    .on('subjects')
    .columns(['curriculumItemId', 'id'])
    .execute()
  await db.schema
    .createIndex('subjects_deletedAt_idx')
    .on('subjects')
    .column('deletedAt')
    .execute()

  //  teaching_groups
  // ----------------------------------------------------------------
  await db.schema
    .createTable('teaching_groups')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('schoolYearId', 'integer', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('teaching_groups_subjectId_idx')
    .on('teaching_groups')
    .column('subjectId')
    .execute()
  await db.schema
    .createIndex('teaching_groups_schoolYearId_idx')
    .on('teaching_groups')
    .column('schoolYearId')
    .execute()

  // assessments
  // ----------------------------------------------------------------
  await db.schema
    .createTable('assessments')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('classGroupId', 'text', (col) =>
      col.references('class_groups.id').onDelete('cascade')
    )
    .addColumn('teachingGroupId', 'text', (col) =>
      col.references('teaching_groups.id').onDelete('cascade')
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('displayName', 'text', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()
  await db.schema
    .createIndex('assessments_semesterId_idx')
    .on('assessments')
    .column('semesterId')
    .execute()
  await db.schema
    .createIndex('assessments_subjectId_idx')
    .on('assessments')
    .column('subjectId')
    .execute()
  await db.schema
    .createIndex('assessments_classGroupId_idx')
    .on('assessments')
    .column('classGroupId')
    .execute()
  await db.schema
    .createIndex('assessments_teachingGroupId_idx')
    .on('assessments')
    .column('teachingGroupId')
    .execute()

  await db.schema
    .createTable('student_exams')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('studentId', 'text', (col) =>
      col.references('students.id').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('graduationType', 'text', (col) => col.notNull())
    .addColumn('attempt', 'integer', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addUniqueConstraint('student_exam_attempt_unique', [
      'studentId',
      'semesterId',
      'graduationType',
      'attempt',
    ])
    .execute()

  await db.schema
    .createTable('student_exam_subjects')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('examId', 'text', (col) =>
      col.references('student_exams.id').onDelete('cascade').notNull()
    )
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addUniqueConstraint('student_exam_subject_unique', ['examId', 'subjectId'])
    .execute()

  await db.schema
    .createTable('student_exam_components')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('examSubjectId', 'text', (col) =>
      col.references('student_exam_subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()

  // student_subject_semesters
  // ----------------------------------------------------------------
  await db.schema
    .createTable('student_subject_semesters')
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('studentId', 'text', (col) =>
      col.references('students.id').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_student_subject_semesters', [
      'semesterId',
      'studentId',
      'subjectId',
    ])
    .execute()
  await db.schema
    .createIndex('student_subject_semesters_studentId_idx')
    .on('student_subject_semesters')
    .column('studentId')
    .execute()

  // template_semesters
  // ----------------------------------------------------------------
  await db.schema
    .createTable('template_semesters')
    .addColumn('templateName', 'text', (col) =>
      col.references('templates.name').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_template_semesters', [
      'semesterId',
      'templateName',
    ])
    .execute()
  await db.schema
    .createIndex('template_semesters_templateName_idx')
    .on('template_semesters')
    .column('templateName')
    .execute()

  // course_configs
  // ----------------------------------------------------------------
  await db.schema
    .createTable('course_configs')
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('classGroupId', 'text', (col) =>
      col.references('class_groups.id').onDelete('cascade')
    )
    .addColumn('teachingGroupId', 'text', (col) =>
      col.references('teaching_groups.id').onDelete('cascade')
    )
    .addColumn('schoolYearId', 'integer', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_course_configs', [
      'schoolYearId',
      'classGroupId',
      'teachingGroupId',
      'subjectId',
    ])
    .execute()
  await db.schema
    .createIndex('course_configs_classGroupId_idx')
    .on('course_configs')
    .column('classGroupId')
    .execute()
  await db.schema
    .createIndex('course_configs_teachingGroupId_idx')
    .on('course_configs')
    .column('teachingGroupId')
    .execute()

  // grades
  // ----------------------------------------------------------------
  await db.schema
    .createTable('grades')
    .addColumn('studentId', 'text', (col) =>
      col.references('students.id').onDelete('cascade').notNull()
    )
    .addColumn('assessmentId', 'text', (col) =>
      col.references('assessments.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_grades', ['assessmentId', 'studentId'])
    .execute()

  // student_semesters
  // ----------------------------------------------------------------
  await db.schema
    .createTable('student_semesters')
    .addColumn('studentId', 'text', (col) =>
      col.references('students.id').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('classGroupId', 'text', (col) =>
      col.references('class_groups.id').onDelete('set null')
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_student_semesters', [
      'semesterId',
      'studentId',
    ])
    .execute()

  // student_subject_assignments
  // ----------------------------------------------------------------
  await db.schema
    .createTable('student_subject_assignments')
    .addColumn('studentId', 'text', (col) =>
      col.references('students.id').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('curriculumItemId', 'text', (col) =>
      col.references('curriculum_items.id').onDelete('cascade').notNull()
    )
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('teachingGroupId', 'text', (col) =>
      col.references('teaching_groups.id').onDelete('set null')
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_student_subject_assignments', [
      'semesterId',
      'studentId',
      'curriculumItemId',
    ])
    .execute()

  await db.schema
    .createIndex('ssa_subjectId_idx')
    .on('student_subject_assignments')
    .column('subjectId')
    .execute()

  // curriculum_item_semesters
  // ----------------------------------------------------------------
  await db.schema
    .createTable('curriculum_item_semesters')
    .addColumn('curriculumItemId', 'text', (col) =>
      col.references('curriculum_items.id').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('educationTrack', 'text', (col) => col.notNull())
    .addColumn('gradeLevel', 'integer', (col) => col.notNull())
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .addPrimaryKeyConstraint('pk_curriculum_item_semesters', [
      'semesterId',
      'curriculumItemId',
      'educationTrack',
      'gradeLevel',
    ])
    .execute()
  await db.schema
    .createIndex('curriculum_item_semesters_deletedAt_idx')
    .on('curriculum_item_semesters')
    .column('deletedAt')
    .execute()
  await db.schema
    .createIndex('curriculum_item_semesters_curriculumItemId_idx')
    .on('curriculum_item_semesters')
    .column('curriculumItemId')
    .execute()

  // subject_semesters
  // ----------------------------------------------------------------
  await db.schema
    .createTable('subject_semesters')
    .addColumn('semesterId', 'text', (col) => col.notNull())
    .addColumn('curriculumItemId', 'text', (col) => col.notNull())
    .addColumn('educationTrack', 'text', (col) => col.notNull())
    .addColumn('gradeLevel', 'integer', (col) => col.notNull())
    .addColumn('subjectId', 'text', (col) => col.notNull())
    .addColumn('calculationSettingsId', 'text', (col) =>
      col.references('calculation_settings.id').onDelete('set null')
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_subject_semesters', [
      'semesterId',
      'curriculumItemId',
      'educationTrack',
      'gradeLevel',
      'subjectId',
    ])
    .addForeignKeyConstraint(
      'fk_subject_semesters_curriculum_item_semester',
      ['semesterId', 'curriculumItemId', 'educationTrack', 'gradeLevel'],
      'curriculum_item_semesters',
      ['semesterId', 'curriculumItemId', 'educationTrack', 'gradeLevel'],
      (cb) => cb.onDelete('cascade')
    )
    // ensures that the subject belongs to the curriculum item
    .addForeignKeyConstraint(
      'fk_subject_semesters_subject',
      ['curriculumItemId', 'subjectId'],
      'subjects',
      ['curriculumItemId', 'id'],
      (cb) => cb.onDelete('cascade')
    )
    .execute()
  await db.schema
    .createIndex('subject_semesters_subjectId_idx')
    .on('subject_semesters')
    .column('subjectId')
    .execute()
  await db.schema
    .createIndex('subject_semesters_calculationSettingsId_idx')
    .on('subject_semesters')
    .column('calculationSettingsId')
    .execute()

  // class_group_teachers
  // ----------------------------------------------------------------
  await db.schema
    .createTable('class_group_teachers')
    .addColumn('teacherId', 'text', (col) =>
      col.references('teachers.id').onDelete('cascade').notNull()
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('classGroupId', 'text', (col) =>
      col.references('class_groups.id').onDelete('cascade')
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_class_group_teachers', [
      'semesterId',
      'teacherId',
      'classGroupId',
    ])
    .execute()
  await db.schema
    .createIndex('ct_classgroup_idx')
    .on('class_group_teachers')
    .column('classGroupId')
    .execute()

  // teacher_subject_assignments
  // ----------------------------------------------------------------
  await db.schema
    .createTable('teacher_subject_assignments')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('subjectId', 'text', (col) =>
      col.references('subjects.id').onDelete('cascade').notNull()
    )
    .addColumn('classGroupId', 'text', (col) =>
      col.references('class_groups.id').onDelete('set null')
    )
    .addColumn('teachingGroupId', 'text', (col) =>
      col.references('teaching_groups.id').onDelete('set null')
    )
    .addColumn('semesterId', 'text', (col) =>
      col.references('semesters.id').onDelete('cascade').notNull()
    )
    .addColumn('teacherId', 'text', (col) =>
      col.references('teachers.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .execute()

  await db.schema
    .createIndex('tsa_subjectId_idx')
    .on('teacher_subject_assignments')
    .column('subjectId')
    .execute()

  await db.schema
    .createIndex('tsa_teacherId_idx')
    .on('teacher_subject_assignments')
    .column('teacherId')
    .execute()

  await db.schema
    .createIndex('tsa_semesterId_idx')
    .on('teacher_subject_assignments')
    .column('semesterId')
    .execute()

  await db.schema
    .createIndex('tsa_classGroupId_idx')
    .on('teacher_subject_assignments')
    .column('classGroupId')
    .execute()

  await db.schema
    .createIndex('tsa_teachingGroupId_idx')
    .on('teacher_subject_assignments')
    .column('teachingGroupId')
    .execute()

  // parent_students
  // ----------------------------------------------------------------
  await db.schema
    .createTable('parent_students')
    .addColumn('parentId', 'text', (col) =>
      col.references('parents.id').onDelete('cascade').notNull()
    )
    .addColumn('studentId', 'text', (col) =>
      col.references('students.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addPrimaryKeyConstraint('pk_parent_students', ['parentId', 'studentId'])
    .execute()

  // audits
  // ----------------------------------------------------------------
  await db.schema
    .createTable('audits')
    .addColumn('id', 'integer', (col) =>
      col.primaryKey().autoIncrement().notNull()
    )
    .addColumn('actionUserId', 'text', (col) =>
      col.references('users.id').onDelete('set null')
    )
    .addColumn('actionType', 'text', (col) => col.notNull())
    .addColumn('entityType', 'text', (col) => col)
    .addColumn('entityId', 'text', (col) => col)
    .addColumn('data', 'text', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .execute()

  await db.schema
    .createIndex('audits_actionUserId_idx')
    .on('audits')
    .column('actionUserId')
    .execute()

  await db.schema
    .createIndex('audits_actionType_idx')
    .on('audits')
    .column('actionType')
    .execute()

  await db.schema
    .createIndex('audits_entityType_entityId_idx')
    .on('audits')
    .columns(['entityType', 'entityId'])
    .execute()

  await db.schema
    .createIndex('audits_createdAt_idx')
    .on('audits')
    .column('createdAt')
    .execute()

  await db.schema
    .createTable('meta')
    .addColumn('schema_version', 'text', (col) => col.notNull())
    .execute()
}

export const down = async (_db: Kysely<any>): Promise<void> => {}
