import { expect, test } from '@playwright/test'
import { bab3 } from '../../src/data/bab3'
import { NARASI } from '../../src/data/narasi'
import { awasi, dekati, dorongLurus, isiSimpanan, lompat, tungguBabak } from './bantu'

// Kegiatan dan bacaan Bab 3 diuji di laptop.spec.ts dan hp.spec.ts. Di sini yang diuji dua babaknya.
test('setelah kisah di Gua Hira selesai, narator mengantar ke babak lembah, dan untanya mulai menghadap jalan', async ({ page }) => {
  const masalah = awasi(page), tirai = page.locator('.tirai'), lembah = bab3.babak![1]
  await isiSimpanan(page, 3)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  expect(await tungguBabak(page, 3), 'gua ada di ujung babak pertama').toBe(3)
  await page.evaluate(() => { (window as any).__dunia.pindahKe(0.97); (window as any).__toko.setState({ dikerjakan: 3, panel: 'baca' }) })
  await page.getByRole('button', { name: 'Lanjutkan perjalanan' }).click()
  await expect(tirai.getByRole('heading', { name: lembah.judul })).toBeVisible({ timeout: 8_000 })
  await expect(tirai.getByText(NARASI[lembah.ucap!])).toBeVisible()
  expect(await tungguBabak(page, 4)).toBe(0)
  await expect(tirai).toHaveCount(0)
  expect(await page.evaluate(() => { const d = (window as any).__dunia; return { arah: d.arah, awal: d.u < 0.1 } })).toEqual({ arah: 1, awal: true })
  await expect(page.getByText('Bacaan 5/7')).toBeVisible()
  expect(masalah).toEqual([])
})
test('perkemahan mengikuti kemajuan: tendanya roboh sebelum lima kebaikan, dan berdiri sesudahnya', async ({ page }) => {
  const masalah = awasi(page), kemah = () => page.evaluate(() => { const k = (window as any).__dunia.kemah; return k ? { tegak: Math.round(k.roboh.scale.y * 100) / 100, lelah: k.unta.lelah as number } : null })
  await isiSimpanan(page, 3)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await tungguBabak(page, 3)
  expect(await kemah(), 'di gunung tidak ada perkemahan').toBeNull()
  await lompat(page, 4)
  await expect.poll(kemah).toEqual({ tegak: 0.34, lelah: 1 })
  await lompat(page, 5)
  await expect.poll(kemah).toEqual({ tegak: 1, lelah: 0 })
  expect(masalah).toEqual([])
})
for (const tunggang of [false, true]) test(`semua kitab bisa dicapai dari awal babaknya hanya dengan menahan panah atas, dilihat dari ${tunggang ? 'punggung unta' : 'belakang'}`, async ({ page }) => {
  test.setTimeout(110_000)
  await dorongLurus(page, 3, [0, 1, 2, 3, 4, 5, 6], tunggang)
})
test('kegiatan fajar memandang ke lembah tempat matahari terbit, bukan ke lereng gunung', async ({ page }) => {
  await isiSimpanan(page, 0)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await dekati(page, 0)
  await expect(page.getByText('Langit masih gelap')).toBeVisible()
  await page.waitForTimeout(2500)
  // Gunungnya berpusat di titik nol, jadi arah pandangnya harus menjauhi titik itu.
  const arah = await page.evaluate(() => { const d = (window as any).__dunia, k = d.kamera.position, v = d.kamera.getWorldDirection(k.clone()), p = d.penanda[0].grup.position; return { keluar: (v.x * k.x + v.z * k.z) / Math.hypot(k.x, k.z), jauh: Math.hypot(k.x - p.x, k.z - p.z) } })
  expect(arah.keluar).toBeGreaterThan(0.5)
  expect(arah.jauh, 'kameranya di dekat kitab pertama').toBeLessThan(25)
})
for (const [layar, width, height] of [['laptop', 1280, 760], ['HP tegak', 412, 840], ['HP rebah', 780, 360]] as const) test(`kisah Khadijah di ${layar}: tidak ada barang perkemahan di belakang nama beliau ﷺ`, async ({ page }) => {
  await page.setViewportSize({ width, height })
  await isiSimpanan(page, 4)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).click()
  await dekati(page, 4)
  await expect.poll(() => page.evaluate(() => (window as any).__toko.getState().kegiatan)).toBe('kebaikan')
  await page.evaluate(() => { const d = (window as any).__dunia; d.akhiriKegiatan(true); (window as any).__toko.setState((s: any) => ({ kegiatan: null, dikerjakan: s.selesai, panel: 'baca' })) })
  await expect(page.getByRole('dialog').getByRole('heading', { name: bab3.pos[4].judul })).toBeVisible()
  // Kalimat kedua memang menyorot perkemahannya, jadi yang diperiksa kalimat pertama.
  await expect(page.getByRole('button', { name: /Lanjutkan perjalanan/ })).toBeEnabled({ timeout: 12_000 })
  await page.evaluate(() => { (window as any).__lajuBaca = 0.05 })
  await page.getByRole('button', { name: 'Kalimat 1' }).click()
  await page.waitForTimeout(1500)
  const kotak = await page.evaluate(() => {
    const d = (window as any).__dunia, V = d.kamera.position.constructor
    const rentang = (o: any) => {
      const x: number[] = [], y: number[] = []
      o.updateWorldMatrix(true, true)
      o.traverse((m: any) => { const p = m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i += 2) { const v = m.localToWorld(new V().fromBufferAttribute(p, i)).project(d.kamera); if (v.z < 1) { x.push(v.x); y.push(v.y) } } })
      return x.length ? { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) } : null
    }
    const barang = d.kemah.grup.children.map(rentang).filter((b: any) => b)
    return { nama: rentang(d.tulisan[0])!, barang, tampak: d.tulisan[0].visible as boolean }
  })
  expect(kotak.tampak).toBe(true)
  const { nama, barang } = kotak
  expect(barang.length).toBeGreaterThan(5)
  expect(barang.filter((b: any) => b.x1 > nama.x0 && b.x0 < nama.x1 && b.y1 > nama.y0 && b.y0 < nama.y1)).toEqual([])
})
