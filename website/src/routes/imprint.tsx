import { createFileRoute } from '@tanstack/react-router'
import { Container } from '@/features/landing/components.jsx'
import { MainLayout } from '@/layout/main.jsx'

export const Route = createFileRoute('/imprint')({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        content: 'noindex, nofollow',
        name: 'robots',
      },
    ],
  }),
})

function RouteComponent() {
  return (
    <MainLayout>
      <Container>
        <h1 className="text-2xl font-bold">Impressum</h1>

        <p className="text-gray-400">Angaben gemäß § 18 Abs. 1 MStV</p>

        <p>
          {import.meta.env.VITE_IMPRINT_CONTENT?.split('\n').map(
            (line, index) => (
              <span key={index.toString() + line}>
                {line}
                <br />
              </span>
            )
          )}
        </p>
      </Container>
    </MainLayout>
  )
}
