import { tw } from '@repo/ui/lib/tw.js'
import { type FC, useState } from 'react'
import { range } from 'remeda'
import { Arrows } from './arrows.js'
import { Paper } from './components.js'

const PDF = () => {
  const [year] = useState(() => new Date().getFullYear())

  return (
    <Paper className="h-40 w-30 flex-none p-4 text-xs">
      <div>
        <p>Zeugnis</p>
        Schuljahr {year}/{year + 1}
      </div>
      <div className="mt-2">
        {range(0, 6).map((i) => {
          return (
            <div key={`${i}`} className="mb-2 flex gap-2">
              <div className="h-1 w-full rounded-xs bg-gray-400" />
              <div className="h-1 w-full rounded-xs bg-gray-400" />
            </div>
          )
        })}
      </div>
    </Paper>
  )
}

const Grade: FC<{
  children: string
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <div
      className={tw(
        'flex size-6 items-center justify-center rounded-lg bg-gray-100',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const Report: FC<{
  children: string
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <div
      className={tw(
        'inline-block flex-none rounded-lg bg-gray-200 p-2 text-xs text-gray-700',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const ExamGraph = () => {
  return (
    <Arrows.Container className="w-full max-w-180">
      <div className="flex h-48 w-full items-center justify-between gap-10">
        <div className="flex-1">
          <Arrows.Node id="exam-grade-1" targetIds={['exam']}>
            <Grade className="text-brand-500">1</Grade>
          </Arrows.Node>
          <Arrows.Node id="exam-grade-2" targetIds={['exam']}>
            <Grade className="translate-x-4 translate-y-8 text-brand-500">
              2
            </Grade>
          </Arrows.Node>
          <Arrows.Node id="exam-grade-3" targetIds={['exam']}>
            <Grade className="translate-x-20 -translate-y-5 text-amber-500">
              3
            </Grade>
          </Arrows.Node>
        </div>
        <div className="flex-1">
          <div className="relative flex w-30 items-center justify-center">
            <div className="absolute">
              <PDF />
            </div>
            <div className="absolute translate-3">
              <PDF />
            </div>
          </div>
          <Arrows.Node id="exam">
            <div className="size-2">*</div>
          </Arrows.Node>
        </div>
        <div className="flex-1">
          <Arrows.Node id="exam-report-1" targetIds={['exam']}>
            <Report className="translate-x-0 -translate-y-10">
              Lernentwicklungsbericht
            </Report>
          </Arrows.Node>
          <Arrows.Node id="exam-report-2" targetIds={['exam']}>
            <Report className="-translate-x-6 -translate-y-2">
              wird versetzt
            </Report>
          </Arrows.Node>
        </div>
      </div>
    </Arrows.Container>
  )
}
