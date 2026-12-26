import { expect, test } from '@playwright/test'
import { bab3 } from '../../src/data/bab3'
import { awasi, dekati, jawab } from './bantu'

test('di HP: tuas sentuh menggerakkan pemain, dan semua bacaan bisa dituntaskan', async ({ page }) => {
  const masalah = awasi(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  const letak = () => page.evaluate(() => (window as any).__dunia.pos.toArray() as number[])
  const a = await letak()
  const cdp = await page.context().newCDPSession(page)
  const sentuh = (type: string, touchPoints: object[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints } as never)
  await sentuh('touchStart', [{ x: 90, y: 600 }])
  await sentuh('touchMove', [{ x: 90, y: 540 }])
  await page.waitForTimeout(700)
  await sentuh('touchEnd', [])
  const b = await letak()
  expect(Math.hypot(b[0] - a[0], b[2] - a[2])).toBeGreaterThan(2)
  for (let i = 0; i < bab3.pos.length; i++) {
    await dekati(page, i)
    await page.getByRole('button', { name: /^Baca/ }).tap()
    const lebar = await page.evaluate(() => { const e = document.querySelector('dialog > div')!; return e.scrollWidth - e.clientWidth })
    expect(lebar, 'isi panel tidak boleh melebar ke samping').toBeLessThanOrEqual(1)
    await jawab(page, i, 'tap')
  }
  await expect(page.getByRole('heading', { name: 'Bab Gua Hira selesai' })).toBeVisible()
  expect(masalah).toEqual([])
})
