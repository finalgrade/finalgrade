import { deprecated_createSemesterDisplayName } from '@repo/api/library/entites/semester/helper/semester-displayname.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Section } from '@repo/ui/components/section.js'
import { createNanoId } from '@repo/utils'
import { PiPlus } from 'react-icons/pi'
import { semesterCollection } from '@/api/db/semester.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { LinkList, Page } from '../components/page-components.jsx'
import { useSettingsHashRouter } from '../hash-router.js'

export const SemesterPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)

  const activeSchoolYear = useActiveSchoolYear()

  const handleCreateSemester = async () => {
    const id = createNanoId<Semester['id']>()

    const displayName = deprecated_createSemesterDisplayName(
      activeSchoolYear.semesters.length
    )

    const tx = semesterCollection.insert({
      dateOfReportIssue: null,
      displayName,
      endsAt: new Date().toISOString(),
      gradeLevelConfigByTrack: {},
      id,
      index: activeSchoolYear.semesters.length,
      schoolYearId: activeSchoolYear.schoolYearId,
      startsAt: new Date().toISOString(),
    })

    navigateTo({ detail: id, page: 'semesters' })
  }

  return (
    <Page.Root>
      <Page.Header
        title={`${activeSchoolYear.schoolYearDisplayName}`}
        description={`Verwalte hier die Halbjahre für das Schuljahr ${activeSchoolYear.schoolYearDisplayName}`}
      >
        <IconButton label="Halbjahr erstellen" onClick={handleCreateSemester}>
          <PiPlus />
        </IconButton>
      </Page.Header>
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <LinkList.Root>
              {activeSchoolYear.semesters.map((semester) => (
                <LinkList.Link
                  key={semester.id}
                  onClick={() => {
                    navigateTo({
                      detail: semester.id,
                      page: 'semesters',
                    })
                  }}
                >
                  <LinkList.Title>{semester.displayName}</LinkList.Title>
                  <LinkList.Info />
                </LinkList.Link>
              ))}
            </LinkList.Root>
          </Section.Body>
        </Section.Root>
      </Page.Content>
    </Page.Root>
  )
}
