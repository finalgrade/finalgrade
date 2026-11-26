export type BaseType = number | string

export interface DiffArrayResult<T extends BaseType> {
  inserts: T[]
  deletes: T[]
}

export const diffArray = <T extends BaseType>(original: T[], next: T[]) => {
  const inserts = next.filter((n) => !original.includes(n))
  const deletes = original.filter((n) => !next.includes(n))

  return {
    deletes,
    inserts,
  }
}
