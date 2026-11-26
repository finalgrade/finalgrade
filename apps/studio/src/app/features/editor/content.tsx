import { tw } from '@repo/ui/lib/tw.js'
import { Layout } from '../../components/layout.js'
import { DocumentEditor } from './document-view/index.js'
import { Header } from './header.js'
import { OptionAside } from './option-aside.js'
import { useStudioStore } from './store/store.js'
import { TemplateList } from './template-list.js'

export const EditorContent = () => {
  const isLeftAsideCollapsed = useStudioStore(
    (state) => state.isLeftAsideCollapsed
  )
  const isRightAsideCollapsed = useStudioStore(
    (state) => state.isRightAsideCollapsed
  )

  return (
    <Layout.Root>
      <Layout.Header>
        <Header />
      </Layout.Header>
      <Layout.Main>
        <DocumentEditor.Root>
          <Layout.Aside
            style={{
              width: `${240}px`,
            }}
            className={tw('left-0 border-r', isLeftAsideCollapsed && 'hidden')}
          >
            <TemplateList />
          </Layout.Aside>
          <DocumentEditor.Content />
          <Layout.Aside
            style={{
              width: `${320}px`,
            }}
            className={tw(
              'right-0 border-l',
              isRightAsideCollapsed && 'hidden'
            )}
          >
            <OptionAside />
          </Layout.Aside>
        </DocumentEditor.Root>
      </Layout.Main>
    </Layout.Root>
  )
}
