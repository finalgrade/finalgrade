import { Button } from '@repo/ui/components/button.js'
import type { FC } from 'react'
import {
  useImporterStore,
  useResetImporterStore,
  useUpdateCurrentStep,
} from '../store/store.jsx'

export type ImporterNavigationProps = {
  children?: React.ReactNode
}

export const Navigation: FC<ImporterNavigationProps> = ({ children }) => {
  const currentStep = useImporterStore((state) => state.meta.currentStep)
  const resetImporterStore = useResetImporterStore()
  const updateCurrentStep = useUpdateCurrentStep()
  const canNavigateBack = currentStep > 0
  const canNavigateNext = useImporterStore((state) => {
    return state.meta.currentStep < state.meta.totalSteps - 1
  })

  return (
    <footer className="flex justify-between border-t border-gray-200 p-4">
      <div>
        <Button
          label="reset"
          onClick={() => {
            resetImporterStore()
          }}
          variant="link"
        >
          abbrechen
        </Button>
      </div>
      <div className="flex items-center gap-2">
        {canNavigateBack && (
          <Button
            disabled={!canNavigateBack}
            onClick={() => {
              updateCurrentStep(-1)
            }}
            variant="ghost"
          >
            zurück
          </Button>
        )}

        {canNavigateNext && (
          <Button
            disabled={!canNavigateNext}
            onClick={() => {
              updateCurrentStep(1)
            }}
            variant="primary"
          >
            weiter
          </Button>
        )}

        {children}
      </div>
    </footer>
  )
}
