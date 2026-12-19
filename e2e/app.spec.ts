import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test.beforeEach(({ page }) => { page.on('request', (r) => { if (!/^(http:\/\/localhost|blob:|data:)/.test(r.url())) throw new Error(`Unexpected request to ${r.url()}`) }) })
const csv = (text: string) => ({ name: 'mine.csv', mimeType: 'text/csv', buffer: Buffer.from(text) })

test('routes a typed ticket, or hands it to a person', async ({ page }) => {
  await page.goto('/?lang=vi'); await expect(page.locator('.tracks .on')).toContainText('Bảo hành')
  await page.getByRole('textbox').fill('quên mật khẩu từ hôm qua'); await expect(page.locator('.tracks .on')).toContainText('Tài khoản')
  await page.getByRole('textbox').fill('zzz qqq'); await expect(page.locator('.tracks .on')).toContainText('một người xem')
})
test('learns from your file, then routes another and finds repeats', async ({ page }) => {
  await page.goto('/?lang=en'); await page.locator('.tracks .on').waitFor()
  const rows = Array.from({ length: 30 }, (_, i) => `<b>invoice</b> number ${i} is wrong please fix,billing\nthe app crashes on start screen ${i},bug`)
  await page.getByTestId('past').setInputFiles(csv('message,team\n' + rows.join('\n'))); await expect(page.locator('.state')).toContainText('60 tickets with 2 labels')
  await page.getByRole('textbox').fill('<b>invoice</b> number 99 is wrong please fix'); await expect(page.locator('.tracks .on')).toContainText('billing'); await expect(page.locator('.near')).toContainText('<b>invoice</b>')
  await page.getByTestId('fresh').setInputFiles(csv('id,message\n1,app crashes on the start screen\n2,invoice is wrong\n3,App crashes on the start screen!')); await expect(page.getByText(/^3 tickets: .* 1 repeat/)).toBeVisible()
  const wait = page.waitForEvent('download'); await page.getByRole('button', { name: 'Download result' }).click(); expect(readFileSync(await (await wait).path(), 'utf8').trim().split('\r\n')[3]).toMatch(/"bug","[01]\.\d+","1"$/)
})
test('explains a file it cannot learn from', async ({ page }) => { await page.goto('/?lang=en'); await page.locator('.tracks .on').waitFor(); await page.getByTestId('past').setInputFiles(csv('a,b\nx,y')); await expect(page.getByRole('alert')).toContainText('at least 20 tickets') })
test('fits a phone', async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/?lang=vi'); await page.locator('.tracks .on').waitFor(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390) })
