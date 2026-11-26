import { PAPER_SIZES } from '#api/library/entites/templates/paper-sizes.js'
import type { Template } from '#api/library/entites/templates/template.js'

export const createPageStyles = ({
  pageSize,
  overflow = 'hidden',
  orientation = 'portrait',
}: {
  overflow: Template['page']['overflow']
  pageSize: Template['page']['size']
  orientation: Template['page']['orientation']
}) => {
  const width =
    orientation === 'landscape'
      ? PAPER_SIZES[pageSize].heightMm
      : PAPER_SIZES[pageSize].widthMm
  const height =
    orientation === 'landscape'
      ? PAPER_SIZES[pageSize].widthMm
      : PAPER_SIZES[pageSize].heightMm

  return `
      html,
      body {
        margin: 0;
        padding: 0;
      }

      @page {
        size: ${pageSize} ${orientation};
        margin: 0;
      }

      @media print { 
        .page-break { break-after: page; } 
      }
      
      .page {
        break-after: page;
        height: ${height}mm;
        width: ${width}mm;
        ${overflow === 'hidden' ? 'overflow: hidden;' : ''}
      }
    `
}
