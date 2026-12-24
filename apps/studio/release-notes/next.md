Templates now specify a single `page` entry point. Its component renders one
`Page` from `finalgrade/studio` for each physical page, in document order.
The entry point may import separate components for individual pages, and may
conditionally render or repeat them based on the document data. Pages should be
top-level and must not be nested. Page sizing and overflow remain explicit;
content is not automatically distributed across pages.