import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.jsx'
import { Button } from '@repo/ui/components/button.jsx'
import { Empty } from '@repo/ui/components/empty.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { Section } from '@repo/ui/components/section.js'
import { Spinner } from '@repo/ui/components/spinner.jsx'
import { showToast } from '@repo/ui/components/toaster.jsx'
import { useTransition } from 'react'
import {
  PiClockCounterClockwise,
  PiPlus,
  PiTrash,
  PiUpload,
} from 'react-icons/pi'
import { trpc } from '@/api/adapters/trpc.js'
import { snapshotCollection } from '@/api/db/snapshot.js'
import { useSnapshots } from '@/api/queries.js'
import { formatDateTime } from '@/lib/date.js'
import { queryClient } from '@/provider/query.jsx'
import { serverConnectionStore } from '@/provider/server-connection-guard.jsx'
import { Page } from '../components/page-components.jsx'
import { useSettingsHashRouter } from '../hash-router.js'

export const SnapshotListPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)

  const snapshots = useSnapshots()

  const handleCreateSnapshot = async (description: string) => {
    await trpc.snapshots.create.mutate({
      description,
    })

    await snapshotCollection.utils.refetch()
  }

  const [isRestoring, startRestoreTransition] = useTransition()

  const handleRestoreSnapshot = async (snapshotId: string) => {
    showAlertDialog({
      abortText: 'Abbrechen',
      confirmText: 'Wiederherstellen',
      description:
        'Bist du sicher, dass du diesen Wiederherstellungspunkt wiederherstellen möchtest? Dieser Vorgang kann nicht rückgängig gemacht werden.',
      onConfirm: () => {
        startRestoreTransition(async () => {
          try {
            const res = await trpc.snapshots.restore.mutate(snapshotId)
            if (res.restarted) {
              serverConnectionStore.setState(() => ({
                connected: false,
              }))
              await queryClient.invalidateQueries()
            }
          } catch (err) {
            showToast({
              description: (err as Error).message,
              title:
                'Fehler beim Wiederherstellen des Wiederherstellungspunkts',
              type: 'error',
            })
          }
        })
      },
      title: 'Wiederherstellungspunkt wiederherstellen',
    })
  }

  const handleRemoveSnapshot = async (snapshotId: string) => {
    showAlertDialog({
      abortText: 'Abbrechen',
      confirmText: 'Löschen',
      description:
        'Bist du sicher, dass du diesen Wiederherstellungspunkt löschen möchtest? Dieser Vorgang kann nicht rückgängig gemacht werden.',
      onConfirm: async () => {
        await trpc.snapshots.delete.mutate([snapshotId])
        await snapshotCollection.utils.refetch()
      },
      title: 'Wiederherstellungspunkt löschen',
    })
  }

  return (
    <Page.Root>
      <Page.Header
        title={'Wiederherstellungspunkte'}
        description={
          'Verwalte hier die Wiederherstellungspunkte deiner Datenbank.'
        }
      >
        <IconButton
          label="Wiederherstellungspunkt erstellen"
          onClick={() => handleCreateSnapshot('Neuer Wiederherstellungspunkt')}
        >
          <PiPlus />
        </IconButton>
      </Page.Header>
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <Render if={snapshots.data?.length === 0}>
              <Empty.Root>
                <Empty.Header>
                  <Empty.Icon>
                    <PiClockCounterClockwise />
                  </Empty.Icon>
                  <Empty.Title>Keine Wiederherstellungspunkte</Empty.Title>
                </Empty.Header>
                <Empty.Content>
                  <Empty.Description>
                    Du hast noch keine Wiederherstellungspunkte erstellt. Klicke
                    auf den Button oben, um einen neuen Wiederherstellungspunkt
                    zu erstellen.
                  </Empty.Description>
                </Empty.Content>
              </Empty.Root>
            </Render>

            <Render if={isRestoring}>
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-yellow-100 p-4 text-yellow-800">
                <Spinner className="" />
                <span>Wiederherstellung läuft...</span>
              </div>
            </Render>

            <Render if={!isRestoring}>
              <ul>
                {snapshots.data?.map((snapshot) => (
                  <li
                    key={snapshot.id}
                    className="flex items-center justify-between gap-4"
                  >
                    <div>
                      <h3>{snapshot.description}</h3>
                      <p>
                        Erstellt am:{' '}
                        {formatDateTime(new Date(snapshot.createdAt))}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={async () => {
                          await handleRestoreSnapshot(snapshot.id)
                        }}
                        variant="primary"
                        disabled={isRestoring}
                      >
                        <PiUpload /> wiederherstellen
                      </Button>

                      <IconButton
                        variant="decent"
                        colorMode="red"
                        label="Wiederherstellungspunkt löschen"
                        onClick={async () => {
                          await handleRemoveSnapshot(snapshot.id)
                        }}
                      >
                        <PiTrash />
                      </IconButton>
                    </div>
                  </li>
                ))}
              </ul>
            </Render>
          </Section.Body>
        </Section.Root>
      </Page.Content>
    </Page.Root>
  )
}
