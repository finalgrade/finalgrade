import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'
import { Arrows } from './arrows.js'
import { Paper } from './components.js'

const Subject: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'flex items-center justify-center rounded-lg bg-gray-800 p-2 text-xs tracking-wider text-gray-100',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const GradeLevel: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'flex size-8 items-center justify-center rounded-full bg-gray-700 text-xs font-bold text-white',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const SummaryLine: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div className={tw('', className)} {...props}>
      {children}
    </div>
  )
}

export const CurriculumGraph = () => {
  return (
    <Arrows.Container>
      <div className="flex max-w-full justify-between gap-30">
        <div className="w-full space-y-4">
          <div className="flex justify-between gap-8">
            <Arrows.Node id="deutsch" targetIds={['deutsch-5']}>
              <Subject>Deutsch</Subject>
            </Arrows.Node>

            <Arrows.Node id="deutsch-5" targetIds={['deutsch-6']}>
              <GradeLevel>5</GradeLevel>
            </Arrows.Node>
            <Arrows.Node id="deutsch-6" targetIds={['summary']}>
              <GradeLevel>6</GradeLevel>
            </Arrows.Node>
          </div>
          <div className="flex justify-between">
            <Arrows.Node id="physik" targetIds={['physik-6']}>
              <Subject>Physik</Subject>
            </Arrows.Node>

            <Arrows.Node id="physik-6" targetIds={['summary']}>
              <GradeLevel>6</GradeLevel>
            </Arrows.Node>
          </div>
        </div>

        <Arrows.Node id="summary">
          <Paper className="w-30 flex-none space-y-2">
            <div>
              <SummaryLine>Deutsch 5a</SummaryLine>
              <SummaryLine>Deutsch 5b</SummaryLine>
            </div>

            <div>
              <SummaryLine>Deutsch 6a</SummaryLine>
              <SummaryLine>Deutsch 6b</SummaryLine>
            </div>
            <div>
              <SummaryLine>Physik 6a</SummaryLine>
              <SummaryLine>Physik 6b</SummaryLine>
            </div>
          </Paper>
        </Arrows.Node>
      </div>
    </Arrows.Container>
  )
}
