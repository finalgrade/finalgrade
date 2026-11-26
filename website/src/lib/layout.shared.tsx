import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { appName, GITHUB_URL } from './shared.js'

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: appName,
    },
    githubUrl: GITHUB_URL,
  }
}
