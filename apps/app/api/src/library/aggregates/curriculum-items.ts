import type { StoreContext } from '../context/stores.js'
import type { CurriculumItem } from '../entites/curriculum-item/curriculum-item.js'
import type { CurriculumItemSemester } from '../entites/curriculum-item-semester/curriculum-item-semester.js'
import { createCurriculumItemSemesterId } from '../entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { Semester } from '../entites/semester/semester.js'
import type { Subject } from '../entites/subject/subject.js'
import type { SubjectSemester } from '../entites/subject-semester/subject-semester.js'
import { SemesterAggregate } from './semester.js'

export interface CurriculumItemSemesterAggregate
  extends CurriculumItemSemester {
  // the subjects that are offered in this grade level and education track
  subjectSemesters: SubjectSemester[]
}

export interface CurriculumItemAggregate extends CurriculumItem {
  subjects: Subject[]
  semesters: Array<{
    semester: SemesterAggregate
    // one entry per education track and grade level
    curriculumItemSemesters: CurriculumItemSemesterAggregate[]
  }>
}

export const getCurriculumItemAggregates = async (
  ctx: StoreContext,
  semesterIds: Semester['id'][],
  opts?: {
    includeDeleted?: boolean
  }
): Promise<CurriculumItemAggregate[]> => {
  const [
    settings,
    curriculumItems,
    allSubjects,
    curriculumItemSemesters,
    subjectSemesters,
    semesters,
  ] = await Promise.all([
    ctx.settings.get(),
    ctx.curriculumItems.getAll(),
    ctx.subjects.getAll({
      includeDeleted: opts?.includeDeleted || false,
    }),
    ctx.curriculumItemSemesters.getAll({ semesterIds }),
    ctx.subjectSemesters.getAll({ semesterIds }),
    SemesterAggregate.getBySemesterIds(ctx, semesterIds),
  ])

  const subjectsByCurriculumIdMap = new Map<string, Subject[]>()

  allSubjects.forEach((subject) => {
    subjectsByCurriculumIdMap
      .getOrInsert(subject.curriculumItemId, [])
      .push(subject)
  })

  const subjectSemestersMap = new Map<
    CurriculumItemSemester['id'],
    SubjectSemester[]
  >()

  subjectSemesters.forEach((subjectSemester) => {
    const parentId = createCurriculumItemSemesterId(subjectSemester)

    subjectSemestersMap.getOrInsert(parentId, []).push(subjectSemester)
  })

  const curriculumItemSemestersMap = new Map<
    string,
    CurriculumItemSemesterAggregate[]
  >()

  curriculumItemSemesters
    .filter(
      (cis) =>
        cis.gradeLevel >= settings.minGradeLevel &&
        cis.gradeLevel <= settings.maxGradeLevel
    )
    .toSorted((a, b) => a.gradeLevel - b.gradeLevel)
    .forEach((cis) => {
      curriculumItemSemestersMap
        .getOrInsert(`${cis.curriculumItemId}-${cis.semesterId}`, [])
        .push({
          ...cis,
          subjectSemesters: subjectSemestersMap.get(cis.id) ?? [],
        })
    })

  return curriculumItems.map((item) => ({
    ...item,
    semesters: semesters.map((semester) => ({
      curriculumItemSemesters:
        curriculumItemSemestersMap.get(`${item.id}-${semester.id}`) ?? [],
      semester,
    })),
    subjects: subjectsByCurriculumIdMap.get(item.id) ?? [],
  }))
}

export const getCurriculumItemAggregateById = async (
  ctx: StoreContext,
  input: {
    curriculumitemId: CurriculumItem['id']
    semesterIds: Semester['id'][]
  }
): Promise<CurriculumItemAggregate | null> => {
  const items = await getCurriculumItemAggregates(ctx, input.semesterIds, {
    includeDeleted: true,
  })
  const item = items.find((ci) => ci.id === input.curriculumitemId) || null
  return item
}
