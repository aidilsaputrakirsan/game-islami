import { expect, type Page, test } from '@playwright/test'
import { bab5 } from '../../src/data/bab5'
import { NARASI } from '../../src/data/narasi'
import { awasi, dekati, isiSimpanan, jalan, jari, jedaGambar, kerjakan, lanjut, letakBarang, lompat, tungguBabak } from './bantu'

const maju = (page: Page) => page.evaluate(() => (window as any).__toko.getState().maju?.isi as number)
const langit = (page: Page) => page.evaluate(() => (window as any).__dunia.target as number)
const fase = (page: Page) => page.locator('html')
/** Membuka game tepat sebelum pos ke-`no`. */
async function mulai(page: Page, no: number, tingkat = 'kecil') {
  await isiSimpanan(page, no, tingkat, 5)
  await page.goto('/')
  await page.getByRole('button', { name: no ? `Lanjutkan dari bacaan ${no + 1}` : 'Mulai perjalanan' }).click()
}
/** Letak di layar sebuah titik setempat di tempat kegiatan, setelah kameranya diam. */
async function letak(page: Page, tempat: 'bagi' | 'bata', x: number, z: number) {
  const di = () => page.evaluate(([t, x, z]) => { const d = (window as any).__dunia; return d.keLayar(d.hijrah[t].tempat.titik(x, z, 0.3)) as { x: number; y: number } }, [tempat, x, z] as const)
  let lama = await di()
  for (let i = 0; i < 40; i++) { await jedaGambar(page, 150); const kini = await di(), diam = Math.hypot(kini.x - lama.x, kini.y - lama.y) < 1; lama = kini; if (diam) break }
  return lama
}

test('membungkus bekal, tiga malam di gua, lalu menyusun penanda waktu subuh: cukup dengan menggeser', async ({ page }) => {
  test.setTimeout(100_000)
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, 0)
  await jalan(page, j)
  await kerjakan(page, j, 'geser')
  // Malam baru turun setelah kisah bekalnya selesai.
  expect(await langit(page)).toBeGreaterThan(0.8)
  await lanjut(page, 0)
  await tungguBabak(page, 1)
  expect(await langit(page)).toBeLessThan(0.3)
  await expect(fase(page)).toHaveAttribute('data-fase', 'malam')
  await jalan(page, j)
  expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan), 'kisah gua langsung dibacakan, tanpa permainan').toBeNull()
  await lanjut(page, 1)
  await tungguBabak(page, 2)
  // Mereka berangkat lagi dari gua pada waktu subuh.
  await expect(fase(page)).not.toHaveAttribute('data-fase', 'malam')
  expect(await langit(page)).toBeLessThan(0.75)
  await jalan(page, j)
  await kerjakan(page, j, 'geser')
  await lanjut(page, 2)
  await jalan(page, j)
  expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan), 'pengejaran Suraqah tidak dimainkan').toBeNull()
  await lanjut(page, 3)
  expect(masalah).toEqual([])
})
test('membentangkan peneduh, mencetak bata, dan membagi makanan: cukup dengan mengetuk, sampai bab tamat', async ({ page }) => {
  test.setTimeout(100_000)
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, 4)
  for (const no of [4, 5, 6]) {
    await jalan(page, j)
    await kerjakan(page, j, 'ketuk')
    await lanjut(page, no)
  }
  const tamat = page.getByRole('dialog')
  await expect(tamat.getByRole('heading', { name: 'Bab Hijrah selesai' })).toBeVisible()
  await expect(tamat.getByRole('link', { name: "Ma Sya'a wa Lam Yatsbut, hlm. 87" })).toBeAttached()
  expect(masalah).toEqual([])
})
test('batu yang belum waktunya kembali ke tempatnya', async ({ page }) => {
  const j = await jari(page, false)
  await mulai(page, 2)
  await dekati(page, 2)
  await expect(page.getByText('Batu penanda jalan ini roboh')).toBeVisible()
  await expect(page.getByText('Pengembara', { exact: true }), 'suaranya sendiri yang terdengar, jadi gambarnya tampil').toBeVisible()
  // Yang paling kecil tidak bisa menjadi alasnya.
  await j.ketuk(await letakBarang(page, '3'))
  await expect(page.getByText('Batu itu masih terlalu kecil')).toBeVisible()
  expect(await maju(page)).toBe(0)
  await j.ketuk(await letakBarang(page, '0'))
  await expect.poll(() => maju(page)).toBe(1)
})
test('cetakan yang masih penuh harus diangkat dulu', async ({ page }) => {
  const j = await jari(page, false)
  await mulai(page, 5)
  await dekati(page, 5)
  await expect(page.getByText('Aku sedang membuat bata')).toBeVisible()
  await expect(page.getByText('Pembuat bata', { exact: true })).toBeVisible()
  // Cetakan yang masih kosong belum bisa diangkat.
  await j.ketuk(await letak(page, 'bata', -1.25, -0.2))
  await expect(page.getByText('Ketuk tanah liatnya, lalu ketuk cetakannya')).toBeVisible()
  await expect(page.getByText('Pembuat bata', { exact: true }), 'petunjuk layar dibacakan narator').toHaveCount(0)
  expect(await maju(page)).toBe(0)
  await j.ketuk(await letak(page, 'bata', -1.25, 1.5))
  await page.waitForTimeout(1200)
  await j.ketuk(await letak(page, 'bata', 0, 1.5))
  await expect(page.getByText('Cetakannya masih penuh')).toBeVisible()
  expect(await maju(page)).toBe(0)
  await j.ketuk(await letak(page, 'bata', -1.25, -0.2))
  await expect.poll(() => maju(page)).toBe(1)
})
test('makanan yang sama tidak menumpuk di satu nampan, dan hasilnya sama rata', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await mulai(page, 6)
  await dekati(page, 6)
  await expect(page.getByText('Tolong bagi makanan ini sama rata')).toBeVisible()
  await expect(page.getByText('Tetangga', { exact: true })).toBeVisible()
  const nampan = [await letak(page, 'bagi', -1.22, -0.2), await letak(page, 'bagi', 1.22, -0.2)]
  // Pemain bebas memilih nampannya lebih dulu.
  await j.geser(await letakBarang(page, '0', 'diam'), nampan[1])
  await expect.poll(() => maju(page)).toBe(1)
  await j.geser(await letakBarang(page, '0', 'diam'), nampan[1])
  await expect(page.getByText('Nampan ini sudah dapat')).toBeVisible()
  expect(await maju(page)).toBe(1)
  await kerjakan(page, j, 'ketuk')
  // Setelah selesai, tiap nampan berisi satu roti, satu kurma, dan satu keju.
  await lanjut(page, 6)
  expect(masalah).toEqual([])
})
test('tidak ada kuis di bab ini, juga kalau tingkat lain dibuka lagi', async ({ page }) => {
  expect(bab5.pos.filter((p) => p.tantangan)).toEqual([])
  await mulai(page, 3, 'besar')
  await dekati(page, 3)
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: bab5.pos[3].judul, exact: true })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Jawab tantangan' })).toHaveCount(0)
  await lanjut(page, 3)
  await expect(dialog).toHaveCount(0)
})
test('tiap babak dunianya mengikuti kemajuan, dan kegiatan yang dibatalkan kembali seperti semula', async ({ page }) => {
  await mulai(page, 0)
  const isi = () => page.evaluate(() => {
    const h = (window as any).__dunia.hijrah, alas = h.penanda?.batu.map((o: any) => o.position.y)
    return {
      ...(h.ikat && { terikat: h.ikat.bekal.gulung.visible === false }),
      ...(h.penanda && { tersusun: alas.every((y: number, i: number) => !i || y > alas[i - 1] + 0.2), bendera: h.penanda.bendera.visible }),
      ...(h.teduh && { teduh: h.teduh.peneduh.lembar.filter((l: any) => l.o.visible).length, bata: h.bata.bata.filter((o: any) => o.visible).length, makanan: h.bagi.siapSaji.visible }),
    }
  })
  expect(await isi()).toEqual({ terikat: false })
  await lompat(page, 1)
  expect(await isi(), 'di bukit pada malam hari tidak ada kegiatan').toEqual({})
  await lompat(page, 2)
  expect(await isi()).toEqual({ tersusun: false, bendera: false })
  await lompat(page, 3)
  expect(await isi()).toEqual({ tersusun: true, bendera: true })
  await lompat(page, 6)
  expect(await isi()).toEqual({ teduh: 3, bata: 3, makanan: false })
  await page.evaluate(() => { const t = (window as any).__toko, d = (window as any).__dunia; t.setState({ selesai: 4, kegiatan: 'teduh' }); d.atur(4, true); d.mulaiKegiatan('teduh', 'kecil'); d.kegiatan.langkah() })
  await expect.poll(() => maju(page), { timeout: 8_000 }).toBe(1)
  expect((await isi()).teduh).toBe(1)
  await page.getByRole('button', { name: 'Nanti dulu' }).click()
  expect(await isi()).toEqual({ teduh: 0, bata: 0, makanan: false })
})
test('babak berganti lewat layar berjudul: untanya berangkat, naratornya selesai dulu, lalu pemain mulai di tempat yang baru', async ({ page }) => {
  const masalah = awasi(page), tirai = page.locator('.tirai')
  await mulai(page, 1)
  await expect(tirai, 'melanjutkan permainan langsung membuka babaknya').toHaveCount(0)
  await dekati(page, 1)
  await lanjut(page, 1)
  const u0 = await page.evaluate(() => (window as any).__dunia.u as number)
  await page.evaluate(() => { (window as any).__lajuBaca = 2 })
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.u as number), { message: 'untanya berjalan sendiri' }).toBeGreaterThan(u0 + 0.02)
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveCount(0)
  await expect(tirai.getByRole('heading', { name: bab5.babak![2].judul })).toBeVisible({ timeout: 8_000 })
  await expect(tirai.getByText(NARASI[bab5.babak![2].ucap!])).toBeVisible()
  // Dunianya sudah diganti di balik layar, tetapi pemain belum bisa berjalan sebelum layarnya terbuka.
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.awal as number)).toBe(2)
  expect(await page.evaluate(() => (window as any).__dunia.main as boolean)).toBe(false)
  await tungguBabak(page, 2)
  await expect(tirai).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()
  const d = await page.evaluate(() => { const d = (window as any).__dunia; return { u: d.u as number, main: d.main as boolean, laut: !!d.hijrah.penanda } })
  expect(d).toEqual({ u: expect.closeTo(0, 1), main: true, laut: true })
  // Di dalam satu babak, layarnya tidak pernah berganti.
  await dekati(page, 2)
  await page.evaluate(() => { const d = (window as any).__dunia; d.akhiriKegiatan(true); (window as any).__toko.setState({ kegiatan: null, dikerjakan: 2, panel: 'baca' }); (window as any).__lajuBaca = 12 })
  await lanjut(page, 2)
  await page.waitForTimeout(400)
  expect(await page.evaluate(() => (window as any).__toko.getState().pindah)).toBeNull()
  expect(masalah).toEqual([])
})
test('mengulang bab dari babak terakhir kembali ke pinggir Makkah', async ({ page }) => {
  const masalah = awasi(page)
  await isiSimpanan(page, 7, 'kecil', 5)
  await page.goto('/')
  await page.getByRole('button', { name: 'Ulangi dari awal' }).click()
  await expect(page.locator('.tirai').getByRole('heading', { name: bab5.babak![0].judul })).toBeVisible()
  await tungguBabak(page, 0)
  expect(await page.evaluate(() => { const d = (window as any).__dunia; return { mulai: d.mulai as boolean, main: d.main as boolean, bekal: !!d.hijrah.ikat } })).toEqual({ mulai: true, main: true, bekal: true })
  await expect(page.getByText('Kali ini jalannya panjang'), 'pembukanya terdengar setelah layarnya terbuka').toBeVisible()
  // Kembali ke layar judul lalu melanjutkan juga tidak salah babak.
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Pilih bab' }).click()
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await tungguBabak(page, 0)
  expect(masalah).toEqual([])
})
test('masjidnya dibangun sedikit demi sedikit selama kisahnya dibacakan, dan tetap berdiri sesudahnya', async ({ page }) => {
  await mulai(page, 5)
  const bata = () => page.evaluate(() => (window as any).__dunia.hijrah.tengara.grup.children.find((o: any) => o.isInstancedMesh).count as number)
  const awal = await bata()
  await dekati(page, 5)
  await expect.poll(() => page.evaluate(() => (window as any).__toko.getState().kegiatan)).toBe('bata')
  await page.evaluate(() => { (window as any).__lajuBaca = 1.2; (window as any).__dunia.akhiriKegiatan(true); (window as any).__toko.setState({ kegiatan: null, dikerjakan: 5, panel: 'baca' }) })
  expect(await bata(), 'sebelum kisahnya dibacakan, yang ada baru bahan-bahannya').toBe(awal)
  await expect.poll(bata, { timeout: 5_000 }).toBeGreaterThan(awal)
  await expect(page.locator('button[aria-label="Kalimat 3"][aria-current=true]')).toBeVisible({ timeout: 15_000 })
  await expect.poll(bata, { timeout: 8_000 }).toBeGreaterThan(awal * 4)
  await lanjut(page, 5)
  const jadi = await bata()
  await page.reload()
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 7' }).click()
  expect(await bata(), 'setelah dibuka lagi, masjidnya tetap utuh').toBe(jadi)
})
