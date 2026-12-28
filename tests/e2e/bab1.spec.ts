import { expect, type Page, test } from '@playwright/test'
import { bab1 } from '../../src/data/bab1'
import { letakPos } from '../../src/dunia/medan'
import { awasi, dekati, dorongLurus, isiSimpanan, jalan, jari, jawab, kelilingi, kerjakan, lanjut, letakBarang, lompat, tungguBabak } from './bantu'

test('pemain baru mulai dari Bab 1, lalu nasab dan hari lahir selesai hanya dengan mengetuk dan menggeser', async ({ page }) => {
  // Pemain baru mendengar naratornya, jadi dua kisahnya diputar dengan laju sebenarnya.
  test.setTimeout(120_000)
  const masalah = awasi(page), j = await jari(page, false)
  await page.goto('/')
  await expect(page.getByRole('radio', { name: /Bab 1/ })).toBeChecked()
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  for (const no of [0, 1]) { await jalan(page, j); await kerjakan(page, j, 'geser'); await lanjut(page, no) }
  // Kitab ketiga ada di babak berikutnya, jadi narator menyebut tempatnya dulu.
  await expect(page.getByRole('heading', { name: 'Di pinggir lembah' })).toBeVisible({ timeout: 8_000 })
  await tungguBabak(page, 2)
  await expect(page.getByText('Bacaan 3/5')).toBeVisible()
  expect(masalah).toEqual([])
})
test('umur 5–7: memberi susu, lalu dua bacaan tanpa permainan, sampai bab tamat', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 2, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await jalan(page, j)
  await kerjakan(page, j, 'geser')
  await lanjut(page, 2)
  for (const no of [3, 4]) {
    await jalan(page, j)
    expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan), 'langsung bacaan, tanpa permainan').toBeNull()
    await lanjut(page, no)
  }
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Bab Kelahiran dan masa kecil selesai' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Buka catatan' }).click()
  for (const p of bab1.pos) await expect(dialog.getByRole('heading', { name: p.judul, exact: true })).toBeAttached()
  expect(masalah).toEqual([])
})
test('remaja: urutan nama dan hari yang salah ditolak', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 0, 'besar', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await dekati(page, 0)
  await expect(page.getByText('Dengarkan urutannya')).toBeVisible()
  await j.ketuk(await letakBarang(page, '2'))
  await expect(page.getByText('Bukan nama yang itu')).toBeVisible()
  await kerjakan(page, j, 'ketuk')
  await lanjut(page, 0)
  await dekati(page, 1)
  await expect(page.getByText('mulai dari Ahad')).toBeVisible()
  await j.ketuk(await letakBarang(page, '4'))
  await expect(page.getByText('Bukan hari yang itu')).toBeVisible()
  await kerjakan(page, j, 'ketuk')
  await expect(page.getByRole('dialog').getByRole('heading', { name: "Penjelasan an-Nawawi, Ibnul Qayyim, dan al-'Awsyan" })).toBeVisible()
  await lanjut(page, 1)
  expect(masalah).toEqual([])
})
test('remaja: makanan yang salah ditolak, dan kuis tetap ada', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 2, 'besar', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await dekati(page, 2)
  await expect(page.getByRole('list', { name: '0 dari 5 selesai' })).toBeVisible()
  await j.ketuk(await letakBarang(page, 'rumput'))
  await expect(page.getByText('Bukan yang itu')).toBeVisible()
  await kerjakan(page, j, 'geser')
  await jawab(page, 2)
  for (const no of [3, 4]) { await dekati(page, no); await jawab(page, no) }
  await expect(page.getByRole('heading', { name: 'Bab Kelahiran dan masa kecil selesai' })).toBeVisible()
  expect(masalah).toEqual([])
})
test('berpindah bab lewat menu, dan kemajuan tiap bab terpisah', async ({ page }) => {
  const masalah = awasi(page)
  await isiSimpanan(page, 3, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Pilih bab' }).click()
  await page.getByText('Gua Hira').click()
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await expect(page.getByText('Bacaan 1/7')).toBeVisible()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Pilih bab' }).click()
  await expect(page.getByRole('radio', { name: /Gua Hira/ })).toBeChecked()
  await page.getByText('Kelahiran dan masa kecil').click()
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await expect(page.getByText('Bacaan 4/5')).toBeVisible()
  expect(await page.locator('canvas').count()).toBe(1)
  expect(masalah).toEqual([])
})
test('pemain lama tetap melanjutkan Bab 3 dengan kemajuannya', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jejak-sirah:bab3', JSON.stringify({ state: { selesai: 3, suara: false, tingkat: 'besar' }, version: 1 })))
  await page.goto('/')
  await expect(page.getByRole('radio', { name: /Gua Hira/ })).toBeChecked()
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await expect(page.getByText('Bacaan 4/7')).toBeVisible()
})
/** Kitab mana saja yang tulisan namanya terlihat, dan seberapa lengkap tulisannya. */
const nama = (page: Page) => page.evaluate(() => {
  const d = (window as any).__dunia
  return { kitab: d.tulisan.map((t: any, i: number) => !!t && t.visible && d.penanda[i].grup.visible) as boolean[], lengkap: d.tertulis.kini as number }
})
test('nama beliau ﷺ baru tertulis di atas kitab setelah hari Senin ditemukan, dan tidak pernah di atas unta', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 1, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 2' }).click()
  await dekati(page, 1)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  expect((await nama(page)).kitab).toEqual([false, false])
  await kerjakan(page, j, 'ketuk')
  await expect.poll(async () => (await nama(page)).lengkap).toBe(1)
  await expect.poll(async () => (await nama(page)).kitab).toEqual([false, true])
  await lanjut(page, 1)
  // Mulai babak berikutnya semua kitab bertuliskan nama. Tulisannya hanya menghilang selama segaris dengan unta atau tidak muat utuh di layar, di mana pun untanya berhenti.
  await tungguBabak(page, 2)
  const keadaan = () => page.evaluate(() => {
    const d = (window as any).__dunia, k = d.kamera.position, V = k.constructor
    return [0, 1].map((i) => {
      const q = d.penanda[i].grup.position, m = d.tulisan[i], b = (m.geometry.computeBoundingBox(), m.geometry.boundingBox)
      const tepi = [b.min.x, b.max.x].map((s) => { const v = m.localToWorld(new V(s, (b.min.y + b.max.y) / 2, 0)).project(d.kamera); return v.z < 1 ? Math.max(Math.abs(v.x), Math.abs(v.y)) : 9 })
      return { segaris: d.segarisUnta(q.x - k.x, q.z - k.z) as boolean, tepi: Math.max(...tepi) }
    })
  })
  await expect.poll(async () => {
    const s = await keadaan(), n = (await nama(page)).kitab
    // Di antara 0,8 dan 1 tulisannya sedang memudar, jadi keduanya boleh.
    return s.map(({ segaris, tepi }, i) => (segaris || tepi >= 1 ? !n[i] : tepi < 0.8 ? n[i] : true))
  }).toEqual([true, true])
  await page.evaluate((u) => (window as any).__dunia.pindahKe(u), letakPos[0].u - 0.07)
  await expect.poll(async () => (await nama(page)).kitab[0], { message: 'kitab berikutnya terlihat namanya dari jalan' }).toBe(true)
  expect(await page.evaluate(() => { let ada = false; (window as any).__dunia.unta.grup.traverse((o: any) => { ada ||= (window as any).__dunia.tulisan.includes(o) }); return ada })).toBe(false)
  expect(masalah).toEqual([])
})
test('setiap bacaan memasang satu keping bintang, dan bintangnya lengkap saat bab tamat', async ({ page }) => {
  const masalah = awasi(page), keping = page.getByText(/Keping \d dari 5 terpasang/)
  await isiSimpanan(page, 3, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await expect(keping).toHaveCount(0)
  await dekati(page, 3)
  await lanjut(page, 3)
  await expect(keping).toHaveText('Keping 4 dari 5 terpasang')
  // Hilang sendiri tanpa perlu disentuh.
  await expect(keping).toHaveCount(0)
  await dekati(page, 4)
  await lanjut(page, 4)
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Kisah yang sudah kamu kenal' })).toBeVisible()
  for (const p of bab1.pos) await expect(dialog.getByRole('button', { name: `Dengarkan lagi: ${p.judul}` })).toBeAttached()
  await dialog.getByRole('button', { name: 'Pilih bab lain' }).click()
  await expect(page.getByRole('radio', { name: /Bab 1.*Selesai/ })).toBeChecked()
  expect(masalah).toEqual([])
})
for (const tunggang of [false, true]) test(`semua kitab bisa dicapai dari awal babaknya hanya dengan menahan panah atas, dilihat dari ${tunggang ? 'punggung unta' : 'belakang'}`, async ({ page }) => {
  test.setTimeout(90_000)
  await dorongLurus(page, 1, [0, 1, 2, 3, 4], tunggang)
})
test('kandangnya bisa dikelilingi dengan analog, dan untanya tidak menembus pagarnya', async ({ page }) => {
  test.setTimeout(45_000)
  const masalah = awasi(page)
  await isiSimpanan(page, 2, 'kecil', 1, false, { analog: true })
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await lompat(page, 2)
  const k = await kelilingi(page, { x: 8, z: 55 }, 11)
  expect(k.putar, 'satu putaran penuh').toBeGreaterThan(Math.PI * 2 - 0.1)
  expect(k.dekat).toBeGreaterThan(5.2)
  expect(masalah).toEqual([])
})
