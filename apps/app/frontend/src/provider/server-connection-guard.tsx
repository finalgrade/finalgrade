import { Render } from '@repo/ui/components/render.jsx'
import { Spinner } from '@repo/ui/components/spinner.js'
import { IntervalRunner } from '@repo/utils'
import { createStore, useSelector } from '@tanstack/react-store'
import { Portal } from 'radix-ui'
import { type FC, useEffect } from 'react'
import { honoClient } from '@/api/adapters/hono.js'
import { queryClient } from './query.js'

export const serverConnectionStore = createStore({
  connected: true,
})

export const ServerConnectionGuard: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const serverIsConnected = useSelector(
    serverConnectionStore,
    (state) => state.connected
  )

  useEffect(() => {
    const interval = new IntervalRunner(1000 * 5, async () => {
      try {
        const res = await honoClient.healthz.$get()

        if (res.ok) {
          console.log('Server is healthy, exiting maintenance mode')
          serverConnectionStore.setState(() => ({
            connected: true,
          }))
          queryClient.invalidateQueries()
        }
      } catch {
        // do nothing
      }
    })

    const { unsubscribe } = serverConnectionStore.subscribe((state) => {
      if (!state.connected) {
        interval.start()
      } else {
        interval.stop()
      }
    })

    return () => {
      unsubscribe()
      interval.stop()
    }
  }, [])

  return (
    <>
      {children}

      <Render if={!serverIsConnected}>
        <Portal.Root>
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-10">
            <div className="rounded-lg bg-white p-8 shadow-lg">
              <h2 className="mb-4 text-xl font-bold">
                Warten auf die Verbindung zum Server
                <Spinner className="ml-2 animate-spin" />
              </h2>
              <p>Der Server ist gerade nicht erreichbar.</p>
            </div>
          </div>
        </Portal.Root>
      </Render>
    </>
  )
}
