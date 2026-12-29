import { expect, type Page, test } from '@playwright/test'
import { BAB, DAFTAR_BAB } from '../../src/data/bab'
import { bab1 } from '../../src/data/bab1'
import { JEDA } from '../../src/data/jeda'
import { kalimat } from '../../src/data/narasi'
import { awasi, dekati, isiSimpanan, lanjut, lompat, tungguBabak } from './bantu'

// Tampilan kisah untuk umur 5–7 tahun. Dipakai pos ke-4 Bab 1, karena langsung bacaan tanpa kegiatan.
const no = 3, p = bab1.pos[no], semua = kalimat(p.kisah)
const suara = (page: Page) => page.evaluate(() => ((window as any).__suara ?? []) as string[])
const kini = (page: Page, n: number) => page.locator(`button[aria-label="Kalimat ${n}"][aria-current=true]`)
async function buka(page: Page, tingkat = 'kecil', bersuara = false, laju = 1) {
  await isiSimpanan(page, no, tingkat, 1, bersuara)
  await page.addInitScript((n) => { (window as any).__lajuBaca = n }, laju)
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
  await expect(tombol, 'menunggu naratornya selesai').toBeDisabled()
  await expect.poll(() => suara(page), { timeout: 10_000 }).toContain(`selesai ${id}`)
  await expect(tombol).toBeEnabled()
  await expect(tombol).toHaveClass(/ajak/)
  expect(masalah).toEqual([])
})
test('tombol lanjut menunggu kisahnya habis, dan kalimat yang belum terdengar tidak bisa dilompati', async ({ page }) => {
  const masalah = awasi(page), tombol = page.getByRole('button', { name: 'Lanjutkan perjalanan' }), titik = (n: number) => page.getByRole('button', { name: `Kalimat ${n}`, exact: true })
  await buka(page, 'kecil', false, 5)
  await expect(kini(page, 1)).toBeVisible()
  await expect(tombol).toBeDisabled()
  await expect(titik(semua.length)).toBeDisabled()
  await expect(kini(page, 2)).toBeVisible()
  await expect(titik(3)).toBeDisabled()
  // Kalimat yang sudah terdengar boleh diulang, dan kisahnya tetap harus diteruskan sampai habis.
  await titik(1).click()
  await expect(kini(page, 1)).toBeVisible()
  await expect(kini(page, semua.length)).toBeVisible({ timeout: 12_000 })
  await expect(tombol, 'kalimat terakhirnya belum selesai').toBeDisabled()
  await expect(tombol).toBeEnabled()
  await expect(tombol).toHaveClass(/\bajak\b/)
  // Setelah didengar sampai habis, anak bebas mengulang bagian mana pun tanpa terkunci lagi.
  await titik(3).click()
  await expect(page.locator('p[aria-live=polite]')).toHaveText(semua[2])
  await page.getByRole('button', { name: 'Dengarkan lagi' }).click()
  await expect(kini(page, 1)).toBeVisible()
  await tombol.click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__toko.getState().kemajuan[1])).toBe(no + 1)
  expect(masalah).toEqual([])
})
for (const nomor of DAFTAR_BAB) test(`Bab ${nomor}: setelah kisahnya selesai, tidak ada kalimat kisah yang terdengar lagi di jalan`, async ({ page }) => {
  const { pos } = BAB[nomor]
  // Tiap pos butuh sekitar 6 detik, termasuk layar pergantian babak.
  test.setTimeout(20_000 + pos.length * 9_000)
  await isiSimpanan(page, 0, 'kecil', nomor)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await page.evaluate(() => { (window as any).__teks = []; (window as any).__toko.subscribe((s: any) => { if (s.teks && !s.panel) (window as any).__teks.push(s.teks) }) })
  for (const n of pos.keys()) {
    const di = await lompat(page, n, { dikerjakan: n, kegiatan: null, panel: 'baca' })
    await lanjut(page, n)
    if (n + 1 === pos.length) break
    // Kalau kitab berikutnya ada di babak lain, layarnya berganti dulu dan untanya mulai dari awal jalan yang baru.
    if (await tungguBabak(page, n + 1) !== di + 1) continue
    // Unta dipindahkan setahap demi setahap sampai dekat kitab berikutnya.
    await page.evaluate(async (n) => {
      const d = (window as any).__dunia, [a, b] = [n, n + 1].map((i) => d.penanda[i].grup.position), dari = d.u
      for (let i = 0; i <= 12; i++) {
        let u = dari, dekat = Infinity
        const ke = { x: a.x + ((b.x - a.x) * i) / 13, z: a.z + ((b.z - a.z) * i) / 13 }
        for (let k = 0; k <= 1; k += 0.004) { d.pindahKe(k); const j = Math.hypot(d.pos.x - ke.x, d.pos.z - ke.z); if (j < dekat) { dekat = j; u = k } }
        d.pindahKe(u)
        await new Promise((r) => setTimeout(r, 110))
      }
    }, di)
  }
  expect((await page.evaluate(() => (window as any).__teks as string[])).filter((t) => /-kisah$/.test(t))).toEqual([])
})
for (const nomor of DAFTAR_BAB) test(`Bab ${nomor}: di HP rebah, unta pemain tidak mengintip di tepi gambar kitabnya`, async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 360 })
  await isiSimpanan(page, 0, 'kecil', nomor)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  const terlihat: string[] = []
  for (const n of BAB[nomor].pos.keys()) {
    await lompat(page, n, { dikerjakan: n })
    await dekati(page, n)
    const isi = await page.evaluate(() => {
      const d = (window as any).__dunia, g = d.unta.grup, titik = d.pos.clone(), kamera = d.kamera.clone()
      d.sorot(null)
      d.sorot('kitab')
      // Untanya diletakkan di tempat menepinya, lalu tiap bagian badannya diperiksa lewat kamera kisahnya.
      const t = d.tepi ?? { x: d.pos.x, z: d.pos.z, arah: d.hadap }
      g.position.set(t.x, g.position.y, t.z)
      g.rotation.y = t.arah
      g.updateMatrixWorld(true)
      kamera.position.copy(d.pandang.dari)
      kamera.lookAt(d.pandang.lihat)
      kamera.fov = d.lensa()
      kamera.clearViewOffset()
      kamera.updateProjectionMatrix()
      kamera.updateMatrixWorld(true)
      let masuk = 0
      g.traverse((m: any) => {
        const a = m.visible && m.geometry?.attributes.position
        if (a) for (let i = 0; i < a.count; i += 7) { titik.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).project(kamera); if (titik.z < 1 && Math.abs(titik.x) < 1 && Math.abs(titik.y) < 1.3) masuk++ }
      })
      d.sorot(null)
      return masuk
    })
    if (isi) terlihat.push(`kitab ${n + 1}: ${isi} titik`)
  }
  expect(terlihat).toEqual([])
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
