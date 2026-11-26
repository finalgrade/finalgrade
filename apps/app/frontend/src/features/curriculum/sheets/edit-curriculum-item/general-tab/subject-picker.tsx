import { Button } from '@repo/ui/components/button.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { TextInput } from '@repo/ui/components/forms/inputs/text.jsx'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import { createNanoId } from '@repo/utils'
import { useSelector } from '@tanstack/react-store'
import { PiArrowClockwise, PiPencilSimple, PiTrash } from 'react-icons/pi'
import { useAppForm, withForm } from '@/components/forms/form.js'
import { curriculumFormOpts } from './shared-form.js'

export const SubjectPicker = withForm({
  ...curriculumFormOpts,
  props: {},
  render: ({ form }) => {
    const subForm = useAppForm({
      defaultValues: {
        displayName: '',
        index: null as number | null,
      },
      onSubmit: async ({ value }) => {
        if (!value.displayName) {
          return
        }

        if (value.index !== null) {
          const subject = form.getFieldValue('subjects')[value.index]
          if (!subject) {
            return
          }

          form.replaceFieldValue('subjects', value.index, {
            ...subject,
            displayName: value.displayName,
          })
        } else {
          form.pushFieldValue('subjects', {
            deletedAt: null,
            displayName: value.displayName,
            isNew: true,
            subjectId: createNanoId(),
          })
        }

        subForm.reset()
      },
    })

    const subFormMode = useSelector(subForm.store, (state) => {
      return state.values.index === null
        ? ('create' as const)
        : ('update' as const)
    })

    return (
      <FieldSet.Root orientation="horizontal">
        <FieldSet.Header>
          <FieldSet.Title>Fächer</FieldSet.Title>
          <FieldSet.Description>
            Fügen Sie hier die Fächer hinzu, die in diesem Lehrplan-Eintrag
            enthalten sein sollen.
          </FieldSet.Description>
        </FieldSet.Header>

        <FieldSet.Content>
          <ol className="">
            <form.Field name="subjects" mode="array">
              {(field) => (
                <>
                  {field.state.value.map(
                    ({ subjectId, deletedAt, displayName, isNew }, index) => {
                      const isDeleted = deletedAt !== null

                      return (
                        <li
                          key={subjectId}
                          className="flex items-center justify-between gap-2"
                        >
                          <div className={tw(isDeleted ? 'text-gray-500' : '')}>
                            <span
                              className={tw(
                                'mr-4 inline-flex size-6 items-center justify-center rounded-sm bg-gray-200 text-sm font-semibold text-gray-500',
                                isDeleted && 'bg-gray-100 text-gray-400'
                              )}
                            >
                              {index + 1}
                            </span>
                            <subForm.Subscribe
                              selector={(state) => {
                                const editingIndex = state.values.index
                                if (editingIndex !== index) {
                                  return undefined
                                }

                                return state.values.displayName
                              }}
                            >
                              {(nextDisplayName) => {
                                return <>{nextDisplayName ?? displayName}</>
                              }}
                            </subForm.Subscribe>
                          </div>
                          <div className="flex gap-2">
                            <IconButton
                              label={'bearbeiten'}
                              onClick={() => {
                                if (subFormMode === 'update') {
                                  return
                                }

                                subForm.setFieldValue(
                                  'displayName',
                                  displayName
                                )
                                subForm.setFieldValue('index', index)
                              }}
                              disabled={isDeleted || subFormMode === 'update'}
                            >
                              {<PiPencilSimple />}
                            </IconButton>

                            <IconButton
                              label={
                                isDeleted ? 'wiederherstellen' : 'entfernen'
                              }
                              onClick={() => {
                                subForm.reset()

                                if (isNew) {
                                  field.removeValue(index)
                                  return
                                }

                                field.replaceValue(index, {
                                  deletedAt: isDeleted ? null : Date.now(),
                                  displayName,
                                  isNew,
                                  subjectId,
                                })
                              }}
                            >
                              {isDeleted ? <PiArrowClockwise /> : <PiTrash />}
                            </IconButton>
                          </div>
                        </li>
                      )
                    }
                  )}
                </>
              )}
            </form.Field>
          </ol>

          <div className="flex items-center gap-2">
            <subForm.Field name="displayName">
              {(field) => (
                <TextInput
                  placeholder="Fach"
                  value={field.state.value}
                  onChange={field.setValue}
                />
              )}
            </subForm.Field>

            <subForm.Subscribe
              selector={(state) => {
                const isDisabled =
                  state.isSubmitting || state.values.displayName === ''

                return {
                  disabled: isDisabled,
                }
              }}
            >
              {({ disabled }) => (
                <Button
                  variant="primary"
                  onClick={subForm.handleSubmit}
                  disabled={disabled}
                >
                  {subFormMode === 'create' ? 'Hinzufügen' : 'Speichern'}
                </Button>
              )}
            </subForm.Subscribe>
          </div>
        </FieldSet.Content>
      </FieldSet.Root>
    )
  },
})
