import type { TemplateOutput } from '@repo/api/library/services/templates/dto/output.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.jsx'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Info } from '@repo/ui/components/info.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.js'
import { tw } from '@repo/ui/lib/tw.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  PiArrowCounterClockwise,
  PiCaretLeftBold,
  PiFileTsx,
  PiGearBold,
} from 'react-icons/pi'
import { trpc } from '@/api/adapters/trpc.js'
import { templateCollection } from '@/api/db/template.js'
import { templateContentCollection } from '@/api/db/template-content.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { SearchInput } from '@/components/search-input.js'
import { useDocumentPageParams } from '../hooks.js'

export const TemplateList = () => {
  const { templateName, semesterId } = useDocumentPageParams()
  const activeSchoolYear = useActiveSchoolYear()

  const [searchTerm, setSearchTerm] = useState('')

  const { data: templateList = [] } = useLiveQuery((q) =>
    q
      .from({
        t: templateCollection,
      })
      .where(({ t }) =>
        and(
          eq(t.schoolYearId, activeSchoolYear.schoolYearId),
          eq(t.semesterId, semesterId)
        )
      )
      .orderBy(({ t }) => t.displayName, 'asc')
  )

  const navigate = useNavigate({
    from: '/documents',
  })

  useEffect(() => {
    if (!templateName && templateList.length > 0) {
      navigate({
        search: (prev) => ({
          ...prev,
          templateName: templateList[0].name,
        }),
      })
    }
  }, [templateName, templateList, navigate])

  const filteredTemplates = useMatchSorter({
    items: templateList,
    keys: ['displayName', 'description'],
    searchTerm,
  })

  const reloadTemplateListMutation = useMutation({
    mutationFn: () => {
      return trpc.templates.reloadTemplates.mutate()
    },
    onSuccess: async () => {
      await Promise.all([
        templateCollection.utils.refetch(),
        templateContentCollection.utils.refetch(),
      ])
    },
  })

  const packages = useMemo(() => {
    const pckMap = new Map<
      string,
      {
        package: TemplateOutput['package']
        templates: TemplateOutput[]
      }
    >()

    filteredTemplates.forEach((t) => {
      pckMap
        .getOrInsert(t.package.name, {
          package: t.package,
          templates: [],
        })
        .templates.push(t)
    })

    return [...pckMap.values()].sort((a, b) =>
      a.package.name.localeCompare(b.package.name)
    )
  }, [filteredTemplates])

  return (
    <div>
      <div className="flex items-center gap-2 p-4">
        <IconButton
          label="Templates schließen"
          onClick={() => {
            navigate({
              search: (prev) => ({
                ...prev,
                mode: 'document',
                templateDetailsIsOpen: false,
              }),
            })
          }}
        >
          <PiCaretLeftBold />
        </IconButton>
        <SearchInput
          className="flex-1"
          onChange={(value) => {
            setSearchTerm(value)
          }}
        />
        <IconButton
          label="Liste neu laden"
          onClick={() => {
            reloadTemplateListMutation.mutate()
          }}
        >
          <PiArrowCounterClockwise />
        </IconButton>
      </div>

      <ul>
        {packages.map((pck) => {
          return (
            <li key={pck.package.name}>
              <div className="mb-2 flex justify-between px-4">
                <h3 className="font-medium text-gray-500 uppercase">
                  {pck.package.name}
                </h3>
                {pck.package.description && (
                  <Info className="ml-2">{pck.package.description}</Info>
                )}
              </div>
              <ul>
                {pck.templates.map((template) => {
                  const isActive = template.name === templateName

                  return (
                    <li key={template.id}>
                      <div
                        className={tw(
                          'group flex items-center justify-between gap-2 border-l-2 border-transparent px-4 py-2 transition-colors',
                          isActive
                            ? 'border-l-brand-500 bg-gray-50'
                            : 'hover:bg-gray-100'
                        )}
                      >
                        <button
                          type="button"
                          className="flex cursor-pointer items-center gap-4 text-left"
                          onClick={() => {
                            navigate({
                              search: (prev) => ({
                                ...prev,
                                templateName: template.name,
                              }),
                            })
                          }}
                        >
                          <PiFileTsx className="text-gray-600" />
                          <div>
                            {template.displayName}
                            <div className="flex items-center text-sm text-gray-500">
                              {template.package.name}
                            </div>
                          </div>
                        </button>
                        {template.description && (
                          <Info className="ml-2">{template.description}</Info>
                        )}
                        <IconButton
                          variant="ghost"
                          className="p-1"
                          label="Template Einstellungen"
                          onClick={(e) => {
                            e.preventDefault()

                            navigate({
                              search: (prev) => ({
                                ...prev,
                                templateDetailsIsOpen: true,
                                templateName: template.name,
                              }),
                            })
                          }}
                        >
                          <PiGearBold />
                        </IconButton>
                        <Switch
                          value={template?.isVisible ?? true}
                          onChange={(nextValue) => {
                            if (!template) {
                              return
                            }

                            templateCollection.update(template.id, (draft) => {
                              draft.isVisible = nextValue
                            })
                          }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
