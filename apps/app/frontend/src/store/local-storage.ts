import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import { createTypedLocalStorage } from '@/lib/create-typed-ls.js'

export interface TypedLocalStorage {
  schoolYear: SchoolYearId | null
}

// Create typed local storage instance using the generic function
const { typedLocalStorage, useTypedLocalStorage } =
  createTypedLocalStorage<TypedLocalStorage>()

export { typedLocalStorage, useTypedLocalStorage }
