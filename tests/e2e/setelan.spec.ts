import { expect, type Page, test } from '@playwright/test'
import { awasi, isiSimpanan } from './bantu'

const isi = (page: Page) => page.evaluate(() => { const s = (window as any).__toko.getState(); return { suara: s.suara, ...s.setelan } as Record<string, unknown> })
const gerigi = (page: Page) => page.getByRole('button', { name: 'Pengaturan' })

test('pengaturan dibuka sekali tekan, langsung berlaku, dan tetap tersimpan', async ({ page }) => {
  const masalah = awasi(page)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Mulai perjalanan' })).toBeEnabled()
  // Di HP, analog menyala sejak awal untuk semua umur.
  expect(await isi(page)).toEqual({ suara: true, narator: 10, alam: 10, analog: true, sisi: 'kiri', ukuran: 'sedang', hemat: false, getar: true, tunggang: false })
  await gerigi(page).tap()
  const dialog = page.getByRole('dialog', { name: 'Pengaturan' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('slider', { name: 'Angin dan ketukan' }).fill('3')
  await dialog.getByText('Kanan', { exact: true }).tap()
  await dialog.getByText('Besar', { exact: true }).tap()
  await dialog.getByRole('switch', { name: 'Hemat baterai' }).tap()
  await dialog.getByRole('button', { name: 'Tutup' }).tap()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Mulai perjalanan' })).toBeEnabled()
  expect(await isi(page)).toMatchObject({ alam: 3, sisi: 'kanan', ukuran: 'besar', hemat: true })
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await expect(page.locator('#analog')).toBeVisible()
  const k = (await page.locator('#analog').boundingBox())!
  expect(k.x).toBeGreaterThan(page.viewportSize()!.width / 2)
  await expect.poll(() => page.evaluate(() => { const d = (window as any).__dunia; return [d.rasio, d.langit.surya.castShadow] })).toEqual([1, false])

  // Dari dalam permainan juga sekali tekan.
  await gerigi(page).tap()
  await dialog.getByRole('switch', { name: 'Analog dan tombol aksi' }).tap()
  await expect(dialog.getByText('Letak analog')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Tutup' }).tap()
  await expect(page.locator('#analog')).toHaveCount(0)
  await gerigi(page).tap()
  await dialog.getByRole('button', { name: 'Kembalikan pengaturan awal' }).tap()
  expect(await isi(page)).toEqual({ suara: true, narator: 10, alam: 10, analog: true, sisi: 'kiri', ukuran: 'sedang', hemat: false, getar: true, tunggang: false })
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.langit.surya.castShadow)).toBe(true)
  expect(masalah).toEqual([])
})
test('volume narator berlaku untuk rekaman, dan contohnya terdengar saat digeser', async ({ page }) => {
  await page.addInitScript(() => {
    const G = window.GainNode
    ;(window as any).__pintu = []
    window.GainNode = class extends G { constructor(c: BaseAudioContext, o?: GainOptions) { super(c, o); (window as any).__pintu.push(this) } }
  })
  await isiSimpanan(page, 0, 'kecil', 3, true, { narator: 5 })
  await page.goto('/')
  await gerigi(page).tap()
  await page.getByRole('slider', { name: 'Narator' }).press('ArrowLeft')
  await expect.poll(() => page.evaluate(() => ((window as any).__suara ?? []) as string[])).toContain('mulai 03-bagus')
  // Volume 4 dari 10 = 0,16, karena dikuadratkan.
  await expect.poll(() => page.evaluate(() => (window as any).__pintu.some((g: GainNode) => Math.abs(g.gain.value - 0.16) < 0.005))).toBe(true)
  await page.getByRole('switch', { name: 'Nyalakan suara' }).tap()
  await expect(page.getByRole('slider', { name: 'Narator' })).toBeDisabled()
})
test('simpanan pengaturan yang rusak diganti nilai bawaan', async ({ page }) => {
  await isiSimpanan(page, 1, 'kecil', 3, false, { narator: 99, alam: '7', sisi: 'atas', ukuran: null, hemat: 'ya', analog: false } as never)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Lanjutkan dari bacaan 2' })).toBeVisible()
  expect(await isi(page)).toEqual({ suara: false, narator: 10, alam: 10, analog: false, sisi: 'kiri', ukuran: 'sedang', hemat: false, getar: true, tunggang: false })
})
