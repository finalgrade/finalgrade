import {
  DOCUMENT_VIEW_MAX_ZOOM,
  DOCUMENT_VIEW_MIN_ZOOM,
  useCanvasMethods,
} from '@repo/document-view'
import { useNavigate } from '@tanstack/react-router'
import { clamp, round } from 'remeda'
import { DocumentViewToolbar } from '@/components/document-view/toolbar.js'
import { useDocumentPageParams } from './hooks.js'

export const ReportEditorToolbar = () => {
  const { pagesPerRow } = useDocumentPageParams()
  const navigate = useNavigate({
    from: '/documents',
  })

  const canvasController = useCanvasMethods()

  const handleZoomIn = () => {
    canvasController.setZoom((prev) =>
      clamp(round(prev + 0.2, 1), {
        max: DOCUMENT_VIEW_MAX_ZOOM,
        min: DOCUMENT_VIEW_MIN_ZOOM,
      })
    )
  }

  const handleZoomOut = () => {
    canvasController.setZoom((prev) =>
      clamp(round(prev - 0.2, 1), {
        max: DOCUMENT_VIEW_MAX_ZOOM,
        min: DOCUMENT_VIEW_MIN_ZOOM,
      })
    )
  }

  const handleReset = () => {
    canvasController.setZoom(() => 1)
  }

  return (
    <DocumentViewToolbar
      pagesPerRow={pagesPerRow ?? 1}
      onPagesPerRowToggle={() => {
        navigate({
          replace: true,
          search: (prev) => ({
            ...prev,
            pagesPerRow: prev.pagesPerRow && prev.pagesPerRow > 1 ? 1 : 2,
          }),
        })
      }}
      onZoomIn={handleZoomIn}
      onZoomOut={handleZoomOut}
      onReset={handleReset}
    />
  )
}
