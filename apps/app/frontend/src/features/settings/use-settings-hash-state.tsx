import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import {
  PiBuildingsDuotone,
  PiCalendarDuotone,
  PiFileTsxDuotone,
  PiMathOperationsDuotone,
  PiUserDuotone,
} from 'react-icons/pi'
import { useShallow } from 'zustand/shallow'
import {
  Content,
  DialogPage,
  Sidebar,
  SidebarItem,
  Wrapper,
} from './components/dialog-components.js'
import { HashRouterProvider } from './hash-router/provider.js'
import { type SettingHashPages, useSettingsHashRouter } from './hash-router.js'
import { ProfileSettingsPage } from './pages/profile-page.jsx'
import { SchoolSettingsPage } from './pages/school-settings-page.jsx'
import { SemesterDetailPage } from './pages/semester-detail-form.jsx'
import { SemesterPage } from './pages/semester-list-form.jsx'
import { TextTemplateDetailPage } from './pages/text-template-detail-form.js'
import { TextTemplateIndexPage } from './pages/text-template-list-form.js'

export const SettingsDialog = () => {
  const hashState = useSettingsHashRouter(useShallow((s) => s.state))

  const defaultPage = useSettingsHashRouter(
    useShallow((s) => s.params.defaultPage)
  )

  const getPageId = useSettingsHashRouter((s) => s.getPageId)
  const resetHashRouter = useSettingsHashRouter((s) => s.reset)
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)

  return (
    <HashRouterProvider store={useSettingsHashRouter}>
      <Wrapper
        isOpen={hashState.page !== null}
        onClose={() => {
          resetHashRouter()
        }}
        onNavigate={(value) => {
          navigateTo({
            detail: null,
            page: value as SettingHashPages,
          })
        }}
        currentTab={hashState.page || defaultPage}
      >
        <Sidebar>
          <SidebarItem pageId={getPageId('profile')} icon={<PiUserDuotone />}>
            Mein Profil
          </SidebarItem>
          <SidebarItem
            pageId={getPageId('school')}
            icon={<PiBuildingsDuotone />}
          >
            Schule
          </SidebarItem>
          <SidebarItem
            pageId={getPageId('semesters')}
            icon={<PiCalendarDuotone />}
          >
            Halbjahre
          </SidebarItem>
          <SidebarItem
            pageId={getPageId('calculation-settings')}
            icon={<PiMathOperationsDuotone />}
          >
            Berechnungen
          </SidebarItem>
          <SidebarItem
            pageId={getPageId('text-templates')}
            icon={<PiFileTsxDuotone />}
          >
            Textvorlagen
          </SidebarItem>
        </Sidebar>

        <Content pageId={getPageId('profile')} hashState={hashState}>
          <DialogPage type="index">
            <ProfileSettingsPage />
          </DialogPage>
        </Content>

        <Content hashState={hashState} pageId={getPageId('school')}>
          <DialogPage type="index">
            <SchoolSettingsPage />
          </DialogPage>
        </Content>

        <Content hashState={hashState} pageId={getPageId('semesters')}>
          <DialogPage type="index">
            <SemesterPage />
          </DialogPage>
          <DialogPage type="detail">
            <SemesterDetailPage
              semesterId={hashState.detail as Semester['id']}
            />
          </DialogPage>
        </Content>

        <Content hashState={hashState} pageId={getPageId('text-templates')}>
          <DialogPage type="index">
            <TextTemplateIndexPage />
          </DialogPage>
          <DialogPage type="detail">
            <TextTemplateDetailPage />
          </DialogPage>
        </Content>

        <Content
          hashState={hashState}
          pageId={getPageId('calculation-settings')}
        >
          <DialogPage type="index">todo</DialogPage>
        </Content>
      </Wrapper>
    </HashRouterProvider>
  )
}
