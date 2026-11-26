import { RouterProvider } from '@tanstack/react-router'
import { Tooltip } from 'radix-ui'
import { QueryProvider } from './provider/query.jsx'
import { router } from './router.jsx'

const Router = () => {
  return <RouterProvider router={router} context={{}} />
}

export const App = () => {
  return (
    <QueryProvider>
      <Tooltip.Provider delayDuration={700}>
        <Router />
      </Tooltip.Provider>
    </QueryProvider>
  )
}
