import { type FC, useEffect } from 'react'
import type { HashRouterStore } from './store.js'

export const HashRouterProvider: FC<{
  children: React.ReactNode
  store: HashRouterStore<any>
}> = ({ children, store }) => {
  useEffect(() => {
    const onHashChange = () => {
      const windowHash = window.location.hash
      store.getState().setHashAsString(windowHash)
    }

    onHashChange()

    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return <>{children}</>
}
