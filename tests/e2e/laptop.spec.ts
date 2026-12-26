import { expect, test, type Page } from '@playwright/test'
import { bab3 } from '../../src/data/bab3'
import { awasi, isiSimpanan, jawab } from './bantu'

/** Pemain otomatis: membaca putaran panah dan jarak di layar, lalu menekan tombol seperti orang bermain. */
const ikutiPanah = (page: Page) => page.evaluate(() => new Promise<void>((beres, gagal) => {
  const tekan = new Set<string>(), awal = performance.now(), g = (window as any).__dunia
  const atur = (code: string, ya: boolean) => {
    if (tekan.has(code) === ya) return
    if (ya) tekan.add(code)
    else tekan.delete(code)
    dispatchEvent(new KeyboardEvent(ya ? 'keydown' : 'keyup', { code, key: code === 'ShiftLeft' ? 'Shift' : code, cancelable: true }))
  }
  const langkah = () => {
    const sampai = [...document.querySelectorAll('button')].some((b) => b.textContent?.startsWith('Baca'))
    const r = parseFloat(document.querySelector<SVGElement>('svg.text-fajar')?.style.transform.match(/\(([-\d.e]+)rad/)?.[1] ?? '0')
    const jauh = parseFloat(document.querySelector('.tabular-nums')?.textContent ?? '0') > 18
    g.cepat = jauh ? 3 : 1
    atur('ArrowRight', !sampai && r > 0.1)
    atur('ArrowLeft', !sampai && r < -0.1)
    atur('KeyW', !sampai && Math.abs(r) < 0.4)
    atur('ShiftLeft', !sampai && jauh)
    if (sampai) return beres()
    if (performance.now() - awal > 12_000) return gagal(new Error(`Pos tidak tercapai dalam 12 detik. Panah ${r}, letak ${g.pos.toArray()}`))
    requestAnimationFrame(langkah)
  }
  langkah()
}))

async function main(page: Page, dari: number, sampai: number) {
  for (let i = dari; i < sampai; i++) {
    await ikutiPanah(page)
    await page.keyboard.press('e')
    await jawab(page, i)
  }
}

test('mendaki dari lembah sampai gua, hanya mengikuti panah di layar', async ({ page }) => {
  const masalah = awasi(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await main(page, 0, 4)
  await expect(page.getByText('Bacaan 5/7')).toBeVisible()
  expect(masalah).toEqual([])
})

test('turun dari gua sampai bab tamat', async ({ page }) => {
  const masalah = awasi(page)
  await isiSimpanan(page, 4)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).click()
  await main(page, 4, bab3.pos.length)
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Bab Gua Hira selesai' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Buka catatan' }).click()
  for (const p of bab3.pos) await expect(dialog.getByRole('heading', { name: p.judul, exact: true })).toBeAttached()
  expect(masalah).toEqual([])
})
