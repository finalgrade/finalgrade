import { type FC, useEffect } from 'react'
import { useImporterStore, useSetMaxSteps } from '../store/store.jsx'
import { Content } from './content.jsx'

export type ImporterStepsProps = {
  children?: React.ReactNode[]
}

export const Steps: FC<ImporterStepsProps> = ({ children }) => {
  const childIndex = useImporterStore((state) => state.meta.currentStep)
  const setMaxSteps = useSetMaxSteps()

  const childCount = Array.isArray(children) ? children.length : 0

  useEffect(() => {
    setMaxSteps(childCount)
  }, [childCount, setMaxSteps])

  if (!children || !Array.isArray(children)) {
    return <Content>children</Content>
  }

  return <Content>{children[childIndex]}</Content>
}
