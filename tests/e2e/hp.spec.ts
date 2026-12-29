import { expect, test } from '@playwright/test'
import { BAB, DAFTAR_BAB } from '../../src/data/bab'
import { letakPos, PANJANG } from '../../src/dunia/medan'
import { awasi, dekati, isiSimpanan, jalan, jari, jedaGambar, kerjakan, lanjut, lompat, sudahSinggah } from './bantu'

test('di HP: satu jari cukup untuk berjalan, menggeser fajar, dan menyiapkan bekal', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, true)
  await isiSimpanan(page, 0)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  for (const no of [0, 1]) {
    await jalan(page, j)
    await kerjakan(page, j, 'geser')
    const keluar = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] *')].filter((e) => { const k = e.getBoundingClientRect(); return k.left < 0 || k.right > innerWidth }).length)
    expect(keluar, 'kartu kisah tidak boleh melebar ke samping').toBe(0)
    await lanjut(page, no)
  }
  expect(masalah).toEqual([])
})
test('di HP: menahan satu jari terus memandu unta', async ({ page }) => {
  await isiSimpanan(page, 0)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  const cdp = await page.context().newCDPSession(page), u = () => page.evaluate(() => (window as any).__dunia.u as number)
  const awal = await u()
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 250, y: 330 }] } as never)
  await page.waitForTimeout(900)
  const tengah = await u()
  await page.waitForTimeout(900)
  const akhir = await u()
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] } as never)
  expect(tengah).toBeGreaterThan(awal)
  expect(akhir).toBeGreaterThan(tengah)
})
test('di HP: lima kebaikan bisa dikerjakan dengan ketukan', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, true)
  await isiSimpanan(page, 4)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 5' }).tap()
  await dekati(page, 4)
  await kerjakan(page, j, 'ketuk')
  await lanjut(page, 4)
  await expect(page.getByText('Bacaan 6/7')).toBeVisible()
  expect(masalah).toEqual([])
})
for (const [no, nama] of [[2, 'menghitung empat puluh tahun'], [5, 'membersihkan jalan'], [6, 'mencuci pakaian']] as const) test(`di HP: ${nama} dengan ketukan`, async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, true)
  await isiSimpanan(page, no)
  await page.goto('/')
  await page.getByRole('button', { name: `Lanjutkan dari bacaan ${no + 1}` }).tap()
  await dekati(page, no)
  await kerjakan(page, j, 'ketuk')
  await lanjut(page, no)
  expect(masalah).toEqual([])
})
for (const [no, nama] of [[0, 'menyusun nampan nasab'], [1, 'menyalakan tujuh lentera'], [2, 'memberi makan kambing'], [4, 'membantu ibu pembawa air']] as const) test(`di HP, Bab 1: ${nama} dengan ketukan`, async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, true)
  await isiSimpanan(page, no, 'kecil', 1)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).tap()
  await dekati(page, no)
  await kerjakan(page, j, 'ketuk')
  await lanjut(page, no)
  expect(masalah).toEqual([])
})

// Di layar tegak, kitab di sisi dalam tikungan bisa keluar dari layar sebelum untanya sampai.
for (const bab of DAFTAR_BAB) test(`di HP, Bab ${bab}: semua kitab dicapai hanya dengan mengetuk tempat yang ditunjuk gambar tangan`, async ({ page }) => {
  const { pos } = BAB[bab], j = await jari(page, true)
  test.setTimeout(20_000 + pos.length * 14_000)
  await isiSimpanan(page, 0, 'kecil', bab)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: 'Mulai perjalanan' }).tap()
  for (const no of pos.keys()) {
    await lompat(page, no, { dekat: false, kegiatan: null, panel: null })
    await page.evaluate((no) => { const d = (window as any).__dunia; d.mulaiDari(no) }, no)
    await jalan(page, j, 20)
    if (!pos[no].singgah) continue
    // Yang pertama dicapai tempat singgahnya. Setelah itu kitabnya sendiri.
    await sudahSinggah(page, no)
    await jalan(page, j, 20)
    expect(await page.evaluate(() => (window as any).__toko.getState().panel)).toBe('baca')
  }
})

// Di HP tegak tombol pandangan ada di baris kedua. Kitab yang jauh bisa tampak tepat di belakangnya, dan ketukan anak malah memindahkan pandangan.
for (const tunggang of [false, true]) test(`gambar tangan tetap muncul di tikungan dan tidak menunjuk ke atas tombol, ${tunggang ? 'dari punggung unta' : 'dari belakang unta'}`, async ({ page }) => {
  test.setTimeout(60_000)
  await isiSimpanan(page, 0, 'kecil', 3, false, { analog: false, tunggang })
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: 'Mulai perjalanan' }).tap()
  const di = await lompat(page, 3, { dekat: false, kegiatan: null, panel: null }), tujuan = letakPos[di].u
  for (let jauh = 19; jauh > 4; jauh -= 1) {
    await page.evaluate((u) => { const d = (window as any).__dunia; d.pindahKe(u); d.lihatDari.copy(d.kamera.position) }, tujuan - jauh / PANJANG)
    await jedaGambar(page, 60)
    const [tampak, kena] = await page.evaluate(() => { const q = (window as any).__dunia.petunjuk()?.dari; return [!!q?.tampak, q && document.elementFromPoint(q.x, q.y)?.tagName] })
    expect(tampak, `petunjuk ${jauh} meter dari kitab`).toBe(true)
    expect(kena, `yang ditunjuk ${jauh} meter dari kitab`).toBe('CANVAS')
  }
})
