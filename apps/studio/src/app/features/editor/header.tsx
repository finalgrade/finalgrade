import { IconButton } from '@repo/ui/components/icon-button.js'
import { PiSidebarSimple, PiSquareHalf } from 'react-icons/pi'
import { useSelectSemester, useSetStudioState } from './store/actions.js'
import { useDocumentData, useTemplate } from './store/hooks.js'
import { templatesPackageJson } from './templates.js'

export const Header = () => {
  const template = useTemplate()
  const documentData = useDocumentData()
  const selectSemester = useSelectSemester()

  const set = useSetStudioState()

  return (
    <>
      <div className="flex items-center gap-x-4">
        <div>
          <IconButton
            label="Collapse"
            onClick={() => {
              set((draft) => {
                draft.isLeftAsideCollapsed = !draft.isLeftAsideCollapsed
                return draft
              })
            }}
          >
            <PiSidebarSimple />
          </IconButton>
        </div>
        <div>
          <h1 className="font-semibold">{template?.displayName}</h1>
          <div className="flex items-center justify-between gap-2 text-sm text-gray-500">
            {templatesPackageJson?.name} {templatesPackageJson?.version}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-x-4">
        <ul className="flex gap-x-2">
          {documentData.semesters.map((s, index) => {
            const isActive =
              s.semester.id === documentData.activeSemester?.semester.id

            return (
              <IconButton
                key={s.semester.id}
                label={s.semester.displayName}
                variant="decent"
                colorMode={isActive ? 'brand' : 'gray'}
                size="xs"
                onClick={() => {
                  selectSemester(index)
                }}
              >
                {index + 1}
              </IconButton>
            )
          })}
        </ul>

        <IconButton
          label="Collapse"
          onClick={() => {
            set((draft) => {
              draft.isRightAsideCollapsed = !draft.isRightAsideCollapsed
              return draft
            })
          }}
        >
          <PiSquareHalf />
        </IconButton>
      </div>
    </>
  )
}
