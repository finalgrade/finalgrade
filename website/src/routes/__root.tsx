import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { RootProvider } from 'fumadocs-ui/provider/tanstack'
import * as React from 'react'
import SearchDialog from '@/components/search.js'
import appCss from '@/style.css?url'

export const Route = createRootRoute({
  component: RootComponent,
  head: () => ({
    links: [
      { href: appCss, rel: 'stylesheet' },
      {
        href: '/favicons/favicon-96x96.png?v=20261031',
        rel: 'icon',
        type: 'image/png',
      },
      {
        href: '/favicons/favicon.svg?v=20261031',
        rel: 'icon',
        type: 'image/svg+xml',
      },
      {
        href: '/favicons/favicon.ico?v=20261031',
        rel: 'shortcut icon',
      },
      {
        href: '/favicons/apple-touch-icon.png?v=20261031',
        rel: 'apple-touch-icon',
        sizes: '180x180',
      },
      {
        href: '/favicons/site.webmanifest?v=20261031',
        rel: 'manifest',
      },
    ],
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        content: 'width=device-width, initial-scale=1',
        name: 'viewport',
      },
      {
        title: 'FinalGrade - Zeugnisse, Notenverwaltung, Klassenbuch',
      },
      {
        content:
          'FinalGrade ist eine Schul-Software für die Zeugnisse, Notenverwaltung und Klassenbuch.',
        name: 'description',
      },
      {
        content: 'FinalGrade',
        name: 'apple-mobile-web-app-title',
      },
    ],
  }),
})

function RootComponent() {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="selection:bg-brand-100 selection:text-brand-900 flex min-h-screen flex-col">
        <RootProvider search={{ SearchDialog }}>
          <Outlet />
        </RootProvider>
        <Scripts />
      </body>
    </html>
  )
}
