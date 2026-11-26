import type { GetDocumentPDFInput } from '@repo/api/library/services/document/dto/input/get-document-pdf.js'
import { tryCatch } from '@repo/utils'
import { honoClient } from '@/api/adapters/hono.js'

export const printStudents = async ({
  templateName,
  semesterId,
  studentIds,
}: GetDocumentPDFInput) => {
  // Open window immediately in click context to avoid popup blocker
  // when PDF generation takes too long
  const newWindow = window.open('', '_blank')
  if (newWindow) {
    const doc = newWindow.document
    doc.title = 'PDF wird generiert…'

    const style = doc.createElement('style')
    style.textContent = `
      body { margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; color: #555; gap: 16px; }
      .spinner { width: 40px; height: 40px; border: 3px solid #e0e0e0; border-top-color: #555; border-radius: 50%; animation: spin 0.8s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
    `
    doc.head.appendChild(style)

    const spinner = doc.createElement('div')
    spinner.className = 'spinner'
    doc.body.appendChild(spinner)

    const label = doc.createElement('p')
    label.textContent = 'PDF wird generiert…'
    doc.body.appendChild(label)
  }

  const res = await tryCatch(() =>
    honoClient.api.pdf.print.$post({
      json: { semesterId, studentIds, templateName },
    })
  )

  if (res.error) {
    newWindow?.close()
    console.error('Error fetching PDF:', res.error)
    alert('Fehler beim Generieren des PDFs. Bitte versuche es erneut.')
    return
  }

  const blob = await res.value.blob()
  const url = URL.createObjectURL(blob)
  if (newWindow) {
    newWindow.location.href = url
  }
}
