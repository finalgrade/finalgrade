import type { DocumentData } from 'finalgrade/studio'

export type DocumentDataCurriculumItem = NonNullable<
  DocumentData<any>['activeSemester']['curriculumItems'][number]
>

export const reorderForNewspaper = <T>(items: T[]): T[] => {
  const half = Math.ceil(items.length / 2)

  return Array.from({ length: items.length }, (_, i) => {
    if (i % 2 === 0) {
      return items[i / 2]
    }

    return items[half + (i - 1) / 2]
  }).filter((item): item is T => item !== undefined)
}
