import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import { tw } from '@repo/ui/lib/tw.js'
import { PiFileCode } from 'react-icons/pi'
import { last } from 'remeda'
import { useSelectTemplateName } from './store/actions.js'
import { useStudioStore } from './store/store.js'
import { templatesManifest, useTemplateSubscription } from './templates.js'

export const TemplateList = () => {
  useTemplateSubscription()

  const selectTemplate = useSelectTemplateName()
  const selectedTemplateName = useStudioStore((s) => s.selectedTemplateName)

  const sortedTemplates = Object.values(templatesManifest.templates).sort(
    (a, b) => a.displayName.localeCompare(b.displayName)
  )

  return (
    <ScrollArea.Root>
      <ScrollArea.Viewport>
        <div className="space-y-2 py-2">
          <h2 className="mt-4 ml-2 text-sm font-medium text-gray-500 uppercase">
            templates ({sortedTemplates.length})
          </h2>
          <ul>
            {sortedTemplates.map((template) => {
              const isActive = selectedTemplateName === template.name

              const currentRelease = last(template.releases)

              return (
                <li key={template.name} className="w-full">
                  <button
                    type="button"
                    className={tw(
                      'flex w-full cursor-pointer items-center gap-2 border-r-2 border-transparent p-2 text-left transition-colors',
                      isActive ? 'border-brand-500' : 'hover:bg-gray-50'
                    )}
                    onClick={() => {
                      selectTemplate(template.name)
                    }}
                  >
                    <div>
                      <PiFileCode />
                    </div>
                    <div>
                      <div className="">{template.displayName}</div>
                      <div className="text-sm text-gray-500">
                        {currentRelease?.pages.length || 0} pages
                      </div>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </ScrollArea.Viewport>
    </ScrollArea.Root>
  )
}
