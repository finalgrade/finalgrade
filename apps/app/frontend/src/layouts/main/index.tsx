import type { FC, ReactNode } from 'react'
import { NotCurrentSchoolYearBanner } from '@/features/schoolyear/components/not-current-school-year-banner.jsx'
import { MainSidebar } from './sidebar.js'

const Root: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div>
        <NotCurrentSchoolYearBanner />
      </div>
      <div className="flex h-full scrollbar-thumb-gray-400 flex-row-reverse overflow-hidden">
        {children}
      </div>
    </div>
  )
}

const Aside = () => {
  return <MainSidebar />
}

const Content: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex size-full min-h-0 scrollbar-thumb-gray-400 flex-col overflow-hidden">
      {children}
    </div>
  )
}

export const MainLayout = {
  Aside,
  Content,
  Root,
}
