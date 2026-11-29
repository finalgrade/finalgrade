import { tw } from '@repo/ui/lib/tw.js'
import { Link } from '@tanstack/react-router'
import { type FC, type ReactNode, useState } from 'react'
import { FaGithub } from 'react-icons/fa'
import { Container, Header } from '@/features/landing/components.jsx'
import { appName, GITHUB_URL } from '@/lib/shared.js'

const HEADER_LINK_STYLE = tw(
  'hover:text-brand-600 cursor-pointer text-sm font-bold transition-colors'
)

const FOOTER_LINK_STYLE = tw(
  'cursor-pointer text-sm font-bold text-gray-500 transition-colors hover:text-gray-800 dark:hover:text-gray-300'
)

export const MainLayout: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  const [year] = useState(() => new Date().getFullYear())

  return (
    <div
      className={tw(
        'min-h-screen bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100',
        className
      )}
      {...props}
    >
      <Header className="px-5 py-10">
        <div className="flex justify-between">
          <Link
            to="/"
            className="flex cursor-pointer items-center gap-2 text-base font-bold"
          >
            <img
              src="/favicons/favicon.svg"
              alt="FinalGrade Logo"
              className="size-4"
            />
            <h1>{appName}</h1>
          </Link>

          <nav className="flex items-center gap-6">
            <Link
              to="/docs/$"
              params={{
                _splat: '',
              }}
              className={HEADER_LINK_STYLE}
            >
              Dokumentation
            </Link>
            <Link to="/blog" className={HEADER_LINK_STYLE}>
              Blog
            </Link>

            <a href={GITHUB_URL} className="cursor-pointer text-xl">
              <FaGithub />
            </a>
          </nav>
        </div>
      </Header>

      {children}

      <footer className="mt-40 space-y-20 border-t border-gray-200 bg-gray-50 py-10 sm:pt-20 sm:pb-10 dark:border-gray-800 dark:bg-gray-900">
        <Container className="sm:flex">
          <div className="mb-6 space-y-1 sm:w-2/5">
            <div className="font-medium">{appName}</div>
            <div className="font-mono text-sm text-gray-600">
              {'https://finalgrade.de'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:w-3/5 sm:grid-cols-3">
            <div className="col-span-1">
              <ul className="space-y-4">
                <li>
                  <Link to="/docs" className={FOOTER_LINK_STYLE}>
                    Dokumentation
                  </Link>
                </li>
                <li>
                  <Link
                    to="/docs/$"
                    params={{
                      _splat: 'self-hosting/installation',
                    }}
                    className={FOOTER_LINK_STYLE}
                  >
                    Installation
                  </Link>
                </li>
                <li>
                  <Link
                    to="/docs/$"
                    params={{
                      _splat: 'self-hosting/voraussetzungen',
                    }}
                    className={FOOTER_LINK_STYLE}
                  >
                    Self Hosting
                  </Link>
                </li>
                <li>
                  <Link
                    to="/docs/$"
                    params={{ _splat: 'template-entwicklung/uebersicht' }}
                    className={FOOTER_LINK_STYLE}
                  >
                    Template-Entwicklung
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-span-1">
              <ul className="space-y-4">
                <li>
                  <Link to="/blog" className={FOOTER_LINK_STYLE}>
                    Blog
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com/finalgrade/finalgrade/releases"
                    className={FOOTER_LINK_STYLE}
                  >
                    Changelog
                  </a>
                </li>
              </ul>
            </div>
            <div className="col-span-1">
              <ul className="space-y-4">
                <li>
                  <Link to="/imprint" className={FOOTER_LINK_STYLE}>
                    Impressum
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </Container>
        <div className="flex justify-center">
          <div className="text-sm font-medium text-gray-500 dark:text-gray-700">
            {year}
          </div>
        </div>
      </footer>
    </div>
  )
}
