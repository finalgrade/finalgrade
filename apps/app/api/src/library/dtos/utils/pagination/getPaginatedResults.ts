import { z } from 'zod'

interface Edge<T extends Node> {
  node: T
  cursor: string
}

export interface PaginatedResult<T extends Node> {
  edges: Edge<T>[]
  pageInfo: PageInfo
}

export const PaginationInputSchema = z.object({
  after: z.string().optional(),
  first: z.number().optional(),
  last: z.number().optional(),
})

type PaginationInput = z.infer<typeof PaginationInputSchema>

const NodeSchema = z.object({
  id: z.string(),
})

type Node = z.infer<typeof NodeSchema>

const PageInfoSchema = z.object({
  endCursor: z.string().nullable(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
  startCursor: z.string().nullable(),
})

type PageInfo = z.infer<typeof PageInfoSchema>

export const createPaginatedResultSchema = <T extends typeof NodeSchema>(
  schema: T
) => {
  return z.object({
    edges: z
      .object({
        cursor: z.string(),
        node: schema,
      })
      .array(),
    pageInfo: PageInfoSchema,
  })
}

export const getPaginatedResults = <T extends Node>(
  elements: T[],
  { first, last, after }: PaginationInput
): PaginatedResult<T> => {
  let startIndex = 0
  let endIndex = elements.length - 1

  if (after) {
    const cursorIndex = elements.findIndex((element) => element.id === after)
    if (cursorIndex !== -1) {
      startIndex = cursorIndex + 1
    }
  }

  if (first !== undefined) {
    endIndex = startIndex + first - 1
  } else if (last !== undefined) {
    startIndex = Math.max(0, endIndex - last + 1)
  }

  const paginatedElements = elements.slice(startIndex, endIndex + 1)

  const edges = paginatedElements.map((element) => ({
    cursor: element.id,
    node: element,
  }))

  const pageInfo: PageInfo = {
    endCursor:
      paginatedElements.length > 0
        ? paginatedElements[paginatedElements.length - 1]!.id
        : null,
    hasNextPage: endIndex < elements.length - 1,
    hasPreviousPage: startIndex > 0,
    startCursor: paginatedElements.length > 0 ? paginatedElements[0]!.id : null,
  }

  return {
    edges,
    pageInfo,
  }
}
