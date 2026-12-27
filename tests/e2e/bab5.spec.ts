import { expect, type Page, test } from '@playwright/test'
import { bab5 } from '../../src/data/bab5'
import { LIHAT } from '../../src/data/lihat'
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
test('layar babak baru membuka setelah rekaman naratornya selesai, dan tidak macet kalau rekamannya tidak terunduh', async ({ page }) => {
  test.setTimeout(90_000)
  const tirai = page.locator('.tirai'), suara = () => page.evaluate(() => ((window as any).__suara ?? []) as string[])
  const keBabak = (n: number) => page.evaluate((isi) => { const t = (window as any).__toko; (window as any).__suara = []; t.setState(isi) }, { selesai: bab5.babak![n].dari, babak: n - 1, panel: null, kegiatan: null, pindah: 'tirai' })
  await page.route('**/b5-53-babak-madinah*', () => {})
  await isiSimpanan(page, 0, 'kecil', 5, true)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await tungguBabak(page, 0)
  for (const n of [1, 2]) {
    const { ucap, dari } = bab5.babak![n]
    await keBabak(n)
    await expect.poll(suara, { timeout: 8_000 }).toContain(`mulai ${ucap}`)
    await page.waitForTimeout(2_500)
    expect(await suara(), 'rekamannya masih berbunyi').not.toContain(`selesai ${ucap}`)
    await expect(tirai).toBeVisible()
    await expect.poll(suara, { timeout: 8_000 }).toContain(`selesai ${ucap}`)
    await tungguBabak(page, dari)
    await expect(tirai).toHaveCount(0)
  }
  await keBabak(3)
  await expect(tirai.getByText(NARASI[bab5.babak![3].ucap!])).toBeVisible()
  await tungguBabak(page, bab5.babak![3].dari)
  await expect(tirai).toHaveCount(0)
  expect(await suara()).not.toContain(`mulai ${bab5.babak![3].ucap}`)
})
test('mengulang bab dari babak terakhir kembali ke Makkah', async ({ page }) => {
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

/** Kamera tidak pernah berada di dalam bangunan. Dicek terus selama unta berjalan. */
const kameraDiLuar = (page: Page) => page.evaluate(() => {
  const w = window as any, d = w.__dunia
  w.__masuk = 0
  w.__jaga = setInterval(() => { const k = d.kamera.position; if (d.dalamBangunan(k.x, k.z, k.y)) w.__masuk++ }, 50)
})
const kameraMasuk = (page: Page) => page.evaluate(() => { clearInterval((window as any).__jaga); return (window as any).__masuk as number })

for (const tunggang of [false, true]) test(`mendorong lurus ke depan cukup untuk sampai ke setiap kitab, ${tunggang ? 'dari punggung unta' : 'dari belakang unta'}`, async ({ page }) => {
  test.setTimeout(80_000)
  const masalah = awasi(page)
  await isiSimpanan(page, 0, 'kecil', 5, false, { analog: true, tunggang })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  for (const no of [0, 4, 5, 6]) {
    await lompat(page, no, { dekat: false, kegiatan: null, panel: null })
    // Mulai dari kitab sebelumnya, seperti pemain yang baru menyelesaikan kisahnya.
    await page.evaluate((no) => { const d = (window as any).__dunia; d.mulaiDari(no); d.cepat = 2 }, no)
    await kameraDiLuar(page)
    await page.keyboard.down('ArrowUp')
    await expect.poll(() => page.evaluate(() => (window as any).__dunia.dekat as boolean), { timeout: 20_000, message: `kitab ${no + 1}` }).toBe(true)
    await page.keyboard.up('ArrowUp')
    expect(await kameraMasuk(page)).toBe(0)
  }
  expect(masalah).toEqual([])
})
test("di pertigaan pemain bisa berbelok ke Ka'bah, dan panahnya tetap menunjukkan jalan ke kitab", async ({ page }) => {
  await mulai(page, 0)
  await page.evaluate(() => { const d = (window as any).__dunia; d.cepat = 2; d.pos.x = 1.5; d.pos.z = 66 })
  // Membelok sampai untanya menghadap ke cabang, seperti pemain yang melihat jalannya. Lama menekannya tidak tetap, karena bergantung pada laju gambarnya.
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => { const d = (window as any).__dunia, t = d.hijrah.tengara.lihat.pintu.tempat, beda = d.hadap - Math.atan2(t.x - d.pos.x, t.z - d.pos.z); return Math.abs(Math.atan2(Math.sin(beda), Math.cos(beda))) < 0.45 }, null, { polling: 'raf' })
  await page.keyboard.up('ArrowLeft')
  await page.keyboard.down('ArrowUp')
  // Dicek di setiap gambar, karena untanya hanya sebentar berada di depan pintunya.
  await page.waitForFunction(() => { const d = (window as any).__dunia, t = d.hijrah.tengara.lihat.pintu.tempat; return Math.hypot(d.pos.x - t.x, d.pos.z - t.z) < 9 }, null, { polling: 'raf', timeout: 12_000 })
  await page.keyboard.up('ArrowUp')
  // Dari sana pun, mengikuti ketukan yang ditunjuk gambar tangan tetap membawa unta ke kitabnya.
  await jalan(page, await jari(page, false), 30)
  expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan)).toBe('ikat')
})
for (const { nama, no, pusat, sisi, lihat } of [
  { nama: "Ka'bah", no: 0, pusat: { x: -28, z: 12 }, sisi: 14, lihat: ['hajar', 'hijr', 'pintu', 'zamzam'] },
  { nama: 'tanah masjid', no: 5, pusat: { x: -18, z: -14 }, sisi: 16.5, lihat: ['mirbad'] },
]) test(`${nama} bisa dikelilingi dengan analog, tanpa menembus dinding`, async ({ page }) => {
  await isiSimpanan(page, no, 'kecil', 5, false, { analog: true })
  await page.goto('/')
  await page.getByRole('button', { name: /Mulai perjalanan|Lanjutkan/ }).click()
  await kameraDiLuar(page)
  const hasil = await page.evaluate(async ({ pusat, sisi }) => {
    const d = (window as any).__dunia, t = (window as any).__toko, ada = new Set<string>(), letak = () => ({ a: Math.atan2(d.pos.x - pusat.x, d.pos.z - pusat.z), r: Math.hypot(d.pos.x - pusat.x, d.pos.z - pusat.z) })
    d.cepat = 2
    d.pos.x = pusat.x + sisi; d.pos.z = pusat.z
    let lama = letak().a, putar = 0, dekat = 99
    for (const t0 = performance.now(); performance.now() - t0 < 20_000 && Math.abs(putar) < Math.PI * 2; ) {
      const { a, r } = letak()
      putar += Math.atan2(Math.sin(a - lama), Math.cos(a - lama)); lama = a; dekat = Math.min(dekat, r)
      // Berjalan menyamping dari bangunannya, sedikit mendekat kalau terlalu jauh.
      const mau = a - Math.PI / 2 - Math.max(-0.5, Math.min(0.5, (r - sisi) * 0.12)), layar = d.edar.sudut + Math.PI - mau
      d.geserTuas({ x: Math.sin(layar), y: Math.cos(layar) })
      if (t.getState().dekatLihat) ada.add(t.getState().dekatLihat)
      await new Promise((r) => setTimeout(r, 40))
    }
    d.geserTuas(null)
    return { putar: Math.abs(putar), dekat, ada: [...ada].sort() }
  }, { pusat, sisi })
  expect(hasil.putar).toBeGreaterThanOrEqual(Math.PI * 2)
  expect(hasil.dekat).toBeGreaterThan(6.5)
  expect(hasil.ada).toEqual(lihat)
  expect(await kameraMasuk(page)).toBe(0)
})
test('melihat dari dekat: naratornya menjelaskan, haditsnya tampil, dan kemajuannya tidak berubah', async ({ page }) => {
  const masalah = awasi(page), kartu = page.getByRole('dialog')
  await mulai(page, 0)
  const datangi = (id: string) => page.evaluate((id) => { const d = (window as any).__dunia, l = d.hijrah.tengara.lihat[id], b = l.bingkai.dari, r = Math.min(l.jangkau * 0.8, 13); d.sasaran = null; d.pos.x = l.tempat.x + (b.x / Math.hypot(b.x, b.z)) * r; d.pos.z = l.tempat.z + (b.z / Math.hypot(b.x, b.z)) * r }, id)
  for (const id of ['zamzam', 'hijr'] as const) {
    await datangi(id)
    await page.getByRole('button', { name: 'Lihat dari dekat' }).click()
    await expect(kartu.getByRole('heading', { name: LIHAT[id].judul })).toBeVisible()
    await expect(kartu.getByText(NARASI[LIHAT[id].ucap])).toBeVisible()
    await expect(kartu.getByText(LIHAT[id].kutipan.rujukan.label)).toBeVisible()
    // Selama melihat, tidak ada orang di gambar, dan nama beliau ﷺ juga tidak ikut tampil di sana.
    await page.waitForTimeout(700)
    expect(await page.evaluate(() => { const d = (window as any).__dunia; return { orang: d.warga.semua.some((a: any) => a.o.grup.visible), nama: d.tulisan.some((m: any) => m?.visible) } })).toEqual({ orang: false, nama: false })
    if (id === 'zamzam') await kartu.getByRole('button', { name: 'Jalan lagi' }).click()
    else await page.keyboard.press('Escape')
    await expect(kartu).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Lihat dari dekat' }), 'yang baru dilihat tidak ditawarkan lagi').toHaveCount(0)
  }
  expect(await page.evaluate(() => (window as any).__toko.getState().selesai)).toBe(0)
  // Di Madinah, tanahnya masih tempat menjemur kurma sampai kisah masjidnya selesai.
  await lompat(page, 5)
  await datangi('mirbad')
  await page.getByRole('button', { name: 'Lihat dari dekat' }).click()
  await expect(kartu.getByRole('heading', { name: LIHAT.mirbad.judul })).toBeVisible()
  await kartu.getByRole('button', { name: 'Jalan lagi' }).click()
  await lompat(page, 6)
  await datangi('masjid')
  await page.getByRole('button', { name: 'Lihat dari dekat' }).click()
  await expect(kartu.getByRole('heading', { name: LIHAT.masjid.judul })).toBeVisible()
  expect(masalah).toEqual([])
})
