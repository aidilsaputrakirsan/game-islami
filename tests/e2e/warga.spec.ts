import { expect, type Page, test } from '@playwright/test'
import { awalBabak, BAB, babakKe, DAFTAR_BAB, type NomorBab } from '../../src/data/bab'
import { teksNarasi } from '../../src/data/narasi'
import { SAPAAN, SUARA_WARGA } from '../../src/data/warga'
import { pakaiMedan, PANJANG } from '../../src/dunia/medan'
import { LETAK_SAPA } from '../../src/dunia/warga'
import type { Setelan } from '../../src/toko'
import { awasi, dekati, isiSimpanan, jari, kerjakan, lompat } from './bantu'

// Orang-orang di jalan dan di dekat rumah. Diuji di laptop dan HP.
async function masuk(page: Page, bab: NomorBab, selesai: number, tingkat = 'sedang', setelan: Partial<Setelan> = { analog: false }) {
  await isiSimpanan(page, selesai, tingkat, bab, false, setelan)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).click()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()
}
const kemajuan = (page: Page) => page.evaluate(() => (window as any).__toko.getState().selesai as number)
async function datangi(page: Page, bab: NomorBab, i: number) {
  const babak = LETAK_SAPA[bab][i].babak ?? 0
  if (babakKe(bab, await kemajuan(page)) !== babak) await lompat(page, awalBabak(bab, babak))
  pakaiMedan(bab, babak)
  await page.evaluate((u) => (window as any).__dunia.pindahKe(u), LETAK_SAPA[bab][i].u - 3.5 / PANJANG)
}
const salam = (page: Page) => page.getByRole('button', { name: 'Beri salam' })
const tampak = (page: Page) => page.evaluate(() => { const w = (window as any).__dunia.warga; return { semua: w.semua.filter((a: any) => a.o.grup.visible).length as number, lewat: w.semua.filter((a: any) => a.o.grup.visible && a.rute).length as number, jalan: w.semua.filter((a: any) => a.o.grup.visible && !a.rumah).length as number } })

test('gambar tangan menunjuk jalan, bukan orang yang bisa disapa', async ({ page }) => {
  await masuk(page, 4, 3, 'kecil')
  for (const no of [3, 5]) {
    await lompat(page, no)
    const hasil = await page.evaluate(async () => {
      const d = (window as any).__dunia, gambar = () => new Promise(requestAnimationFrame), h = { dekat: 0, kena: [] as number[][] }
      const o = d.warga.semua.find((a: any) => typeof a.sapa === 'number').o.grup.position
      for (let x = o.x - 11; x < o.x + 12; x++) for (let z = o.z - 11; z < o.z + 12; z++) {
        const b = d.peta.bisa(x, z)
        if (Math.hypot(b.x - x, b.z - z) > 0.6) continue
        // Unta menghadap ke arah rutenya, dan kameranya di belakangnya.
        Object.assign(d.pos, { x, z })
        d.hadap = d.hadapRute()
        Object.assign(d.edar, { sudut: d.hadap + Math.PI, mau: null })
        d.arahKamera(1)
        await gambar()
        if (d.dekatWarga === null) continue
        h.dekat++
        const t = d.petunjuk()?.dari
        if (t?.tampak && d.warga.kena(d.bidik(t.x, t.y)) === d.dekatWarga) h.kena.push([x, z])
      }
      return h
    })
    expect(hasil.dekat, 'titik di dekat orangnya').toBeGreaterThan(40)
    expect(hasil.kena).toEqual([])
  }
})
for (const bab of DAFTAR_BAB) test(`Bab ${bab}: menyapa orang di jalan, dijawab, dan dasar haditsnya tampil`, async ({ page }) => {
  test.setTimeout(60_000)
  const masalah = awasi(page)
  await masuk(page, bab, 2)
  for (const [i, s] of SAPAAN[bab].entries()) {
    await datangi(page, bab, i)
    const sebelum = await kemajuan(page)
    await salam(page).click()
    const kartu = page.getByRole('dialog', { name: `Percakapan dengan ${s.peran.toLowerCase()}` })
    await expect(kartu).toContainText("Assalamu'alaikum")
    await expect(kartu).toContainText(teksNarasi('06-salam-jawab'), { timeout: 8_000 })
    await expect(kartu).toContainText(teksNarasi(s.ucap), { timeout: 8_000 })
    await expect(kartu.getByRole('link', { name: s.kutipan.rujukan.label })).toBeVisible()
    await kartu.getByRole('button', { name: 'Jalan lagi' }).click()
    await expect(kartu).toHaveCount(0)
    await expect(salam(page), 'orang yang baru disapa tidak langsung ditawarkan lagi').toHaveCount(0)
    expect(await kemajuan(page), 'menyapa tidak mengubah kemajuan').toBe(sebelum)
  }
  expect(masalah).toEqual([])
})
for (const [width, height] of [[320, 568], [390, 664], [734, 331], [1280, 760]]) for (const tunggang of [false, true]) test(`layar ${width}×${height}${tunggang ? ' dari punggung unta' : ''}: kartunya muat dan tidak menutupi orangnya`, async ({ page }) => {
  await page.setViewportSize({ width, height })
  await masuk(page, 1, 1, 'kecil', { analog: width < 1000, tunggang })
  await datangi(page, 1, 0)
  await salam(page).click()
  const kartu = page.getByRole('dialog', { name: /Percakapan dengan/ }).locator('> div')
  await expect(kartu).toContainText(teksNarasi(SAPAAN[1][0].ucap), { timeout: 12_000 })
  await page.waitForTimeout(1200)
  const k = (await kartu.boundingBox())!, o = await page.evaluate(() => { const d = (window as any).__dunia; return d.keLayar(d.warga.letak(0)) as { x: number; y: number; tampak: boolean } })
  expect(k.x >= 0 && k.y >= 0 && k.x + k.width <= width && k.y + k.height <= height, `kartu di dalam layar: ${JSON.stringify(k)}`).toBe(true)
  expect(o.tampak && o.x > 0 && o.x < width && o.y > 0 && o.y < height, `orangnya di dalam layar: ${JSON.stringify(o)}`).toBe(true)
  expect(o.x > k.x && o.x < k.x + k.width && o.y > k.y, `kepalanya tertutup kartu: ${JSON.stringify({ o, k })}`).toBe(false)
  await page.keyboard.press('Escape')
  await expect(kartu).toHaveCount(0)
})
test('laki-laki dan perempuan menjawab salam dengan rekaman suaranya sendiri', async ({ page }) => {
  const masalah = awasi(page)
  await isiSimpanan(page, 2, 'kecil', 1, true, { analog: false })
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Lanjutkan dari/ }).click()
  for (const [i, jawab] of (['06-salam-jawab', '09-salam-jawab-ibu'] as const).entries()) {
    const s = SAPAAN[1][i], kartu = page.getByRole('dialog', { name: `Percakapan dengan ${s.peran.toLowerCase()}` })
    await page.evaluate(() => { (window as any).__suara = [] })
    await datangi(page, 1, i)
    await salam(page).click()
    await expect.poll(() => page.evaluate(() => ((window as any).__suara as string[]).filter((x) => x.startsWith('selesai '))), { timeout: 15_000 }).toEqual(expect.arrayContaining([`selesai ${jawab}`, `selesai ${s.ucap}`]))
    // Anak kecil yang sudah selesai mendengarkan tidak perlu menutup kartunya sendiri.
    await expect(kartu).toHaveCount(0, { timeout: 8_000 })
  }
  expect(masalah).toEqual([])
})
test('orang-orang menghilang selama kisah, dan hanya yang diam di rumah yang tampak di kalimat tentang orang Quraisy', async ({ page }) => {
  await masuk(page, 4, 3, 'kecil')
  await expect.poll(async () => (await tampak(page)).semua).toBeGreaterThan(5)
  // Kecepatan baca yang sebenarnya, supaya kalimat pertamanya tidak lewat sebelum orangnya sempat muncul.
  await page.evaluate(() => { (window as any).__lajuBaca = 1; (window as any).__toko.setState((s: any) => ({ dikerjakan: s.selesai, panel: 'baca' })) })
  // Hanya kalimat pertama yang memperlihatkan orang Quraisy. Kalimat kedua memperlihatkan perkampungannya saja, dan yang ketiga kembali ke kitabnya.
  await expect.poll(() => tampak(page), { timeout: 6_000 }).toMatchObject({ lewat: 0, jalan: 0 })
  await expect.poll(async () => (await tampak(page)).semua).toBeGreaterThan(0)
  // Kalimat yang belum didengar belum bisa diketuk, jadi sisanya dibacakan cepat dulu.
  await page.evaluate(() => { (window as any).__lajuBaca = 12 })
  await expect(page.getByRole('button', { name: 'Kalimat 3' })).toBeEnabled({ timeout: 12_000 })
  await page.evaluate(() => { (window as any).__lajuBaca = 1 })
  for (const [n, gambar] of [[2, 'kampung'], [3, 'kitab']] as const) {
    await page.getByRole('button', { name: `Kalimat ${n}` }).click()
    await expect.poll(async () => ({ gambar: await page.evaluate(() => (window as any).__dunia.pandang?.jenis), semua: (await tampak(page)).semua }), { timeout: 6_000 }).toEqual({ gambar, semua: 0 })
  }
  await page.keyboard.press('Escape')
  await expect.poll(async () => (await tampak(page)).semua, { timeout: 6_000 }).toBeGreaterThan(5)
})
test('pada malam hari tidak ada siapa-siapa di jalan', async ({ page }) => {
  // Pos pertama Bab 3 terjadi di malam hari, dan di jalannya ada orang yang bisa disapa di siang hari.
  await masuk(page, 3, 0)
  await expect.poll(async () => (await tampak(page)).semua).toBe(0)
  await datangi(page, 3, 0)
  await page.waitForTimeout(600)
  await expect(salam(page)).toHaveCount(0)
  await lompat(page, 1)
  await datangi(page, 3, 0)
  await expect(salam(page), 'siangnya orangnya ada').toBeVisible()
  // Bab 4 dan Bab 5 punya babak malam sendiri.
  for (const [bab, no] of [[4, 6], [4, 9], [5, 1]] as const) {
    await page.evaluate((bab) => (window as any).__toko.setState({ bab }), bab)
    await lompat(page, no)
    await expect.poll(async () => (await tampak(page)).semua, `Bab ${bab}, bacaan ${no + 1}`).toBe(0)
  }
})
test('orang yang menemani kegiatan berdiri di sana, gambarnya hanya tampil kalau suaranya sendiri yang terdengar, dan ia pergi sebelum kisahnya dibacakan', async ({ page }) => {
  await masuk(page, 2, 0, 'kecil')
  await dekati(page, 0)
  await expect(page.getByText('kandang', { exact: false }).first()).toBeVisible({ timeout: 12_000 })
  await expect(page.getByText('Pemilik kambing')).toHaveCount(SUARA_WARGA.has('b2-10-giring-ajak') ? 1 : 0)
  const menemani = () => page.evaluate(() => { const d = (window as any).__dunia; return d.warga.grup.children.filter((o: any) => !d.warga.semua.some((a: any) => a.o.grup === o) && o.getObjectByProperty('isSkinnedMesh', true)).length as number })
  expect(await menemani()).toBe(1)
  await kerjakan(page, await jari(page, false), 'ketuk')
  await expect(page.getByRole('dialog').getByRole('heading', { name: BAB[2].pos[0].judul })).toBeVisible()
  await expect(page.getByText('Pemilik kambing')).toHaveCount(0)
  await expect.poll(menemani, { timeout: 5_000 }).toBe(0)
})
