import { Clipboard } from '@ark-ui/react/clipboard'
import { createAgeIdentity } from '@repo/priv-helper/library/helper/age/create-identity.js'
import { Button } from '@repo/ui/components/button.jsx'
import { useEffect, useState, useTransition } from 'react'
import { PiCheck, PiCopy } from 'react-icons/pi'
import { MainLayout } from '@/layout/main.jsx'
import { Container } from '../landing/components.jsx'

const Value = ({
  value,
  label,
  helper,
}: {
  value: string
  label: string
  helper: string
}) => {
  return (
    <Clipboard.Root className="space-y-3" value={value}>
      <h2 className="font-medium">{label}</h2>
      <p className="text-gray-500">{helper}</p>
      <Clipboard.Control className="flex min-w-0 items-start gap-2 rounded-sm bg-gray-800 p-2">
        <Clipboard.ValueText
          className={
            'w-full overflow-hidden font-mono font-light wrap-break-word whitespace-pre-line'
          }
        />
        <Clipboard.Trigger
          className={
            'cursor-pointer rounded-sm p-1 text-gray-400 transition-colors hover:bg-gray-700 hover:text-gray-50'
          }
        >
          <Clipboard.Indicator className={''} copied={<PiCheck />}>
            <PiCopy />
          </Clipboard.Indicator>
        </Clipboard.Trigger>
      </Clipboard.Control>
    </Clipboard.Root>
  )
}

export const AgeContent = () => {
  const [ageKeys, setAgeKeys] = useState<{
    publicRecipient: string
    secretIdentity: string
  } | null>(null)

  const [isGenerating, startGeneration] = useTransition()

  const generateAgeKeys = () => {
    startGeneration(async () => {
      const res = await createAgeIdentity()

      setAgeKeys(res)
    })
  }

  useEffect(() => {
    generateAgeKeys()
  }, [])

  return (
    <MainLayout>
      <Container className="space-y-6">
        <h1 className="mb-10 text-2xl font-bold">Age Schlüssel Generation</h1>

        <Button
          variant="primary"
          onClick={generateAgeKeys}
          disabled={isGenerating}
        >
          Generiere Age Schlüssel
        </Button>

        <div className="grid grid-cols-1 gap-6 space-y-6 md:grid-cols-2">
          <Value
            label="Secret Identity"
            value={ageKeys?.secretIdentity || ''}
            helper="Dies ist der geheime Schlüssel. Bewahren Sie ihn sicher, an mehreren Orten, analog und digital auf und teilen Sie ihn nicht mit anderen."
          />

          <Value
            label="Public Recipient"
            value={ageKeys?.publicRecipient || ''}
            helper="Dies ist der öffentliche Schlüssel, den Sie mit anderen teilen können."
          />
        </div>
      </Container>
    </MainLayout>
  )
}
