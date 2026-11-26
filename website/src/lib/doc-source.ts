import { docs } from 'collections/server.js'
import { loader } from 'fumadocs-core/source'
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons'
import { docsRoute } from './shared.js'

export const docSource = loader({
  source: docs.toFumadocsSource(),
  baseUrl: '/docs',
  plugins: [lucideIconsPlugin()],
})

export function markdownPathToSlugs(segs: string[]) {
  if (segs.length === 0) {
    return []
  }

  const out = [...segs]
  out[out.length - 1] = out[out.length - 1].replace(/\.md$/, '')
  if (out.length === 1 && out[0] === 'index') {
    out.pop()
  }
  return out
}

export function docsSlugsToMarkdownPath(slugs: string[]) {
  const segments = [...slugs]
  if (segments.length === 0) {
    segments.push('index.md')
  } else {
    segments[segments.length - 1] += '.md'
  }

  return {
    segments,
    url: `${docsRoute}/${segments.join('/')}`,
  }
}

export function getDocsPageMarkdownUrl(slugs: string[]) {
  const segments = [...slugs]
  if (segments.length === 0) {
    segments.push('index.md')
  } else {
    segments[segments.length - 1] += '.md'
  }

  return {
    segments,
    url: `${docsRoute}/${segments.join('/')}`,
  }
}

export async function getLLMText(page: (typeof docSource)['$inferPage']) {
  const processed = await page.data.getText('processed')

  return `# ${page.data.title} (${page.url})

${processed}`
}
