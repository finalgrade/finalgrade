import { Section } from '@repo/ui/components/section.js'
import { useSettings } from '@/api/db/settings.js'
import { useAppForm } from '@/components/forms/form.js'
import { Page } from '../components/page-components.js'

export const GeneralSettingsPage = () => {
  const settings = useSettings()

  const form = useAppForm({
    defaultValues: {
      dateFormat: settings?.dateFormat || '',
    },
  })

  return (
    <Page.Root>
      <Page.Header
        title="Allgemein"
        description="Allgemeine Einstellungen für die Anwendung"
      />
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <form.AppField name="dateFormat">
              {(field) => (
                <field.TextInput
                  label="Datumsformat"
                  description="Das Datumsformat, das in den Dokumenten verwendet werden soll."
                  placeholder="DD.MM.YYYY"
                />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>
      </Page.Content>
      <Page.Footer form={form as any} />
    </Page.Root>
  )
}
