import { expect, type Page, test } from '@playwright/test'
import { bab1 } from '../../src/data/bab1'
import { LIHAT } from '../../src/data/lihat'
import { NARASI, teksNarasi } from '../../src/data/narasi'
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
test('umur 5–7: memberi susu, mendengar kisah Tsuwaibah, lalu membantu ibu pembawa air, sampai bab tamat', async ({ page }) => {
  test.setTimeout(90_000)
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 2, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await jalan(page, j)
  await kerjakan(page, j, 'geser')
  await lanjut(page, 2)
  await jalan(page, j)
  expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan), 'langsung bacaan, tanpa permainan').toBeNull()
  await lanjut(page, 3)
  await tungguBabak(page, 4)
  await jalan(page, j)
  await kerjakan(page, j, 'geser')
  await lanjut(page, 4)
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Bab Kelahiran dan masa kecil selesai' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Buka catatan' }).click()
  for (const p of bab1.pos) await expect(dialog.getByRole('heading', { name: p.judul, exact: true })).toBeAttached()
  await expect(dialog.getByRole('heading', { name: /Berbakti kepada ibu/ }), 'pesannya juga masuk catatan').toBeAttached()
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
  test.setTimeout(90_000)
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
  await dekati(page, 3)
  await jawab(page, 3)
  await dekati(page, 4)
  await kerjakan(page, j, 'ketuk')
  await jawab(page, 4)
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
  test.setTimeout(60_000)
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
  await kerjakan(page, await jari(page, false), 'ketuk')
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
test('memberi susu: kambing melangkah ke mangkuknya, susunya berkurang, lalu bisa dielus', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 2, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await dekati(page, 2)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  const kambing = () => page.evaluate(() => {
    const d = (window as any).__dunia, k = d.kampung.kandang.kambing[1], b = d.kegiatan.barang.semua.find((x: any) => x.o.userData.untuk === 1), m = k.badan.moncong()
    return { sikap: k.badan.sikap as string, jauh: b ? Math.hypot(m.x - b.o.position.x, m.z - b.o.position.z) : 9, susu: b ? (b.o.children[1].visible ? b.o.children[1].scale.x : 0) as number : 1 }
  })
  expect((await kambing()).sikap).toBe('tunggu')
  await j.ketuk(await letakBarang(page, 'susu'))
  await expect.poll(async () => (await kambing()).sikap).toBe('makan')
  await expect.poll(async () => { const k = await kambing(); return k.jauh < 0.22 && k.susu < 0.35 }, { message: 'mulutnya di atas mangkuk, dan susunya tinggal sedikit' }).toBe(true)
  await expect.poll(async () => (await kambing()).sikap).toBe('kenyang')
  expect((await kambing()).susu).toBe(0)
  // Dua mangkuk berikutnya. Setelah semuanya kenyang, gambar tangan langsung menunjuk kambing yang bisa dielus.
  for (let i = 0; i < 2; i++) { await page.evaluate(() => (window as any).__dunia.kegiatan.langkah()); await page.waitForTimeout(500) }
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.kegiatan.segera), { timeout: 12_000 }).toBe(true)
  await j.ketuk((await page.evaluate(() => (window as any).__dunia.petunjuk())).dari)
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.kampung.kandang.kambing.some((k: any) => k.badan.sikap === 'manja')), { intervals: [50] }).toBe(true)
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 12_000 })
  // Tidak ada kambing yang tertinggal di tengah dielus selama kisahnya diceritakan.
  expect(await page.evaluate(() => (window as any).__dunia.kampung.kandang.kambing.map((k: any) => k.badan.sikap))).toEqual(['santai', 'kenyang', 'kenyang', 'kenyang', 'santai'])
  expect(masalah).toEqual([])
})
test('nampan yang namanya sedang disebut menyala, satu per satu', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 0, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await dekati(page, 0)
  await kerjakan(page, j, 'ketuk')
  const dialog = page.getByRole('dialog'), nyala = () => page.evaluate(() => (window as any).__dunia.hasil.barang.semua.map((b: any) => [+b.jenis, b.o.children[1].material.emissiveIntensity] as [number, number]).sort((a: number[], b: number[]) => a[0] - b[0]).map((x: number[]) => x[1] > 0.5))
  // Ditunggu sampai kisahnya selesai diputar, lalu tiap kalimatnya dipandang lagi satu per satu.
  await expect(dialog.getByRole('button', { name: 'Lanjutkan perjalanan' })).toBeEnabled({ timeout: 30_000 })
  for (const [ke, harap] of [[0, [true, false, false]], [1, [false, true, false]], [2, [false, false, true]]] as const) {
    await page.evaluate((ke) => (window as any).__dunia.sorot('karya', ke), ke)
    await expect.poll(nyala, { message: `kalimat ${ke + 1}` }).toEqual(harap)
  }
  await page.evaluate(() => (window as any).__dunia.sorot('kitab', 0))
  await expect.poll(nyala, { message: 'kalimat terakhir memandang kitab' }).toEqual([false, false, false])
  expect(masalah).toEqual([])
})
test('langit senja selama lentera dinyalakan, dan tidak menjadi terang ketika hari Senin ditemukan', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false), waktu = () => page.evaluate(() => (window as any).__dunia.waktu as number)
  await isiSimpanan(page, 1, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 2' }).click()
  await dekati(page, 1)
  const awal = await waktu()
  await expect.poll(waktu, { timeout: 12_000 }).toBeLessThan(0.5)
  expect(awal).toBeGreaterThan(0.5)
  await kerjakan(page, j, 'ketuk')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.waitForTimeout(1500)
  expect(await waktu(), 'selama kisahnya diceritakan langitnya tetap senja').toBeLessThan(0.5)
  await lanjut(page, 1)
  await expect.poll(waktu, { timeout: 12_000, message: 'sesudahnya langitnya kembali terang' }).toBeGreaterThan(0.6)
  expect(masalah).toEqual([])
})

/** Keadaan misi ibu pembawa air di dunia dan di layar. */
const misi = (page: Page) => page.evaluate(() => {
  const d = (window as any).__dunia, s = (window as any).__toko.getState(), k = d.kampung.singgah.kantung, ibu = d.warga.letakIbu()
  return {
    kegiatan: s.kegiatan as string | null, antar: s.antar as boolean, pesan: s.pesan as boolean, berat: d.unta.berat as number, laju: d.laju as number,
    diUnta: k.filter((o: any) => o.parent === d.unta.beban).length as number, diJalan: k.filter((o: any) => o.position.distanceTo(o.userData.jalan) < 0.01).length as number, diTikar: k.filter((o: any) => o.position.distanceTo(o.userData.tikar) < 0.05).length as number,
    ibu: ibu ? Math.hypot(ibu.x - d.pos.x, ibu.z - d.pos.z) : null, orang: d.warga.semua.filter((a: any) => a.o.grup.visible).length as number,
  }
})
test('membantu ibu pembawa air: sisi yang penuh ditolak, bisa ditunda, lalu airnya diantar pelan-pelan sampai rumahnya', async ({ page }) => {
  test.setTimeout(90_000)
  const masalah = awasi(page), j = await jari(page, false), judul = page.getByRole('button', { name: 'Buka peta' })
  await isiSimpanan(page, 4, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).click()
  await expect(judul).toContainText('Membantu seorang ibu')
  expect((await misi(page)).orang, 'jalannya sepi, hanya ada ibu itu').toBe(1)
  await dekati(page, 4)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  await expect(page.getByText('Ibu pembawa air')).toBeVisible()
  // Tiga kantung digeser ke sisi yang sama. Yang ketiga ditolak dengan ramah, dan kantungnya kembali ke tempatnya.
  const kiri = () => page.evaluate(() => { const d = (window as any).__dunia; return d.keLayar(d.unta.beban.localToWorld(d.pos.clone().set(0.8, 1.6, 0))) as { x: number; y: number } })
  for (let i = 1; i <= 3; i++) {
    await j.geser(await letakBarang(page, 'air', 'diam'), await kiri())
    if (i < 3) await expect.poll(async () => (await misi(page)).diUnta).toBe(i)
  }
  await expect(page.getByText(NARASI['b1-63-air-lain'])).toBeVisible()
  expect(await misi(page)).toMatchObject({ diUnta: 2, berat: 1 })
  // Ditunda: untanya kosong lagi, dan semua kantungnya kembali ke tepi jalan.
  await page.getByRole('button', { name: 'Nanti dulu' }).click()
  await expect.poll(() => misi(page)).toMatchObject({ kegiatan: null, antar: false, diUnta: 0, diJalan: 4, berat: 0 })
  await page.getByRole('button', { name: 'Bantu', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  for (let i = 1; i <= 4; i++) { await j.ketuk(await letakBarang(page, 'air', 'diam')); await expect.poll(async () => (await misi(page)).diUnta).toBe(i) }
  await expect(judul).toContainText('Mengantar ke rumahnya', { timeout: 12_000 })
  expect(await misi(page)).toMatchObject({ antar: true, berat: 0, diUnta: 4 })
  await expect(page.getByText('Ibu pembawa air'), 'ucapannya tetap bergambar orangnya').toBeVisible()
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toHaveCount(0)
  // Melihat peta di tengah jalan tidak membatalkannya.
  await judul.click()
  await page.keyboard.press('Escape')
  expect((await misi(page)).antar).toBe(true)
  // Berjalan dengan muatan: pelan, juga kalau tombol lari ditahan, dan ibunya selalu di dekat untanya.
  await page.keyboard.down('Shift')
  await page.keyboard.down('ArrowUp')
  let laju = 0, jauh = 0
  await expect.poll(async () => { const m = await misi(page); if (!m.kegiatan) laju = Math.max(laju, m.laju); jauh = Math.max(jauh, m.ibu ?? 99); return m.kegiatan }, { timeout: 25_000, intervals: [120] }).toBe('antar')
  await page.keyboard.up('ArrowUp')
  await page.keyboard.up('Shift')
  expect(laju).toBeGreaterThan(1)
  expect(laju).toBeLessThan(2.6)
  expect(jauh).toBeLessThan(9)
  await expect(page.getByText(NARASI['b1-65-air-terima-kasih'])).toBeVisible({ timeout: 20_000 })
  expect(await misi(page)).toMatchObject({ diUnta: 0, diTikar: 4 })
  // Pesannya berupa hadits, dan selama dibacakan tidak ada orang di gambar.
  const kartu = page.getByRole('dialog', { name: 'Berbakti kepada ibu' }), p = bab1.pos[4]
  await expect(kartu.getByText(teksNarasi('b1-66-air-kisah'))).toBeVisible({ timeout: 12_000 })
  await expect(kartu.getByText(p.singgah!.pesan.kutipan.rujukan.label)).toBeVisible()
  await expect.poll(async () => (await misi(page)).orang).toBe(0)
  await kartu.getByRole('button', { name: 'Jalan lagi' }).click({ timeout: 20_000 })
  // Ibunda beliau ﷺ baru disebut setelah ibu pembawa airnya tidak terlihat lagi.
  await expect(page.getByText(teksNarasi('b1-67-ziarah-ajak'))).toBeVisible()
  await expect(judul).toContainText(p.judul)
  expect((await misi(page)).orang).toBe(0)
  await jalan(page, j)
  await expect(page.getByRole('dialog').getByRole('heading', { name: p.judul, exact: true })).toBeVisible()
  expect((await misi(page)).orang).toBe(0)
  expect(masalah).toEqual([])
})
test('halaman yang dimuat ulang saat mengantar air mulai lagi dari ibu itu, tanpa kehilangan kemajuan', async ({ page }) => {
  await isiSimpanan(page, 4, 'kecil', 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).click()
  await dekati(page, 4)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  for (let i = 1; i <= 4; i++) { await page.evaluate(() => (window as any).__dunia.kegiatan.langkah()); await expect.poll(async () => (await misi(page)).diUnta).toBe(i) }
  await expect.poll(async () => (await misi(page)).antar, { timeout: 12_000 }).toBe(true)
  await page.reload()
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).click()
  await expect(page.getByRole('button', { name: 'Buka peta' })).toContainText('Membantu seorang ibu')
  expect(await misi(page)).toMatchObject({ antar: false, diUnta: 0, diJalan: 4 })
})
for (const [id, selesai, u] of [['idzkhir', 0, 0.25], ['ciptaan', 2, 0.17]] as const) test(`melihat dari dekat: ${LIHAT[id].judul}`, async ({ page }) => {
  const masalah = awasi(page), kartu = page.getByRole('dialog', { name: LIHAT[id].judul }), lihat = page.getByRole('button', { name: 'Lihat dari dekat' })
  await isiSimpanan(page, selesai, 'kecil', 1)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).click()
  await page.evaluate((u) => (window as any).__dunia.pindahKe(u), u)
  await lihat.click()
  await expect(kartu.getByText(teksNarasi(LIHAT[id].ucap))).toBeVisible()
  await expect(kartu.getByText(id === 'idzkhir' ? 'Shahih al-Bukhari 1834' : 'Surat al-Ghasyiyah 17–20')).toBeVisible()
  if (id === 'ciptaan') await expect(kartu.locator('[lang=ar]'), 'ayatnya tampil sebagai teks').toBeVisible()
  await page.waitForTimeout(1500)
  const k = (await kartu.locator('> div').boundingBox())!, l = await page.evaluate(() => { const d = (window as any).__dunia, p = d.pos; return { orang: d.warga.semua.some((a: any) => a.o.grup.visible), unta: d.unta.grup.visible as boolean, titik: [0.3, 1.2, 2.2].map((y) => d.keLayar(p.clone().setY(p.y + y)) as { x: number; y: number; tampak: boolean }) } })
  expect(l.orang).toBe(false)
  if (id === 'ciptaan') {
    // Ayatnya mengajak memperhatikan unta, jadi untanya harus terlihat utuh di samping kartunya.
    expect(l.unta).toBe(true)
    for (const t of l.titik) expect(t.tampak && !(t.x > k.x && t.x < k.x + k.width && t.y > k.y && t.y < k.y + k.height), JSON.stringify({ t, k })).toBe(true)
  }
  await kartu.getByRole('button', { name: 'Jalan lagi' }).click()
  await expect(kartu).toHaveCount(0)
  await expect(lihat, 'yang baru dilihat tidak ditawarkan lagi').toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__toko.getState().selesai)).toBe(selesai)
  expect(masalah).toEqual([])
})
