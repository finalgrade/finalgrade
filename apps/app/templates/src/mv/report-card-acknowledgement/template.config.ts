import { createTemplate } from 'finalgrade/studio'

export default createTemplate({
  description:
    'Dieses Template dient als Empfangsbestätigung für das Zeugnis. Es enthält keine Noten, sondern nur die Bestätigung, dass das Zeugnis ausgehändigt wurde.',
  displayName: 'Zeugnis-Empfangsbestätigung',
  documentType: 'report_card_acknowledgement',
  germanState: 'MV',
  label: 'Empfangsbestätigung fürs Zeugnis',
  name: 'builtin.mv.report-card-acknowledgement',
  orientation: 'portrait',
  pages: ['page1.tsx'],
  size: 'A4',
  templateVersion: '1.0.0',
})
  .addValidator({
    description:
      'Das Datum des Zeugnisses muss für diese Empfangsbestätigung angegeben werden.',
    level: 'error',
    title: 'Datum des Zeugnisses fehlt',
    when: {
      empty: true,
      path: 'activeSemester.dateOfIssue.formatted',
    },
  })
