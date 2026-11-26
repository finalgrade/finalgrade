import { IconButton } from '@repo/ui/components/icon-button.js'
import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import { Section } from '@repo/ui/components/section.js'
import { getByKey } from '@repo/utils'
import { PiArrowClockwise } from 'react-icons/pi'
import { TemplateOptions } from './forms/options.js'
import { useSetStudioState } from './store/actions.js'
import { useTemplate } from './store/hooks.js'
import { useStudioStore } from './store/store.js'
import { useTemplateSubscription } from './templates.js'

export const OptionAside = () => {
  useTemplateSubscription()

  const template = useTemplate()

  const canResetStyleOptions = useStudioStore((state) => {
    if (!state.selectedTemplateName) {
      return false
    }

    const templateOptions =
      getByKey(state.options, state.selectedTemplateName) || {}
    const styleOptions = getByKey(templateOptions, 'layout') || {}
    const values = Object.values(styleOptions)
    if (values.length === 0) {
      return false
    }
    return values.some((value) => {
      return value !== undefined
    })
  })

  const canResetSemesterOptions = useStudioStore((state) => {
    if (!state.selectedTemplateName) {
      return false
    }

    const templateOptions =
      getByKey(state.options, state.selectedTemplateName) || {}
    const semesterOptions = getByKey(templateOptions, 'semester') || {}

    const values = Object.values(semesterOptions)
    if (values.length === 0) {
      return false
    }
    return values.some((value) => {
      return value !== undefined
    })
  })

  const set = useSetStudioState()

  return (
    <ScrollArea.Root>
      <ScrollArea.Viewport>
        <Section.Root>
          <Section.Header title="Layout Options">
            <IconButton
              label="reset layout options"
              size="xs"
              onClick={() => {
                set((draft) => {
                  if (draft.selectedTemplateName) {
                    draft.options[draft.selectedTemplateName].layout = {}
                  }
                  return draft
                })
              }}
              disabled={!canResetStyleOptions}
            >
              <PiArrowClockwise />
            </IconButton>
          </Section.Header>
          <Section.Body>
            <TemplateOptions type="layout" />
          </Section.Body>
        </Section.Root>
        <Section.Root>
          <Section.Header title="Semester Options">
            <IconButton
              label="reset semester options"
              size="xs"
              onClick={() => {
                set((draft) => {
                  if (draft.selectedTemplateName) {
                    draft.options[draft.selectedTemplateName].semester = {}
                  }
                  return draft
                })
              }}
              disabled={!canResetSemesterOptions}
            >
              <PiArrowClockwise />
            </IconButton>
          </Section.Header>
          <Section.Body>
            <TemplateOptions type="semester" />
          </Section.Body>
        </Section.Root>
      </ScrollArea.Viewport>
    </ScrollArea.Root>
  )
}
