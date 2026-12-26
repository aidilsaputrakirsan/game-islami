import { expect, test } from '@playwright/test'
import { awasi, dekati, isiSimpanan, jalan, jari, kerjakan, lanjut } from './bantu'

test('di HP: satu jari cukup untuk berjalan, menggeser fajar, dan menyiapkan bekal', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, true)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  for (const no of [0, 1]) {
    await jalan(page, j)
    await kerjakan(page, j, 'geser')
    const lebar = await page.evaluate(() => { const e = document.querySelector('dialog > div')!; return e.scrollWidth - e.clientWidth })
    expect(lebar, 'isi panel tidak boleh melebar ke samping').toBeLessThanOrEqual(1)
    await lanjut(page, no)
  }
  expect(masalah).toEqual([])
})
test('di HP: menahan satu jari terus memandu unta', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  const cdp = await page.context().newCDPSession(page), u = () => page.evaluate(() => (window as any).__dunia.u as number)
  const awal = await u()
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 250, y: 330 }] } as never)
  await page.waitForTimeout(900)
  const tengah = await u()
  await page.waitForTimeout(900)
  const akhir = await u()
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] } as never)
  expect(tengah).toBeGreaterThan(awal)
  expect(akhir).toBeGreaterThan(tengah)
})
test('di HP: lima kebaikan bisa dikerjakan dengan ketukan', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, true)
  await isiSimpanan(page, 4)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).tap()
  await dekati(page, 4)
  await kerjakan(page, j, 'ketuk')
  await lanjut(page, 4)
  await expect(page.getByText('Bacaan 6/7')).toBeVisible()
  expect(masalah).toEqual([])
})
