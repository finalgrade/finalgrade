import { Dialog } from '@repo/ui/components/dialog/dialog-base.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Render } from '@repo/ui/components/render.jsx'
import { fixRadixAutoFocus } from '@repo/ui/lib/fix-radix-autofocus.js'
import { tw } from '@repo/ui/lib/tw.js'
import { useNavigate } from '@tanstack/react-router'
import { type FC, useRef } from 'react'
import { PiGear } from 'react-icons/pi'
import { DocumentViewTemplate } from '@/components/document-view/floating-sidebars-template.js'
import { ClassGroupList } from '../classgroup-list.js'
import { StudentList } from '../student-list.jsx'
import { SIDEBAR_RIGHT_WIDTH } from './const.js'
import { DocumentCanvas } from './document-canvas.jsx'
import { useDocumentPageParams } from './hooks.js'
import { StudentReportDetail } from './student-detail/index.jsx'
import { TemplateDetail } from './template-detail/template-detail.jsx'
import { TemplateList } from './template-detail/template-list.jsx'
import { ReportEditorToolbar } from './toolbar.jsx'

export const ReportEditor: FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null)

  const { isUiCollapsed, templateDetailsIsOpen, studentDetailsIsOpen, mode } =
    useDocumentPageParams()

  const navigate = useNavigate({
    from: '/documents',
  })

  return (
    <DocumentCanvas.Root>
      <DocumentViewTemplate.Root>
        <DocumentViewTemplate.View>
          <DocumentCanvas.Content />
        </DocumentViewTemplate.View>

        <DocumentViewTemplate.Overlay>
          <DocumentViewTemplate.Center>
            <DocumentViewTemplate.Toolbar>
              <ReportEditorToolbar />
            </DocumentViewTemplate.Toolbar>
          </DocumentViewTemplate.Center>

          <DocumentViewTemplate.RightAside
            isUiCollapsed={isUiCollapsed}
            style={{
              minWidth: `${SIDEBAR_RIGHT_WIDTH}px`,
            }}
          >
            <Render if={mode === 'document'}>
              <div className="relative flex h-full">
                <StudentList />
                <ClassGroupList />

                <div
                  className={tw(
                    'absolute top-2 right-full -z-10 rounded-l-lg bg-white shadow-lg transition-transform',
                    studentDetailsIsOpen ? 'translate-x-10' : 'translate-x-0'
                  )}
                >
                  <IconButton
                    label="Studentdetails öffnen"
                    onClick={() => {
                      navigate({
                        replace: true,
                        search: (prev) => ({
                          ...prev,
                          studentDetailsIsOpen: !prev.studentDetailsIsOpen,
                        }),
                      })
                    }}
                  >
                    <PiGear />
                  </IconButton>
                </div>

                <Dialog.Root open={studentDetailsIsOpen} modal={false}>
                  <Dialog.Content
                    className={tw(
                      'absolute inset-y-2 right-full -z-20 w-100 -translate-x-2 rounded-lg bg-white shadow-lg outline-0',
                      'data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right'
                    )}
                    onOpenAutoFocus={fixRadixAutoFocus}
                  >
                    <StudentReportDetail
                      onClose={() => {
                        navigate({
                          replace: true,
                          search: (prev) => ({
                            ...prev,
                            studentDetailsIsOpen: false,
                          }),
                        })
                      }}
                    />
                  </Dialog.Content>
                </Dialog.Root>
              </div>
            </Render>
            <Render if={mode === 'template'}>
              <Render if={!templateDetailsIsOpen}>
                <TemplateList />
              </Render>
              <Render if={templateDetailsIsOpen}>
                <TemplateDetail />
              </Render>
            </Render>
          </DocumentViewTemplate.RightAside>
        </DocumentViewTemplate.Overlay>
      </DocumentViewTemplate.Root>
    </DocumentCanvas.Root>
  )
}
