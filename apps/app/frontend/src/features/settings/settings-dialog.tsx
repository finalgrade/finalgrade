import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { Render } from '@repo/ui/components/render.jsx'
import {
  PiBuildingsDuotone,
  PiCalendarDuotone,
  PiClockCounterClockwise,
  PiFileTsxDuotone,
  PiGearSixDuotone,
  PiMathOperationsDuotone,
  PiTrashDuotone,
  PiUserDuotone,
} from 'react-icons/pi'
import { useShallow } from 'zustand/shallow'
import { usePermissions } from '@/api/permissions.js'
import { useSession } from '@/api/session.js'
import {
  Content,
  DialogPage,
  Sidebar,
  SidebarItem,
  Wrapper,
} from './components/dialog-components.js'
import { HashRouterProvider } from './hash-router/provider.js'
import { type SettingHashPages, useSettingsHashRouter } from './hash-router.js'
import { BasicSettingsPage } from './pages/basic-settings-page.js'
import { CalculationSettingsDetailPage } from './pages/calculation-settings-detail-form.jsx'
import { CalculationSettingsIndexPage } from './pages/calculation-settings-list-form.jsx'
import { GeneralSettingsPage } from './pages/general-settings-page.js'
import { ItemRecoveryDetailPage } from './pages/item-recovery-detail-form.jsx'
import { ItemRecoveryIndexPage } from './pages/item-recovery-list-form.jsx'
import { ProfileSettingsPage } from './pages/profile-page.jsx'
import { SemesterDetailPage } from './pages/semester-detail-form.jsx'
import { SemesterPage } from './pages/semester-list-form.jsx'
import { SnapshotListPage } from './pages/snapshot-list-form.jsx'
import { TextTemplateDetailPage } from './pages/text-template-detail-form.js'
import { TextTemplateIndexPage } from './pages/text-template-list-form.js'

export const SettingsDialog = () => {
  const permissions = usePermissions()
  const { data: session } = useSession()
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
          <Render if={session?.user.id}>
            <SidebarItem pageId={getPageId('profile')} icon={<PiUserDuotone />}>
              Mein Profil
            </SidebarItem>
          </Render>

          <Render if={permissions.canCallService('settingsService', 'update')}>
            <SidebarItem
              pageId={getPageId('general')}
              icon={<PiGearSixDuotone />}
            >
              Allgemein
            </SidebarItem>
          </Render>

          <Render if={permissions.canCallService('settingsService', 'update')}>
            <SidebarItem
              pageId={getPageId('basic')}
              icon={<PiBuildingsDuotone />}
            >
              Basisdaten
            </SidebarItem>
          </Render>

          <Render if={permissions.canCallService('semesterService', 'upsert')}>
            <SidebarItem
              pageId={getPageId('semesters')}
              icon={<PiCalendarDuotone />}
            >
              Halbjahre
            </SidebarItem>
          </Render>

          <Render
            if={permissions.canCallService(
              'calculationSettingsService',
              'upsert'
            )}
          >
            <SidebarItem
              pageId={getPageId('calculation-settings')}
              icon={<PiMathOperationsDuotone />}
            >
              Berechnungen
            </SidebarItem>
          </Render>

          <Render
            if={permissions.canCallService('textTemplateService', 'upsert')}
          >
            <SidebarItem
              pageId={getPageId('text-templates')}
              icon={<PiFileTsxDuotone />}
            >
              Textvorlagen
            </SidebarItem>
          </Render>

          <Render if={permissions.canCallService('snapshotService', 'create')}>
            <SidebarItem
              pageId={getPageId('snapshots')}
              icon={<PiClockCounterClockwise />}
            >
              Wiederherstellen
            </SidebarItem>
          </Render>

          <Render
            if={permissions.canCallService('itemRecoveryService', 'recover')}
          >
            <SidebarItem
              pageId={getPageId('item-recovery')}
              icon={<PiTrashDuotone />}
            >
              Papierkorb
            </SidebarItem>
          </Render>
        </Sidebar>

        <Content pageId={getPageId('profile')} hashState={hashState}>
          <DialogPage type="index">
            <ProfileSettingsPage />
          </DialogPage>
        </Content>

        <Content pageId={getPageId('general')} hashState={hashState}>
          <DialogPage type="index">
            <GeneralSettingsPage />
          </DialogPage>
        </Content>

        <Content pageId={getPageId('basic')} hashState={hashState}>
          <DialogPage type="index">
            <BasicSettingsPage />
          </DialogPage>
        </Content>

        <Content pageId={getPageId('semesters')} hashState={hashState}>
          <DialogPage type="index">
            <SemesterPage />
          </DialogPage>
          <DialogPage type="detail">
            <SemesterDetailPage
              semesterId={hashState.detail as Semester['id']}
            />
          </DialogPage>
        </Content>

        <Content pageId={getPageId('text-templates')} hashState={hashState}>
          <DialogPage type="index">
            <TextTemplateIndexPage />
          </DialogPage>
          <DialogPage type="detail">
            <TextTemplateDetailPage />
          </DialogPage>
        </Content>

        <Content
          pageId={getPageId('calculation-settings')}
          hashState={hashState}
        >
          <DialogPage type="index">
            <CalculationSettingsIndexPage />
          </DialogPage>
          <DialogPage type="detail">
            <CalculationSettingsDetailPage />
          </DialogPage>
        </Content>

        <Content pageId={getPageId('snapshots')} hashState={hashState}>
          <DialogPage type="index">
            <SnapshotListPage />
          </DialogPage>
        </Content>

        <Content pageId={getPageId('item-recovery')} hashState={hashState}>
          <DialogPage type="index">
            <ItemRecoveryIndexPage />
          </DialogPage>
          <DialogPage type="detail">
            <ItemRecoveryDetailPage />
          </DialogPage>
        </Content>
      </Wrapper>
    </HashRouterProvider>
  )
}
