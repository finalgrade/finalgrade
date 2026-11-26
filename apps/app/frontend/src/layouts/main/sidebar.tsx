import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { TemplateStylePresetIdentifier } from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { Render } from '@repo/ui/components/render.js'
import { Link } from '@tanstack/react-router'
import {
  PiBooksDuotone,
  PiCertificateDuotone,
  PiChalkboardDuotone,
  PiCirclesFourDuotone,
  PiGearSix,
  PiGraduationCapDuotone,
  PiPersonSimpleRunDuotone,
  PiShieldDuotone,
  PiUsersDuotone,
  PiUsersThreeDuotone,
} from 'react-icons/pi'
import { usePermissions } from '@/api/permissions.js'
import {
  useClassGroupIdsOfSessionTeacher,
  useIsAdmin,
  useLicense,
} from '@/api/queries.jsx'
import { Logo } from '@/components/logo.jsx'
import { SchoolYearSelector } from '@/features/schoolyear/components/schoolyear-selector.jsx'
import { useSettingsHashRouter } from '@/features/settings/hash-router.js'
import { Sidebar } from './sidebar-root.js'
import { UserMenu } from './user-menu.jsx'

export const MainSidebar = () => {
  const permissions = usePermissions()

  const classGroupIdsOfSessionTeacher = useClassGroupIdsOfSessionTeacher()

  const isAdmin = useIsAdmin()
  const isClassGroupTeacher = classGroupIdsOfSessionTeacher.length > 0

  const { data: license } = useLicense()

  return (
    <Sidebar.Root>
      <Sidebar.Header>
        <Link to="/" className="flex items-center gap-2">
          <Logo />
          <Sidebar.OnlyVisibleWhenExpanded>
            <div className="text-lg font-semibold">
              FinalGrade
              <Render if={license?.ui.showProBadge}>
                <span className="ml-2 rounded-md border border-gray-300 p-1 text-xs uppercase">
                  Pro
                </span>
              </Render>
            </div>
          </Sidebar.OnlyVisibleWhenExpanded>
        </Link>
      </Sidebar.Header>

      <Sidebar.Main>
        <Sidebar.Content>
          <Sidebar.Section>
            <Sidebar.Nav>
              <li>
                <SchoolYearSelector />
              </li>
            </Sidebar.Nav>
          </Sidebar.Section>

          <Sidebar.Section>
            <Sidebar.SectionTitle>Allgemein</Sidebar.SectionTitle>
            <Sidebar.Nav>
              <Sidebar.Link
                to="/"
                label="Dashboard"
                icon={<PiCirclesFourDuotone />}
              />

              <Render
                if={permissions.canCallService('assessmentService', 'list')}
              >
                <Sidebar.Link
                  to="/courses"
                  search={{
                    filter: [],
                    sort: [],
                  }}
                  label="Kurse"
                  icon={<PiBooksDuotone />}
                />
              </Render>

              <Render
                if={permissions.canCallService(
                  'studentSemesterService',
                  'list'
                )}
              >
                <Sidebar.Link
                  to="/documents"
                  search={(prev) => ({
                    activeBatchDialogTab: 'attendance',
                    batchDialogIsOpen: false,
                    canvasX: 0,
                    canvasY: 0,
                    classGroupId: '' as ClassGroup['id'],
                    isUiCollapsed: false,
                    mode: 'document',
                    pagesPerRow: 2,
                    printDialogIsOpen: prev.printDialogIsOpen ?? false,
                    semesterId: '' as Semester['id'],
                    studentDetailsIsOpen: prev.studentDetailsIsOpen ?? false,
                    studentId: '' as Student['id'],
                    templateDetailsIsOpen: false,
                    templateName: '' as Template['name'],
                    templatePresetId: '' as TemplateStylePresetIdentifier,
                    zoomLevel: 1,
                  })}
                  label="Dokumente"
                  icon={<PiCertificateDuotone />}
                />
              </Render>
            </Sidebar.Nav>
          </Sidebar.Section>

          <Sidebar.Section>
            <Sidebar.SectionTitle>Entitäten</Sidebar.SectionTitle>
            <Sidebar.Nav>
              <Render
                if={permissions.canCallService(
                  'curriculumItemService',
                  'upsert'
                )}
              >
                <Sidebar.Link
                  to="/curriculum"
                  search={{ searchTerm: undefined }}
                  label="Lehrplan"
                  icon={<PiChalkboardDuotone />}
                />
              </Render>

              <Render if={permissions.canCallService('studentService', 'list')}>
                <Sidebar.Link
                  to={'/students'}
                  search={{
                    filter: undefined,
                    sort: undefined,
                  }}
                  label="Schüler"
                  icon={<PiPersonSimpleRunDuotone />}
                />
              </Render>

              <Render
                if={permissions.canCallService('teacherService', 'upsert')}
              >
                <Sidebar.Link
                  to={'/teachers'}
                  search={{
                    filter: undefined,
                    sort: undefined,
                  }}
                  label="Lehrkräfte"
                  icon={<PiGraduationCapDuotone />}
                />
              </Render>

              <Render
                if={
                  permissions.canCallService('classGroupService', 'list') &&
                  (isClassGroupTeacher || isAdmin)
                }
              >
                <Sidebar.Link
                  to={'/classgroups'}
                  search={{
                    filter: undefined,
                    sort: undefined,
                  }}
                  label="Klassen"
                  icon={<PiUsersThreeDuotone />}
                />
              </Render>

              <Render if={permissions.canCallService('userService', 'upsert')}>
                <Sidebar.Link
                  to={'/users'}
                  search={{
                    filter: undefined,
                    sort: undefined,
                  }}
                  label="Benutzer"
                  icon={<PiUsersDuotone />}
                />
              </Render>

              <Render if={permissions.canCallService('auditService', 'list')}>
                <Sidebar.Link
                  to={'/audits'}
                  search={{
                    filter: undefined,
                    sort: undefined,
                  }}
                  label="Audit"
                  icon={<PiShieldDuotone />}
                />
              </Render>

              <Sidebar.Button
                icon={<PiGearSix />}
                label="Einstellungen"
                onClick={() => {
                  useSettingsHashRouter.getState().navigateTo({
                    page: !permissions.canCallService(
                      'settingsService',
                      'update'
                    )
                      ? 'profile'
                      : 'general',
                  })
                }}
              />
            </Sidebar.Nav>
          </Sidebar.Section>
        </Sidebar.Content>
      </Sidebar.Main>

      <Sidebar.Footer>
        <Sidebar.Divider />
        <Sidebar.Content>
          <UserMenu />
        </Sidebar.Content>
      </Sidebar.Footer>
    </Sidebar.Root>
  )
}
