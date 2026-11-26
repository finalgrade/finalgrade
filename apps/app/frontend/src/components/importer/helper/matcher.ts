import { cleanDisplayName } from '@repo/api/library/cleaner/helper/clean-display-name.js'
import { toIsoDateString } from '@repo/api/library/helper/schema.js'
import { shortenHumanFirstName } from '@repo/api/library/services/document/human-name-helper.js'
import type { ImporterExistingDataOutput } from '@repo/api/library/services/import/dto/output.js'
import { distance } from 'fastest-levenshtein'
import type {
  ImporterClassGroupResult,
  ImporterCourseResult,
  ImporterStudentResult,
  ImporterSubjectResult,
  ImporterTeacherResult,
  ImporterTeachingGroupResult,
} from '../store/types.js'

const calculateSimilarity = (a: string, b: string): number => {
  const dist = distance(a, b)
  const maxLen = Math.max(a.length, b.length)
  return 1 - dist / maxLen // 1 = exact match, 0 = completely different
}

const isIdEqual = (a: string, b: string): boolean => {
  return a === b
}

export const matchStudent = (
  studentA: ImporterStudentResult,
  studentB: ImporterExistingDataOutput['students'][number]
): boolean => {
  if (isIdEqual(studentA.sourceId, studentB.id)) {
    return true
  }

  const dateOfBirthA = studentA.dateOfBirth
    ? toIsoDateString(new Date(studentA.dateOfBirth))
    : null

  const dateOfBirthB = studentB.dateOfBirth
    ? toIsoDateString(new Date(studentB.dateOfBirth))
    : null

  if (dateOfBirthA && dateOfBirthB && dateOfBirthA !== dateOfBirthB) {
    return false
  }

  const fullNameA = cleanDisplayName(
    `${studentA.firstName} ${studentA.lastName}`
  ).toLowerCase()

  const fullNameB = cleanDisplayName(
    `${studentB.firstName} ${studentB.lastName}`
  ).toLowerCase()

  if (fullNameA === fullNameB) {
    return true
  }

  const shortFirstNameA = shortenHumanFirstName(studentA.firstName)
  const shortFirstNameB = shortenHumanFirstName(studentB.firstName)

  const fullShortNameA = cleanDisplayName(
    `${shortFirstNameA} ${studentA.lastName}`
  ).toLowerCase()

  const fullShortNameB = cleanDisplayName(
    `${shortFirstNameB} ${studentB.lastName}`
  ).toLowerCase()

  const similarity = calculateSimilarity(fullShortNameA, fullShortNameB)

  if (
    similarity >= 0.8 &&
    dateOfBirthA &&
    dateOfBirthB &&
    dateOfBirthA === dateOfBirthB
  ) {
    return true
  }

  if (similarity >= 0.9) {
    return true
  }

  return false
}

export const matchTeacher = (
  teacherA: ImporterTeacherResult,
  teacherB: ImporterExistingDataOutput['teachers'][number]
): boolean => {
  if (isIdEqual(teacherA.sourceId, teacherB.id)) {
    return true
  }

  const fullNameA = cleanDisplayName(
    `${teacherA.firstName} ${teacherA.lastName}`
  ).toLowerCase()

  const fullNameB = cleanDisplayName(
    `${teacherB.firstName} ${teacherB.lastName}`
  ).toLowerCase()

  if (fullNameA === fullNameB) {
    return true
  }

  const shortFirstNameA = shortenHumanFirstName(teacherA.firstName)
  const shortFirstNameB = shortenHumanFirstName(teacherB.firstName)

  const fullShortNameA = cleanDisplayName(
    `${shortFirstNameA} ${teacherA.lastName}`
  ).toLowerCase()

  const fullShortNameB = cleanDisplayName(
    `${shortFirstNameB} ${teacherB.lastName}`
  ).toLowerCase()

  const similarity = calculateSimilarity(fullShortNameA, fullShortNameB)

  if (similarity >= 0.9) {
    return true
  }

  const teacherBAlias = teacherB.alias.map((a) => a.toLowerCase())

  if (
    teacherA.alias.some((a) => teacherBAlias.some((b) => a.toLowerCase() === b))
  ) {
    return true
  }

  return false
}

export const matchSubject = (
  nameA: ImporterSubjectResult,
  nameB: ImporterExistingDataOutput['subjects'][number]
): boolean => {
  if (isIdEqual(nameA.sourceId, nameB.id)) {
    return true
  }

  const cleanNameA = cleanDisplayName(nameA.displayName).toLowerCase()
  const cleanNameB = cleanDisplayName(nameB.displayName).toLowerCase()

  if (cleanNameA === cleanNameB) {
    return true
  }

  const similarity = calculateSimilarity(cleanNameA, cleanNameB)

  if (similarity >= 0.8) {
    return true
  }

  if (cleanNameA.includes(cleanNameB) || cleanNameB.includes(cleanNameA)) {
    return true
  }

  return false
}

export const matchClassGroup = (
  classGroupA: ImporterClassGroupResult,
  classGroupB: ImporterExistingDataOutput['classGroups'][number]
): boolean => {
  if (isIdEqual(classGroupA.sourceId, classGroupB.id)) {
    return true
  }

  if (
    classGroupA.gradeLevel === classGroupB.gradeLevel &&
    classGroupA.index === classGroupB.index
  ) {
    return true
  }

  return false
}

export const matchTeachingGroup = (
  teachingGroupA: ImporterTeachingGroupResult,
  teachingGroupB: ImporterExistingDataOutput['teachingGroups'][number]
): boolean => {
  if (isIdEqual(teachingGroupA.sourceId, teachingGroupB.id)) {
    return true
  }

  const isSameGradeLevelAndSubject =
    teachingGroupA.gradeLevels.toSorted().join(',') ===
      teachingGroupB.gradeLevels.toSorted().join(',') &&
    teachingGroupA.subjectId === teachingGroupB.subjectId

  if (!isSameGradeLevelAndSubject) {
    return false
  }

  if (teachingGroupA.index === teachingGroupB.index) {
    return true
  }

  return false
}

export const matchCourseWithSubjectItem = (
  course: ImporterCourseResult,
  subjectItem: ImporterExistingDataOutput['subjectItems'][number]
): boolean => {
  if (course.targetSubjectItemId === subjectItem.id) {
    return true
  }

  if (
    course.gradeLevel === subjectItem.subjectConfig.gradeLevel &&
    course.subjectId === subjectItem.subject.id &&
    course.groupingMode === subjectItem.subjectConfig.groupingMode
  ) {
    return true
  }

  return false
}
