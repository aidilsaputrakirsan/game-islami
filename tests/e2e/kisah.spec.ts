import { expect, type Page, test } from '@playwright/test'
import { bab1 } from '../../src/data/bab1'
import { JEDA } from '../../src/data/jeda'
import { kalimat, teksNarasi } from '../../src/data/narasi'
import { awasi, dekati, isiSimpanan, lanjut } from './bantu'

// Tampilan kisah untuk umur 5–7 tahun. Dipakai pos ke-4 Bab 1, karena langsung bacaan tanpa kegiatan.
const no = 3, p = bab1.pos[no], semua = kalimat(p.kisah)
const suara = (page: Page) => page.evaluate(() => ((window as any).__suara ?? []) as string[])
const kini = (page: Page, n: number) => page.locator(`button[aria-label="Kalimat ${n}"][aria-current=true]`)
async function buka(page: Page, tingkat = 'kecil', bersuara = false) {
  await isiSimpanan(page, no, tingkat, 1, bersuara)
  await page.goto('/')
  await page.getByRole('button', { name: `Lanjutkan dari bacaan ${no + 1}` }).click()
  await dekati(page, no)
  await expect(page.getByRole('dialog').getByRole('heading', { name: p.judul, exact: true })).toBeVisible()
}

test('kalimat berganti seirama suara narator, lalu tombol lanjutnya mengajak', async ({ page }) => {
  const masalah = awasi(page), id = p.kisah, batas = JEDA[id]!
  await buka(page, 'kecil', true)
  await expect.poll(() => suara(page), { intervals: [30] }).toContain(`mulai ${id}`)
  const awal = Date.now()
  for (const [i, detik] of batas.entries()) {
    await expect(page.locator('p[aria-live=polite]')).toHaveText(semua[i])
    await expect(kini(page, i + 2)).toBeVisible({ timeout: 12_000 })
    expect(Math.abs((Date.now() - awal) / 1000 - detik), `pergantian ke kalimat ${i + 2}`).toBeLessThan(0.8)
  }
  const tombol = page.getByRole('button', { name: 'Lanjutkan perjalanan' })
  await expect(tombol).not.toHaveClass(/ajak/)
  await expect.poll(() => suara(page), { timeout: 10_000 }).toContain(`selesai ${id}`)
  await expect(tombol).toHaveClass(/ajak/)
  expect(masalah).toEqual([])
})
test('titik kalimat memutar dari kalimat itu, dan pengeras mengulang dari awal', async ({ page }) => {
  await buka(page, 'kecil', true)
  await page.getByRole('button', { name: 'Kalimat 3' }).click()
  await expect(page.locator('p[aria-live=polite]')).toHaveText(semua[2])
  await expect.poll(() => suara(page), { timeout: 10_000 }).toContain(`selesai ${p.kisah}`)
  await page.getByRole('button', { name: 'Dengarkan lagi' }).click()
  await expect(kini(page, 1)).toBeVisible()
})
test('lanjut sebelum kisahnya habis tetap tuntas, dan kalimat intinya diulang sekali di jalan', async ({ page }) => {
  const masalah = awasi(page), inti = teksNarasi(p.kisah, p.inti)
  await buka(page)
  await expect(kini(page, 1)).toBeVisible()
  await lanjut(page, no)
  expect(await page.evaluate(() => (window as any).__toko.getState().kemajuan[1])).toBe(no + 1)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const ulang = page.getByText(inti)
  await page.waitForTimeout(700)
  await expect(ulang, 'belum diulang saat baru berangkat').toHaveCount(0)
  const ke = (n: number) => page.evaluate((n) => { const d = (window as any).__dunia, t = d.penanda[4].grup.position, a = ((window as any).__awal ??= { x: d.pos.x, z: d.pos.z, u: d.u }); let u = a.u; for (; u < 1; u += 0.004) { d.pindahKe(u); if (Math.hypot(d.pos.x - t.x, d.pos.z - t.z) < Math.hypot(a.x - t.x, a.z - t.z) * n) break } }, n)
  await ke(0.6)
  await expect(ulang).toBeVisible()
  await page.evaluate(() => (window as any).__toko.setState({ teks: null }))
  await ke(0.5)
  await page.waitForTimeout(900)
  await expect(ulang, 'tidak diulang dua kali').toHaveCount(0)
  expect(masalah).toEqual([])
})
test('pendamping bisa membuka hadits lengkap, dan Esc hanya menutup yang paling depan', async ({ page }) => {
  await buka(page)
  await expect(page.getByRole('dialog').getByRole('link'), 'anak tidak terbawa keluar dari game').toHaveCount(0)
  await page.getByRole('button', { name: 'Pendamping' }).click()
  const lengkap = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Untuk pendamping' }) })
  await expect(lengkap.getByText(p.kutipan.arab.slice(0, 40)).first()).toBeAttached()
  await expect(lengkap.getByRole('link', { name: p.kutipan.rujukan.label }).first()).toBeAttached()
  // Selama hadits lengkapnya dibaca, kisahnya menunggu di kalimat yang sama.
  await page.waitForTimeout(6000)
  await page.keyboard.press('Escape')
  await expect(lengkap).toHaveCount(0)
  await expect(kini(page, 1)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__toko.getState().selesai), 'ditutup belum berarti tuntas').toBe(no)
})
test('umur 8 tahun ke atas tetap membaca di panel', async ({ page }) => {
  await buka(page, 'sedang')
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Terjemahan hadits' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kalimat 1' })).toHaveCount(0)
})
