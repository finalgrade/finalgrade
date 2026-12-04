import { tw } from '@repo/ui/lib/tw.js'
import { splitIntoN } from '@repo/utils'
import { Link } from '@tanstack/react-router'
import { type FC, type ReactNode, useState } from 'react'
import {
  PiBoxArrowUpDuotone,
  PiFilePdfDuotone,
  PiGraduationCapDuotone,
  PiStackPlusDuotone,
  PiTerminal,
} from 'react-icons/pi'
import { MainLayout } from '@/layout/main.js'
import { Accordion } from './accordion.js'
import { Card } from './card.js'
import { Container, H2, Paragraph, Slogan } from './components.js'
import { Copy } from './copy.js'
import { faqItems } from './faq.js'

const DeviceBorder: FC<{ className?: string; children?: ReactNode }> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={tw(
        'overflow-hidden rounded-2xl border-8 border-gray-700 mask-b-from-70% mask-b-to-98% object-cover shadow-2xl dark:border-white/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function LandingContent() {
  const [year] = useState(() => new Date().getFullYear())

  return (
    <MainLayout className="relative isolate space-y-10">
      {/* <div
        className="pointer-events-none absolute -top-40 -z-10 h-300 w-full mask-b-from-70% mask-b-to-100% bg-no-repeat"
        style={{
          backgroundImage: 'url("/images/bg.png")',
          backgroundPosition: '40% 60%',
          backgroundSize: '200%',
        }}
      /> */}

      <Container className="mt-10 text-center">
        <div className="mb-4 inline-block rounded-full bg-amber-100 px-4 py-1 text-sm font-semibold text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
          Alpha Version
        </div>

        <h2 className="text-brand-600 mb-4 text-xl font-semibold">
          Noten- und Zeugnisverwaltungssoftware
        </h2>
        <p className="mb-6 text-6xl font-bold text-gray-900 dark:text-gray-200">
          Erstelle Zeugnisse als wäre es {year}
        </p>
        <p className="mb-10 text-2xl text-gray-500">
          FinalGrade ist eine quelloffene Plattform für Schulen, <br /> um Noten
          zu erfassen und Dokumente zu erstellen.
        </p>
      </Container>

      <div className="flex items-center justify-center gap-4">
        <Link
          to="/docs"
          className="bg-brand-600 text-brand-50 hover:bg-brand-500 cursor-pointer rounded-full px-6 py-3 font-medium transition-colors"
        >
          Erste Schritte
        </Link>
        <Link
          to="/docs/$"
          params={{
            _splat: 'self-hosting/voraussetzungen',
          }}
          className="dark:text-brand-50 cursor-pointer rounded-full border px-6 py-3 font-medium transition-colors hover:bg-gray-100 dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/10"
        >
          Selber Betreiben
        </Link>
      </div>

      <div className="flex items-center justify-center p-4">
        <div className="w-md overflow-hidden rounded-2xl border border-gray-200 shadow-lg dark:border-gray-800 dark:bg-gray-900">
          <header className="flex items-center gap-2 border-b border-gray-200 bg-gray-100 p-4 text-lg dark:border-gray-800 dark:bg-transparent">
            <PiTerminal className="text-lg" />{' '}
            <span className="text-sm text-gray-600 uppercase dark:text-gray-300">
              Terminal
            </span>
          </header>
          <main className="space-y-4 p-4">
            <div className="flex justify-between">
              <div className="flex w-full gap-2 overflow-hidden font-mono whitespace-nowrap md:text-lg">
                <span className="text-amber-300">npx</span>
                <span className="dark:text-gray-100">@finalgrade/app</span>
                <span className="text-gray-500 dark:text-gray-600">--open</span>
              </div>

              <Copy>npx @finalgrade/app --open</Copy>
            </div>
            <div className="text-sm text-gray-600">
              probier's aus {' — '}
              <a
                className="text-rose-400 transition-colors hover:text-rose-500"
                href="https://nodejs.org/en/download"
              >
                NodeJS 26+
              </a>{' '}
              Umgebung vorausgesetzt
            </div>
          </main>
        </div>
      </div>

      <div className="mb-20 flex items-center px-6 md:px-20">
        <DeviceBorder>
          <img
            src="/screenshots/documents-details-light.webp"
            className="w-full"
            alt="Zeugnis-Editor"
          />
        </DeviceBorder>
      </div>

      <Container>
        <section className="flex flex-col items-center">
          <H2>Features</H2>
          <Slogan>Flexible Zeugnisse ohne Grenzen</Slogan>
          <Paragraph className="text-center">
            FinalGrade automatisiert die jährliche Einrichtung von Klassen,
            Fächern und <br /> Bewertungsstrukturen direkt aus dem Curriculum.
          </Paragraph>

          <div className="my-20 grid w-full gap-6 md:grid-cols-6 md:grid-rows-2">
            {/* <Card.Root className="md:col-span-4">
              <Card.Header number="01">Lehrplan</Card.Header>
              <Card.Image>
                <CurriculumGraph />
              </Card.Image>
              <Card.Content>
                <Card.Slogan>Automatisierung</Card.Slogan>
                <Card.Text>
                  Du konfigurierst einmal einen Lehrplan. Daraus wird
                  abgeleitet, welche Kurse existieren. Im nächsten Schuljahr
                  pflegst du nur noch Änderungen.
                </Card.Text>
              </Card.Content>
            </Card.Root>
            <Card.Root className="md:col-span-2">
              <Card.Header number="02">Import</Card.Header>
              <Card.Image>
                <ImportGraph />
              </Card.Image>
              <Card.Content>
                <Card.Slogan>Importiere Daten aus diversen Quellen</Card.Slogan>
                <Card.Text>
                  Daten können aus unterschiedlichen Quellen importiert werden.
                </Card.Text>
              </Card.Content>
            </Card.Root>

            <Card.Root className="md:col-span-6">
              <Card.Header number="03">Leistungsbewertung</Card.Header>
            </Card.Root>

            <Card.Root className="md:col-span-4">
              <Card.Header number="04">Zeugnis</Card.Header>
              <Card.Image>
                <ExamGraph />
              </Card.Image>
              <Card.Content>
                <Card.Slogan>Endnoten, Vermerke, Berichte</Card.Slogan>
                <Card.Text>
                  Endnoten, besuchte Kurse, Beurteilungen und vieles mehr können
                  im Zeugnis angezeigt werden. Vieles davon wird automatisch
                  angezeigt.
                </Card.Text>
              </Card.Content>
            </Card.Root>
            <Card.Root className="md:col-span-2">
              <Card.Header number="05">Export</Card.Header>
              <Card.Image>
                <ExportGraph />
              </Card.Image>
              <Card.Content>
                <Card.Slogan>Zeugnis als PDF exportieren</Card.Slogan>
                <Card.Text>
                  Dokumente können einfach als PDF exportiert werden.
                </Card.Text>
              </Card.Content>
            </Card.Root> */}

            <Card.Root className="md:col-span-2">
              <Card.Icon>
                <PiStackPlusDuotone />
              </Card.Icon>
              <Card.Content>
                <Card.Title>Automatisierung</Card.Title>
                <Card.Text>
                  Du konfigurierst einmal einen Lehrplan. Daraus wird
                  abgeleitet, welche Kurse existieren. Im nächsten Schuljahr
                  pflegst du nur noch Änderungen.
                </Card.Text>
              </Card.Content>
            </Card.Root>

            <Card.Root className="md:col-span-2">
              <Card.Icon>
                <PiBoxArrowUpDuotone />
              </Card.Icon>
              <Card.Content>
                <Card.Title>Daten-Import</Card.Title>
                <Card.Text>
                  Daten können aus unterschiedlichen Quellen importiert werden.
                </Card.Text>
              </Card.Content>
            </Card.Root>

            <Card.Root className="md:col-span-2">
              <Card.Icon>
                <PiGraduationCapDuotone />
              </Card.Icon>
              <Card.Content>
                <Card.Title>Leistungsbewertung</Card.Title>
                <Card.Text>
                  Leistungsbewertungen können flexibel konfiguriert werden. Es
                  gibt keine Grenzen, wie viele Noten, Vermerke oder Berichte in
                  einem Zeugnis angezeigt werden können.
                </Card.Text>
              </Card.Content>
            </Card.Root>

            <Card.Root className="md:col-span-3">
              <Card.Icon>
                <PiGraduationCapDuotone />
              </Card.Icon>
              <Card.Content>
                <Card.Title>Zeugnisse</Card.Title>
                <Card.Text>
                  Endnoten, besuchte Kurse, Beurteilungen und vieles mehr können
                  im Zeugnis angezeigt werden. Vieles davon wird automatisch
                  angezeigt.
                </Card.Text>
              </Card.Content>
            </Card.Root>

            <Card.Root className="md:col-span-3">
              <Card.Icon>
                <PiFilePdfDuotone />
              </Card.Icon>
              <Card.Content>
                <Card.Title>Export</Card.Title>
                <Card.Text>
                  Dokumente können einfach als PDF exportiert werden.
                </Card.Text>
              </Card.Content>
            </Card.Root>
          </div>
        </section>
      </Container>

      <div className="mb-20 flex items-center px-6 md:px-20">
        <DeviceBorder>
          <img
            src="/screenshots/course-detail-light.webp"
            className="w-full"
            alt="Kurs-Ansicht"
          />
        </DeviceBorder>
      </div>

      <div className="mb-20 flex items-center px-6 md:px-20">
        <DeviceBorder>
          <img
            src="/screenshots/assessment-light.webp"
            className="w-full"
            alt="Leistungsbewertung Eingabe"
          />
        </DeviceBorder>
      </div>

      <Container className="mb-40">
        <section className="flex w-full flex-col items-center">
          <H2>FAQ</H2>
          <Slogan>Häufig gestellte Fragen</Slogan>

          <div className="w-full gap-x-20 md:flex">
            {splitIntoN(faqItems, 2).map((batch) => (
              <Accordion.Root
                className="md:w-1/2"
                key={`faq-${batch.map(({ id }) => id).join('-')}`}
              >
                {batch.map((item) => (
                  <Accordion.Item key={item.id} className="" value={item.id}>
                    <Accordion.Trigger>{item.question}</Accordion.Trigger>
                    <Accordion.Content>{item.answer}</Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            ))}
          </div>
        </section>
      </Container>

      <div className="mb-20 flex items-center px-6 md:px-20">
        <DeviceBorder>
          <img
            src="/screenshots/students-light.webp"
            className="w-full"
            alt="Schüler-Tabelle"
          />
        </DeviceBorder>
      </div>
    </MainLayout>
  )
}
