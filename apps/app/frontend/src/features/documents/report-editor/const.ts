import z from 'zod'

export const SIDEBAR_LEFT_WIDTH = 0
export const SIDEBAR_RIGHT_WIDTH = 360
export const DEBOUNCE_MS = 1000

export const ReportDetailsTabNameSchema = z
  .enum([
    'attendance',
    'narrative-evaluation',
    'template-options',
    'comments',
    'classgroup',
  ])
  .catch('attendance')

export type TabName = z.infer<typeof ReportDetailsTabNameSchema>
