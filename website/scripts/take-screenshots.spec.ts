import { type PageScreenshotOptions, test } from '@playwright/test'
import { sleep } from '@repo/utils'

export default test.use({
  baseURL: 'http://localhost:8000',
  browserName: 'chromium',
  deviceScaleFactor: 2,
  headless: false,
  viewport: { height: 800, width: 1200 },
})

const pageScreenShotOptions: PageScreenshotOptions = {
  animations: 'disabled',
  caret: 'hide',
  fullPage: true,
  scale: 'device',
  type: 'webp',
}

test('take screenshots', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('textbox', { name: 'Benutzername' }).click()
  await page.getByRole('textbox', { name: 'Benutzername' }).fill('admin')
  await page.getByRole('textbox', { name: 'Benutzername' }).press('Tab')
  await page.getByRole('textbox', { name: 'Password' }).fill('admin')
  await page.getByRole('button', { name: 'Anmelden' }).click()

  // wait for redirect to dashboard
  await page.waitForURL('/')

  // wait for fonts to load
  await page.evaluate(() => document.fonts.ready)

  // remove div with class .tsqd-parent-container
  await page.evaluate(() => {
    const element = document.querySelector('.tsqd-parent-container')
    if (element) {
      element.remove()
    }
  })

  await page.goto('/courses')

  await page.waitForLoadState('load')
  await page.waitForSelector('table')
  await page.screenshot({
    ...pageScreenShotOptions,
    path: 'public/screenshots/courses-light.webp',
  })

  await page.getByRole('cell', { name: 'Biologie' }).first().click()
  await page.waitForLoadState('networkidle')
  await sleep(1000)
  await page.screenshot({
    ...pageScreenShotOptions,
    path: 'public/screenshots/course-detail-light.webp',
  })

  await page.getByRole('button', { name: '1' }).nth(1).click()
  await page.waitForLoadState('networkidle')
  await sleep(500)
  await page.screenshot({
    ...pageScreenShotOptions,
    path: 'public/screenshots/assessment-light.webp',
  })

  await page.goto('/students')
  await page.waitForLoadState('load')
  await page.waitForSelector('table')
  await page.screenshot({
    ...pageScreenShotOptions,
    path: 'public/screenshots/students-light.webp',
  })

  await page.goto('/documents')
  await page.waitForLoadState('load')
  await page.waitForSelector('iframe')

  await sleep(500)

  await page.screenshot({
    ...pageScreenShotOptions,
    path: 'public/screenshots/documents-light.webp',
  })

  await page.getByRole('button', { name: 'Studentdetails öffnen' }).click()

  await page.screenshot({
    ...pageScreenShotOptions,
    path: 'public/screenshots/documents-details-light.webp',
  })
})
