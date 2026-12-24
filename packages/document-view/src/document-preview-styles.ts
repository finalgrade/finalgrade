export const DOCUMENT_PREVIEW_STYLES = `
  #document {
    display: grid;
    grid-template-columns: repeat(var(--document-pages-per-row, 1), max-content);
    gap: 40px;
    width: max-content;
    padding: 8px;
  }

  /* When there is only one page, we want to center it in the iframe. */
  #document:not(:has(> [data-document-page]:nth-child(2 of [data-document-page]))) {
    grid-template-columns: max-content;
  }

  #document > [data-document-page] {
    border-radius: 0.5rem;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  }

  :where(#document > [data-document-page]) {
    background-color: white;
  }
`
