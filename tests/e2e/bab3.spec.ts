import { expect, test } from '@playwright/test'
import { bab3 } from '../../src/data/bab3'
import { LIHAT } from '../../src/data/lihat'
import { NARASI, teksNarasi } from '../../src/data/narasi'
import { awasi, dekati, dorongLurus, isiSimpanan, jari, jedaGambar, lompat, tungguBabak } from './bantu'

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
for (const { nama, selesai, dari, ajak, zikir, arab } of [
  { nama: 'jalannya menanjak, pemain diajak bertakbir', selesai: 2, dari: 0.44, ajak: '42-naik-ajak', zikir: '43-takbir', arab: 'اللهُ أَكْبَرُ' },
  { nama: 'jalannya menurun, pemain diajak bertasbih', selesai: 4, dari: 0, ajak: '46-turun-ajak', zikir: '47-tasbih', arab: 'سُبْحَانَ اللهِ' },
] as const) test(`${nama}: sekali saja, hanya selama untanya berjalan, dan tanpa tombol`, async ({ page }) => {
  const masalah = awasi(page), ada = (id: typeof ajak | typeof zikir) => page.getByText(NARASI[id]), ke = (u: number) => page.evaluate((u) => (window as any).__dunia.pindahKe(u), u)
  await isiSimpanan(page, selesai)
  await page.goto('/')
  await page.getByRole('button', { name: `Lanjutkan dari bacaan ${selesai + 1}` }).click()
  await tungguBabak(page, selesai)
  // Tanpa suara, kalimatnya biasanya dipercepat 12 kali, jadi terlalu cepat untuk terlihat di sini.
  await page.evaluate(() => { (window as any).__lajuBaca = 1.5 })
  await ke(dari)
  await page.waitForTimeout(1200)
  await expect(ada(ajak), 'belum terdengar selama untanya diam').toHaveCount(0)
  const dulu = await page.evaluate(() => { const d = (window as any).__dunia; return { x: d.pos.x, y: d.pos.y, z: d.pos.z } })
  await page.keyboard.down('ArrowUp')
  await expect(ada(ajak)).toBeVisible({ timeout: 25_000 })
  await expect(page.getByText('Shahih al-Bukhari 2993').or(page.getByText('Shahih al-Bukhari 2992'))).toBeVisible()
  await page.keyboard.up('ArrowUp')
  // Zikirnya menyusul walaupun untanya sudah berhenti.
  await expect(ada(zikir)).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(arab, { exact: true })).toBeVisible()
  const kini = await page.evaluate(() => { const d = (window as any).__dunia, s = (window as any).__toko.getState(); return { y: d.pos.y as number, maju: s.maju, kegiatan: s.kegiatan, selesai: s.selesai } })
  if (selesai === 2) expect(kini.y, 'jalannya memang menanjak').toBeGreaterThan(dulu.y + 0.1)
  else expect(kini.y, 'jalannya memang menurun').toBeLessThan(dulu.y)
  expect({ ...kini, y: 0 }).toEqual({ y: 0, maju: null, kegiatan: null, selesai })
  // Lewat sekali lagi: kalimatnya tidak diulang.
  await expect(ada(zikir)).toHaveCount(0, { timeout: 15_000 })
  await ke(dari)
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(3000)
  await page.keyboard.up('ArrowUp')
  await expect(ada(ajak)).toHaveCount(0)
  expect(masalah).toEqual([])
})
test('setelah jalannya bersih, kambingnya lewat selama pesannya dibacakan, dan kisah Waraqah baru dibuka sesudahnya', async ({ page }) => {
  const masalah = awasi(page), pesan = bab3.pos[5].pesan!, kartu = page.getByRole('dialog', { name: pesan.judul }), kambing = () => page.evaluate(() => { const n: { z: number; ada: boolean }[] = []; (window as any).__dunia.karya && (window as any).__dunia.hasil?.grup.traverse((o: any) => { if (o.name === 'kambing') n.push({ z: o.position.z, ada: o.visible }) }); return n })
  await isiSimpanan(page, 5)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 6' }).click()
  await dekati(page, 5)
  await expect.poll(() => page.evaluate(() => (window as any).__toko.getState().kegiatan)).toBe('jalan')
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(700); await page.evaluate(() => (window as any).__dunia.kegiatan?.langkah()) }
  await expect(kartu.getByText(teksNarasi(pesan.ucap))).toBeVisible({ timeout: 15_000 })
  await expect(kartu.getByText('Shahih Muslim 35')).toBeVisible()
  const terus = kartu.getByRole('button', { name: 'Lanjut', exact: true }), awal = await kambing()
  expect(awal, 'satu kawanan kecil').toHaveLength(3)
  await jedaGambar(page, 900)
  expect((await kambing()).some((k, i) => k.ada && Math.abs(k.z - awal[i].z) > 0.2), 'kawanannya berjalan').toBe(true)
  await expect(page.getByRole('heading', { name: bab3.pos[5].judul }), 'kisahnya menunggu pesannya').toHaveCount(0)
  await expect(terus).toBeEnabled({ timeout: 20_000 })
  await terus.click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: bab3.pos[5].judul })).toBeVisible()
  await page.waitForTimeout(400)
  expect((await kambing()).every((k) => !k.ada), 'selama kisahnya tidak ada kawanan').toBe(true)
  expect(masalah).toEqual([])
})
test('mencuci: digosok, dibilas di baskom, baru dijemur', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false), isi = () => page.evaluate(() => (window as any).__toko.getState().maju as { isi: number; total: number }), tunjuk = () => page.evaluate(() => (window as any).__dunia.petunjuk() as { dari: { x: number; y: number }; ke?: { x: number; y: number } } | null)
  await isiSimpanan(page, 6)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 7' }).click()
  await dekati(page, 6)
  await expect.poll(isi).toMatchObject({ isi: 0, total: 5 })
  await page.evaluate(() => { for (let i = 0; i < 6; i++) (window as any).__dunia.kegiatan.langkah() })
  await expect.poll(isi).toMatchObject({ isi: 3 })
  await jedaGambar(page, 1800)
  const bilas = (await tunjuk())!
  await j.geser(bilas.dari, bilas.ke!)
  await expect.poll(isi, { message: 'bilasannya terhitung setelah bajunya selesai dicelup', timeout: 12_000 }).toMatchObject({ isi: 4 })
  await expect(page.getByText(NARASI['73-cuci-jemur'], { exact: true })).toBeVisible()
  await expect.poll(async () => !!(await tunjuk()), { timeout: 12_000 }).toBe(true)
  await jedaGambar(page, 1800)
  const jemur = (await tunjuk())!
  expect(jemur.ke!.y, 'talinya di atas bajunya').toBeLessThan(jemur.dari.y)
  await j.geser(jemur.dari, jemur.ke!)
  await expect.poll(() => page.evaluate(() => (window as any).__toko.getState().panel), { timeout: 20_000 }).toBe('baca')
  expect(masalah).toEqual([])
})
for (const [id, selesai, u] of [['batu', 1, 0.385], ['hira', 4, 0.2]] as const) test(`melihat dari dekat: ${LIHAT[id].judul}`, async ({ page }) => {
  const masalah = awasi(page), kartu = page.getByRole('dialog', { name: LIHAT[id].judul }), lihat = page.getByRole('button', { name: 'Lihat dari dekat' }), ke = (u: number) => page.evaluate((u) => (window as any).__dunia.pindahKe(u), u)
  await isiSimpanan(page, id === 'batu' ? 0 : 4)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).click()
  await tungguBabak(page, id === 'batu' ? 0 : 4)
  await ke(u)
  if (id === 'batu') {
    await page.waitForTimeout(600)
    await expect(lihat, 'baru ditawarkan setelah kisah mimpi yang benar').toHaveCount(0)
    await lompat(page, 1)
    await ke(u)
  }
  await lihat.click()
  await expect(kartu.getByText(teksNarasi(LIHAT[id].ucap))).toBeVisible()
  await expect(kartu.getByText(LIHAT[id].kutipan!.rujukan.label)).toBeVisible()
  await page.waitForTimeout(1500)
  if (id === 'hira') {
    // Puncaknya terlihat utuh, dan tidak ada orang di gunung atau di dekatnya.
    const puncak = await page.evaluate(() => {
      const d = (window as any).__dunia, V = d.pos.constructor
      let g: any = null, atas = new V(0, -1e9, 0)
      d.hira.grup.traverse((o: any) => { if (o.name === 'hira') g = o })
      const p = g.geometry.attributes.position
      for (let i = 0; i < p.count; i++) { const v = g.localToWorld(new V().fromBufferAttribute(p, i)); if (v.y > atas.y) atas = v }
      const v = atas.project(d.kamera)
      return { x: v.x, y: v.y, orang: d.warga.semua.some((a: any) => a.o.grup.visible) as boolean }
    })
    expect(Math.abs(puncak.x), JSON.stringify(puncak)).toBeLessThan(0.9)
    expect(puncak.y).toBeLessThan(1)
    expect(puncak.orang).toBe(false)
  }
  await kartu.getByRole('button', { name: 'Jalan lagi' }).click()
  await expect(kartu).toHaveCount(0)
  await expect(lihat, 'yang baru dilihat tidak ditawarkan lagi').toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__toko.getState().selesai)).toBe(selesai)
  expect(masalah).toEqual([])
})
