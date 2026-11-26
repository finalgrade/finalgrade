import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { TeachingGroupOutput } from '@repo/api/library/services/teaching-groups/dto/output.js'
import { createTeachingGroupSuffix } from '@repo/api/library/services/teaching-groups/helper.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.jsx'
import { Dialog } from '@repo/ui/components/dialog/index.jsx'
import { FormWrapper } from '@repo/ui/components/form-wrapper.jsx'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-store'
import { useMemo } from 'react'
import { PiTrash } from 'react-icons/pi'
import { range } from 'remeda'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import { Header } from '@/components/header.jsx'
import { useSubjectGradeLevels } from '../course-config-dialog/hooks.js'
import { useEditTeachingGroupDialog } from './use-edit-teaching-group-dialog.js'

export const teachingGroupIndexOptions = range(0, 9).map((level) => ({
  label: (level + 1).toString().padStart(2, '0'),
  value: level.toString(),
}))

export const EditTeachingGroupDialog = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const isOpen = useEditTeachingGroupDialog((s) => s.isOpen)
  const mode = useEditTeachingGroupDialog((s) => s.props?.mode)
  const subjectId = useEditTeachingGroupDialog((s) => s.props?.subjectId)
  const teachingGroupId = useEditTeachingGroupDialog(
    (s) => s.props?.teachingGroupId || ('' as TeachingGroup['id'])
  )

  const subjectGradeLevels = useSubjectGradeLevels(subjectId)

  const { data: teachingGroup } = useLiveQuery({
    query: (q) => {
      if (mode === 'insert') {
        return undefined
      }

      return q
        .from({ t: teachingGroupCollection })
        .where(({ t }) =>
          and(
            eq(t.id, teachingGroupId),
            eq(t.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .findOne()
    },
  })

  const defaultGradeLevels = useMemo(() => {
    if (subjectGradeLevels?.length) {
      return [subjectGradeLevels[0]]
    }

    return []
  }, [subjectGradeLevels])

  const closeDialog = () => {
    useEditTeachingGroupDialog.setState({
      isOpen: false,
    })
    form.reset()
  }

  const form = useAppForm({
    defaultValues: {
      gradeLevels: teachingGroup?.gradeLevels ?? defaultGradeLevels,
      index: teachingGroup?.index.toString() ?? '0',
    },
    onSubmit: async ({ value }) => {
      if (!subjectId || !teachingGroupId) {
        return
      }

      const nextGroup: Omit<TeachingGroupOutput, 'createdAt' | 'updatedAt'> = {
        gradeLevels: value.gradeLevels,
        id: teachingGroupId,
        index: Number(value.index),
        schoolYearId: activeSchoolYear.schoolYearId,
        subjectId,
      }

      const now = new Date().toISOString()

      if (mode === 'insert') {
        await teachingGroupCollection.insert({
          ...nextGroup,
          createdAt: now,
          updatedAt: now,
        })

        closeDialog()

        return
      }

      await teachingGroupCollection.update(teachingGroupId, (draft) => {
        Object.assign(draft, {
          ...nextGroup,
          createdAt: draft.createdAt,
          updatedAt: now,
        } satisfies TeachingGroupOutput)
      })

      closeDialog()
    },
  })

  const handleDeleteTeachingGroup = async () => {
    if (!teachingGroupId) {
      return
    }

    await showAlertDialog({
      abortText: 'Abbrechen',
      confirmText: 'Gruppe löschen',
      description: 'Möchten Sie die Gruppe wirklich löschen?',
      onConfirm: async () => {
        await teachingGroupCollection.delete(teachingGroupId)
        closeDialog()
      },
      title: 'Gruppe löschen?',
    })
  }

  const displayName = teachingGroup
    ? createTeachingGroupSuffix({
        gradeLevels: teachingGroup.gradeLevels,
        teachingGroupIndex: teachingGroup.index,
      })
    : 'Neue Gruppe'

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  return (
    <Dialog.Root
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => {
        if (nextIsOpen) {
          return
        }

        closeDialog()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay>
          <Dialog.Content size="small" className="w-full">
            <FormWrapper.Root>
              <FormWrapper.Header>
                <Header.Root>
                  <Header.Row>
                    <Dialog.Title asChild>
                      <Header.Title>{displayName}</Header.Title>
                    </Dialog.Title>
                    <Header.Items>
                      <IconButton
                        label="Gruppe löschen"
                        variant="decent"
                        colorMode="red"
                        onClick={handleDeleteTeachingGroup}
                      >
                        <PiTrash />
                      </IconButton>
                      <Dialog.Close />
                    </Header.Items>
                  </Header.Row>
                </Header.Root>
              </FormWrapper.Header>
              <FormWrapper.Content className="p-4">
                <FieldSet.Root orientation="vertical">
                  <FieldSet.Content>
                    <form.AppField name="gradeLevels">
                      {(field) => (
                        <field.MultipleGradeLevel
                          label="Stufe"
                          gradeLevels={subjectGradeLevels}
                          required
                        />
                      )}
                    </form.AppField>
                    <form.AppField name="index">
                      {(field) => (
                        <field.Select
                          label="Bezeichnung"
                          options={teachingGroupIndexOptions}
                          placeholder="Bezeichnung auswählen"
                          required
                        />
                      )}
                    </form.AppField>
                  </FieldSet.Content>
                </FieldSet.Root>
              </FormWrapper.Content>

              <FormWrapper.Footer
                hasChanges={true}
                showSaveAndClose={false}
                onDiscard={() => {
                  useEditTeachingGroupDialog.close()
                }}
                onSave={() => {
                  form.handleSubmit()
                }}
              />
            </FormWrapper.Root>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
