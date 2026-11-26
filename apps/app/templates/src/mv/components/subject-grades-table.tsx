import { tw } from 'finalgrade/studio'
import type { FC } from 'react'
import { Grade } from './grade.jsx'
import type { SubjectGradeTableEntry } from './mv-report/data/types.js'

export const SubjectGradesTable: FC<{
  subjects: SubjectGradeTableEntry[]
  cols: '1' | '2'
}> = ({ subjects, cols }) => {
  return (
    <ul
      className={tw(
        'grid gap-x-10 gap-y-4',
        cols === '1' ? 'grid-cols-1' : 'grid-cols-2'
      )}
    >
      {subjects.map((subject) => {
        return (
          <li
            key={subject.displayName}
            className="flex items-center justify-between gap-6"
          >
            <div className="w-3/5">
              <div>
                {subject.displayName}
                {subject.suffix}
              </div>
              {subject.info && (
                <span className="text-sm text-balance text-gray-600">
                  {subject.info}
                </span>
              )}
            </div>
            <div className="w-2/5">
              <Grade value={subject.reportGradeValue} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
