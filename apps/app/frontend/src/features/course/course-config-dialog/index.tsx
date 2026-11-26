import { Dialog } from '@repo/ui/components/dialog/index.js'
import { ScrollArea } from '@repo/ui/components/scroll-area.jsx'
import { useNavigate } from '@tanstack/react-router'
import { Header } from '@/components/header.jsx'
import { CourseConfig } from '../course-config/index.jsx'
import { GroupList } from './group-list.jsx'
import { useCourseConfigDialogParams } from './hooks.js'
import { SubjectList } from './subject-list.jsx'

export const CourseConfigDialog = () => {
  const { dialogIsOpen, classGroupId, teachingGroupId, subjectId } =
    useCourseConfigDialogParams()

  const navigate = useNavigate({
    from: '/courses/',
  })

  return (
    <Dialog.Root
      isOpen={dialogIsOpen}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          navigate({
            replace: true,
            search: (prev) => ({
              ...prev,
              classGroupId: undefined,
              courseDetailIsOpen: undefined,
              gradeLevel: undefined,
              subjectId: undefined,
              teachingGroupId: undefined,
            }),
            to: '/courses',
          })
        }
      }}
    >
      <Dialog.Overlay>
        <Dialog.Content size="large" className="">
          <Header.Root className="border-b border-gray-200 p-4">
            <Header.Row>
              <Header.Items>
                <Dialog.Title asChild>
                  <Header.Title>Kurseinstellungen</Header.Title>
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Hier können Sie die Kurseinstellungen bearbeiten.
                </Dialog.Description>
              </Header.Items>
              <Header.Items>
                <Dialog.Close />
              </Header.Items>
            </Header.Row>
          </Header.Root>

          <div className="flex overflow-hidden">
            <ScrollArea.Root className="h-full flex-none border-r border-gray-200">
              <ScrollArea.Viewport>
                <SubjectList />
              </ScrollArea.Viewport>
            </ScrollArea.Root>

            <ScrollArea.Root className="h-full w-40 flex-none border-r border-gray-200">
              <ScrollArea.Viewport>
                <GroupList />
              </ScrollArea.Viewport>
            </ScrollArea.Root>

            <div className="size-full">
              <CourseConfig
                classGroupId={classGroupId}
                teachingGroupId={teachingGroupId}
                subjectId={subjectId}
                onClose={() => {
                  navigate({
                    search: (prev) => {
                      return {
                        ...prev,
                        classGroupId: undefined,
                        courseDetailIsOpen: undefined,
                        subjectId: undefined,
                        teachingGroupId: undefined,
                      }
                    },
                  })
                }}
              />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
