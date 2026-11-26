import type { TemplateName } from '@repo/api/library/entites/templates/template.js'
import { useEffect } from 'react'
import { first } from 'remeda'
import { useSelectTemplateName } from './store/actions.js'
import { useStudioStore } from './store/store.js'
import { templatesManifest } from './templates.js'

export const EditorProvider = ({ children }: { children: React.ReactNode }) => {
  const selectedTemplateName = useStudioStore((s) => s.selectedTemplateName)
  const selectTemplateName = useSelectTemplateName()

  useEffect(() => {
    if (!selectedTemplateName) {
      const firstTemplateName = first(
        Object.keys(templatesManifest.templates) as TemplateName[]
      )

      if (firstTemplateName) {
        selectTemplateName(firstTemplateName)
      }
    }
  }, [selectedTemplateName, selectTemplateName])

  return <>{children}</>
}
