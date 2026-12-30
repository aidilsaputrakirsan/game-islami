import { expect, type Page, test } from '@playwright/test'
import { awalBabak, babakKe } from '../../src/data/bab'
import { bab4 } from '../../src/data/bab4'
import { letakRumah, pakaiMedan, tinggi } from '../../src/dunia/medan'
import { PELAMPUNG, terhalang } from '../../src/dunia/pelayaran'
import { awasi, dekati, dorongLurus, isiSimpanan, jalan, jari, jawab, jedaGambar, kelilingi, kerjakan, lanjut, letakBarang, lompat, tungguBabak } from './bantu'

const maju = (page: Page) => page.evaluate(() => (window as any).__toko.getState().maju?.isi as number)
/** Membuka game tepat sebelum pos ke-`no`. */
async function mulai(page: Page, no: number, tingkat: string) {
  await isiSimpanan(page, no, tingkat, 4)
  await page.goto('/')
  await page.getByRole('button', { name: no ? `Lanjutkan dari bacaan ${no + 1}` : 'Mulai perjalanan' }).click()
}
/** Menunggu kameranya berhenti, supaya letak di layar sudah berarti. */
async function kameraDiam(page: Page) {
  const kamera = () => page.evaluate(() => (window as any).__dunia.kamera.position.toArray() as number[])
  let lama = await kamera()
  for (let i = 0; i < 40; i++) { await jedaGambar(page, 150); const kini = await kamera(), gerak = Math.hypot(...kini.map((x, j) => x - lama[j])); lama = kini; if (gerak < 0.02) return }
}
const letakPelampung = (page: Page, n: number) => page.evaluate((p) => { const d = (window as any).__dunia; return d.keLayar(d.makkah.kolam.diAir(p)) as { x: number; y: number } }, PELAMPUNG[n])
const letakMangkuk = (page: Page, n: number) => page.evaluate((n) => { const d = (window as any).__dunia, p = d.makkah.halaman.mangkuk[n].grup.position.clone(); p.y += 0.25; return d.keLayar(p) as { x: number; y: number } }, n)

// Dibagi per babak, supaya bisa berjalan bersamaan. Yang pertama sekalian melewati layar pergantian babak.
for (const [nama, daftar] of [['mendaki bukit, lalu mendengarkan kisah yang hanya dibacakan', [0, 1, 2]], ['berlayar dan membagi air', [2, 3]]] as const) test(`umur 5–7: ${nama}, cukup dengan jari`, async ({ page }) => {
  test.setTimeout(100_000)
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, daftar[0], 'kecil')
  for (const no of daftar) {
    await tungguBabak(page, no)
    if (no === 2 && daftar[0] === 0) break
    await jalan(page, j)
    if (bab4.pos[no].kegiatan) await kerjakan(page, j, 'geser')
    else expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan), 'langsung bacaan, tanpa permainan').toBeNull()
    await lanjut(page, no)
  }
  expect(masalah).toEqual([])
})
test('umur 5–7: menanam kurma, lalu dua kisah malam, sampai bab tamat saat fajar', async ({ page }) => {
  test.setTimeout(100_000)
  const masalah = awasi(page), j = await jari(page, false), langit = () => page.evaluate(() => (window as any).__dunia.target as number)
  await mulai(page, 4, 'kecil')
  await jalan(page, j)
  await lanjut(page, 4)
  await jalan(page, j)
  await kerjakan(page, j, 'geser')
  // Kisah Thaif tidak terjadi di malam hari, jadi malamnya baru turun setelah kisah itu selesai.
  expect(await langit()).toBeGreaterThan(0.8)
  await lanjut(page, 5)
  for (const no of [6, 7]) {
    // Malamnya ada di babak sendiri, jadi layarnya berganti dulu.
    await tungguBabak(page, no)
    expect(await langit()).toBeLessThan(0.3)
    await expect(page.locator('html')).toHaveAttribute('data-fase', 'malam')
    await jalan(page, j)
    await lanjut(page, no)
  }
  const tamat = page.getByRole('dialog')
  await expect(tamat.getByRole('heading', { name: 'Bab Dakwah di Makkah selesai' })).toBeVisible()
  await expect(tamat.getByRole('link', { name: "Ma Sya'a wa Lam Yatsbut, hlm. 30" })).toBeAttached()
  expect(await langit()).toBeGreaterThan(0.5)
  expect(masalah).toEqual([])
})
test('remaja: dari kaki bukit belum ada yang bisa ditemukan, dan di atas kelimanya harus dicari sendiri', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, 0, 'besar')
  await dekati(page, 0)
  await expect(page.getByText('cari lima hal di balik bukit')).toBeVisible()
  await kameraDiam(page)
  expect(await maju(page)).toBe(0)
  const v = page.viewportSize()!
  for (let i = 0; i < 4; i++) await j.geser({ x: v.width / 2, y: v.height * 0.75 }, { x: v.width / 2, y: v.height * 0.3 })
  await expect(page.getByText('Sekarang lembahnya terlihat')).toBeVisible()
  await kameraDiam(page)
  // Tanah kosong di tengah lembah tidak dihitung.
  await j.ketuk(await page.evaluate(() => { const d = (window as any).__dunia; return d.keLayar(d.makkah.lembah.tempat.titik(0, -0.6)) }))
  expect(await maju(page)).toBe(0)
  await kerjakan(page, j, 'ketuk')
  await jawab(page, 0)
  await dekati(page, 1)
  await jawab(page, 1)
  expect(masalah).toEqual([])
})
test('remaja: perahu tidak bisa menembus batu, lalu sampai lewat pelampung yang benar', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false), akhir = PELAMPUNG.length - 1
  await mulai(page, 2, 'besar')
  await dekati(page, 2)
  await expect(page.getByText('Pilih jalan yang tidak terhalang batu')).toBeVisible()
  await kameraDiam(page)
  expect(terhalang(PELAMPUNG[0], PELAMPUNG[4])).toBe(true)
  const awal = await page.evaluate(() => (window as any).__dunia.makkah.kolam.perahu.position.toArray() as number[])
  await j.ketuk(await letakPelampung(page, 4))
  await expect(page.getByText('Ada batu di jalan itu')).toBeVisible()
  await page.waitForTimeout(1000)
  const kini = await page.evaluate(() => (window as any).__dunia.makkah.kolam.perahu.position.toArray() as number[])
  expect(Math.hypot(kini[0] - awal[0], kini[2] - awal[2])).toBeLessThan(0.05)
  // Memutar lewat pelampung lain juga boleh, tidak harus jalan yang terpendek.
  await j.ketuk(await letakPelampung(page, 1))
  await page.waitForTimeout(2600)
  await kerjakan(page, j, 'ketuk')
  const jarak = await page.evaluate((p) => { const d = (window as any).__dunia; return d.makkah.kolam.perahu.position.distanceTo(d.makkah.kolam.diAir(p)) as number }, PELAMPUNG[akhir])
  expect(jarak, 'perahunya tetap di dermaga di belakang panel').toBeLessThan(0.1)
  await jawab(page, 2)
  expect(masalah).toEqual([])
})
test('remaja: mangkuk yang sudah cukup tidak ditambah lagi, dan pembagiannya sesuai papan angka', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, 3, 'besar')
  await dekati(page, 3)
  await expect(page.getByText('sesuai angka di papannya')).toBeVisible()
  await kameraDiam(page)
  const tinggi = () => page.evaluate(() => (window as any).__dunia.makkah.halaman.mangkuk.map((m: any) => (m.grup.children[1].visible ? m.grup.children[1].position.y : 0)) as number[])
  // Mangkuk kedua hanya untuk satu orang.
  await j.ketuk(await letakMangkuk(page, 1))
  await expect.poll(() => maju(page)).toBe(1)
  const sesudah = (await tinggi())[1]
  await j.ketuk(await letakMangkuk(page, 1))
  await expect(page.getByText('Yang ini sudah cukup')).toBeVisible()
  await page.waitForTimeout(1200)
  expect((await tinggi())[1]).toBeCloseTo(sesudah, 3)
  await kerjakan(page, j, 'ketuk')
  const [a, b, c, d] = await tinggi()
  expect(a, 'jatah yang sama isinya sama').toBeCloseTo(d, 3)
  expect(b < a && a < c, `satu < dua < tiga takar: ${[a, b, c, d]}`).toBe(true)
  await jawab(page, 3)
  expect(masalah).toEqual([])
})
test('remaja: air tidak bisa dituang sebelum bijinya ditanam, dan pohonnya tumbuh perlahan', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, 5, 'besar')
  await dekati(page, 5)
  await expect(page.getByText('Satu per satu, dengan sabar')).toBeVisible()
  await j.ketuk(await letakBarang(page, 'air'))
  await expect(page.getByText('Belum waktunya')).toBeVisible()
  expect(await maju(page)).toBe(0)
  const selesai = kerjakan(page, j, 'geser')
  await expect(page.getByText('Pohon tidak langsung tinggi')).toBeVisible({ timeout: 30_000 })
  const besar = () => page.evaluate(() => (window as any).__dunia.makkah.kebun.tanaman[0].kini as number)
  expect(await besar()).toBeLessThan(0.6)
  await selesai
  expect(await besar()).toBe(1)
  await jawab(page, 5)
  for (const no of [6, 7]) { await dekati(page, no); await jawab(page, no) }
  await expect(page.getByRole('heading', { name: 'Bab Dakwah di Makkah selesai' })).toBeVisible()
  expect(masalah).toEqual([])
})
test('dunia Bab 4 mengikuti kemajuan di tiap babak, dan kegiatan yang dibatalkan kembali seperti semula', async ({ page }) => {
  await mulai(page, 1, 'kecil')
  const isi = () => page.evaluate(() => {
    const { lembah, halaman, kebun } = (window as any).__dunia.makkah
    return { bendera: lembah?.temuan.filter((t: any) => t.bendera.visible).length, mangkuk: halaman?.mangkuk.filter((x: any) => x.grup.children[1].visible).length, pohon: kebun?.tanaman.filter((o: any) => o.grup.visible).length }
  })
  const perahu = (n: number) => page.evaluate((p) => { const { kolam } = (window as any).__dunia.makkah; return kolam.perahu.position.distanceTo(kolam.diAir(p)) < 0.1 }, PELAMPUNG[n])
  await expect.poll(isi).toEqual({ bendera: 5 })
  await lompat(page, 4)
  expect(await isi()).toEqual({ mangkuk: 4 })
  expect(await perahu(PELAMPUNG.length - 1)).toBe(true)
  await lompat(page, 5)
  expect(await isi(), 'pohonnya belum ditanam').toEqual({ pohon: 0 })
  await lompat(page, 2, { kegiatan: 'perahu' })
  await page.evaluate(() => { const d = (window as any).__dunia; d.mulaiKegiatan('perahu', 'kecil'); d.kegiatan.langkah() })
  await expect.poll(() => maju(page), { timeout: 8_000 }).toBe(1)
  expect(await perahu(0)).toBe(false)
  await page.getByRole('button', { name: 'Nanti dulu' }).click()
  expect(await perahu(0)).toBe(true)
  expect(await isi()).toEqual({ mangkuk: 0 })
})
test('kamera melewati punggung bukit dari atas, tidak menempel di batunya', async ({ page }) => {
  await mulai(page, 0, 'kecil')
  const jejak = await page.evaluate(async () => {
    const d = (window as any).__dunia, o: number[][] = []
    d.mulaiKegiatan('bukit', 'kecil')
    for (let i = 0; i < 400 && d.kegiatan.bantu !== 'b4-13-bukit-cari'; i++) { if (i > 60 && i % 25 === 0) d.kegiatan.langkah(); await new Promise((r) => requestAnimationFrame(r)); if (i > 60) o.push(d.kamera.position.toArray()) }
    return { o, sampai: d.kegiatan.bantu === 'b4-13-bukit-cari' }
  })
  pakaiMedan(4, 0)
  expect(jejak.sampai).toBe(true)
  expect(Math.min(...jejak.o.map(([x, y, z]) => y - tinggi(x, z))), 'jarak terdekat kamera ke tanah').toBeGreaterThan(2.5)
})
test('selama kisah, tidak ada rumah persis di belakang kitab dan nama beliau ﷺ', async ({ page }) => {
  await mulai(page, 0, 'kecil')
  for (let no = 0; no < bab4.pos.length; no++) {
    const b = babakKe(4, no)
    if (no) await lompat(page, no)
    const { dari, kitab } = await page.evaluate((n) => { const d = (window as any).__dunia; d.sorot('kitab'); const p = d.penanda[n].grup.position, q = d.pandang.dari; d.sorot(null); return { dari: { x: q.x, z: q.z }, kitab: { x: p.x, z: p.z } } }, no - awalBabak(4, b))
    pakaiMedan(4, b)
    const kx = kitab.x - dari.x, kz = kitab.z - dari.z, jauh = Math.hypot(kx, kz)
    for (const l of letakRumah()) {
      const x = l.x - dari.x, z = l.z - dari.z, d = Math.hypot(x, z)
      if (d > 60) continue
      // Tengah rumahnya setidaknya sejauh separuh lebar rumah dan separuh lebar namanya.
      expect(Math.abs(Math.atan2(x * kz - z * kx, x * kx + z * kz)), `kitab ${no + 1}, rumah sejauh ${Math.round(d)} m`).toBeGreaterThan(Math.atan(3.4 / d) + Math.atan(1 / jauh))
    }
  }
})
for (const [jenis, selesai] of [['tanam', 5], ['air', 3]] as const) test(`airnya jatuh ke tempat yang benar, bukan ke arah orangnya: ${jenis}`, async ({ page }) => {
  await isiSimpanan(page, selesai, 'kecil', 4)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Lanjutkan dari/ }).click()
  await dekati(page, selesai)
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.kegiatan?.grup.getObjectByName('pancuran') !== undefined)).toBe(true)
  const hasil = await page.evaluate(async (jenis) => {
    const d = (window as any).__dunia, m = d.makkah, tujuan = (jenis === 'tanam' ? m.kebun.lubang : m.halaman.mangkuk.map((x: any) => x.grup.position)) as { x: number; z: number }[]
    const pancur = d.kegiatan.grup.getObjectByName('pancuran'), orang = d.warga.grup.children.at(-1).position, jauh = (a: any, b: any) => Math.hypot(a.x - b.x, a.z - b.z)
    const kena = new Set<number>(), h = { meleset: 0, keOrang: Infinity }, mulai = performance.now()
    while (performance.now() - mulai < 14_000 && kena.size < tujuan.length) {
      d.kegiatan?.langkah()
      await new Promise((r) => requestAnimationFrame(r))
      if (!pancur.visible) continue
      const n = tujuan.findIndex((t) => jauh(t, pancur.position) < 0.35)
      if (n < 0) h.meleset++
      else kena.add(n)
      h.keOrang = Math.min(h.keOrang, jauh(orang, pancur.position))
    }
    return { ...h, kena: kena.size, semua: tujuan.length }
  }, jenis)
  expect(hasil.kena, 'semua tempat kebagian air').toBe(hasil.semua)
  expect(hasil.meleset, 'air di luar tempatnya').toBe(0)
  expect(hasil.keOrang, 'jarak air dari orangnya').toBeGreaterThan(1.2)
})
for (const tunggang of [false, true]) for (const daftar of [[0, 1, 2, 3], [4, 5, 6, 7]]) test(`mendorong lurus ke depan cukup untuk sampai ke kitab ${daftar[0] + 1} sampai ${daftar[3] + 1}, ${tunggang ? 'dari punggung unta' : 'dari belakang unta'}`, async ({ page }) => {
  test.setTimeout(80_000)
  await dorongLurus(page, 4, daftar, tunggang)
})
for (const { nama, no, pusat, sisi, dekat, lihat } of [
  { nama: "Ka'bah", no: 1, pusat: { x: -28, z: 12 }, sisi: 14, dekat: 6.5, lihat: ['hajar', 'hijr', 'pintu', 'zamzam'] },
  { nama: 'kolam', no: 3, pusat: { x: 6, z: 56 }, sisi: 11, dekat: 5.2, lihat: [] },
  { nama: 'kebun', no: 5, pusat: { x: -4, z: 30 }, sisi: 11, dekat: 5.6, lihat: [] },
]) test(`${nama} di Bab 4 bisa dikelilingi dengan analog`, async ({ page }) => {
  await isiSimpanan(page, no, 'kecil', 4, false, { analog: true })
  await page.goto('/')
  await page.getByRole('button', { name: /Lanjutkan dari/ }).click()
  const hasil = await kelilingi(page, pusat, sisi)
  expect(hasil.putar).toBeGreaterThanOrEqual(Math.PI * 2)
  expect(hasil.dekat).toBeGreaterThan(dekat)
  expect(hasil.ada).toEqual(lihat)
  expect(hasil.kameraMasuk).toBe(0)
})
