import { expect, type Page, test } from '@playwright/test'
import { bab2 } from '../../src/data/bab2'
import { awasi, dekati, isiSimpanan, jalan, jari, jawab, kerjakan, lanjut, letakBarang } from './bantu'

const maju = (page: Page) => page.evaluate(() => (window as any).__toko.getState().maju?.isi as number)

test('umur 5–7: menggiring, menimbang, dan menyusun batu cukup dengan menggeser, sampai bab tamat', async ({ page }) => {
  test.setTimeout(90_000)
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 0, 'kecil', 2)
  await page.goto('/')
  await expect(page.getByRole('radio', { name: /Bab 2/ })).toBeChecked()
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  for (const no of [0, 1, 2]) { await jalan(page, j); await kerjakan(page, j, 'geser'); await lanjut(page, no) }
  for (const no of [3, 4]) {
    await jalan(page, j)
    expect(await page.evaluate(() => (window as any).__toko.getState().kegiatan), 'langsung bacaan, tanpa permainan').toBeNull()
    await lanjut(page, no)
  }
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Bab Masa muda selesai' })).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('link', { name: "Ma Sya'a wa Lam Yatsbut, hlm. 18" })).toBeAttached()
  expect(masalah).toEqual([])
})
test('remaja: kambing bisa keluar lagi dari kandang, lalu digiring sampai lengkap', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 0, 'besar', 2)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await dekati(page, 0)
  await expect(page.getByText('kambing mudah terpencar lagi')).toBeVisible()
  const selesai = kerjakan(page, j, 'ketuk')
  await expect(page.getByText('Ada yang keluar lagi')).toBeVisible({ timeout: 20_000 })
  await selesai
  // Setelah selesai, semua kambing tetap di dalam kandang walau kuisnya belum dijawab.
  expect(await page.evaluate(() => (window as any).__dunia.padang.kambing.every((k: any) => k.grup.position.distanceTo(k.dalam) < 0.3))).toBe(true)
  await jawab(page, 0)
  expect(masalah).toEqual([])
})
test('kambing yang dilepas di luar kandang tidak dihitung masuk', async ({ page }) => {
  const j = await jari(page, false)
  await isiSimpanan(page, 0, 'kecil', 2)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await dekati(page, 0)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  await page.waitForTimeout(2500)
  const p = await page.evaluate(() => (window as any).__dunia.petunjuk())
  await j.geser(p.dari, { x: p.dari.x + 130, y: p.dari.y + 60 })
  await page.waitForTimeout(1200)
  expect(await maju(page)).toBe(0)
})
test('remaja: timbangan kelebihan bisa dikurangi lagi, dan baru selesai kalau pas', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 1, 'besar', 2)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 2' }).click()
  await dekati(page, 1)
  await expect(page.getByText('jangan kurang dan jangan lebih')).toBeVisible()
  // 7 + 6 pas dengan 8 + 5, jadi yang dicoba 7 + 4 + 3 = 14.
  for (const berat of ['7', '4', '3']) { await j.ketuk(await letakBarang(page, berat)); await page.waitForTimeout(900) }
  await expect(page.getByText('Kelebihan')).toBeVisible()
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.padang.neraca.miring as number)).toBeGreaterThan(0)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await kerjakan(page, j, 'ketuk')
  expect(await page.evaluate(() => (window as any).__dunia.padang.neraca.miring), 'timbangan tetap seimbang di belakang panel').toBe(0)
  await jawab(page, 1)
  expect(masalah).toEqual([])
})
test('remaja: batu yang tidak pas ditolak, dan dua bacaan terakhir tetap punya kuis', async ({ page }) => {
  const masalah = awasi(page), j = await jari(page, false)
  await isiSimpanan(page, 2, 'besar', 2)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await dekati(page, 2)
  await expect(page.getByText('Cari batu yang pas')).toBeVisible()
  await j.ketuk(await letakBarang(page, '4'))
  await expect(page.getByText('Batu itu belum pas')).toBeVisible()
  expect(await maju(page)).toBe(0)
  await kerjakan(page, j, 'geser')
  await expect(page.getByRole('dialog').getByText('Terjemahan: hadithprophet.com')).toBeVisible()
  expect(await page.evaluate(() => (window as any).__dunia.padang.isi.filter((o: any) => o.visible).length), 'dinding tetap utuh di belakang panel').toBe(5)
  await jawab(page, 2)
  for (const no of [3, 4]) { await dekati(page, no); await jawab(page, no) }
  await expect(page.getByRole('heading', { name: 'Bab Masa muda selesai' })).toBeVisible()
  expect(masalah).toEqual([])
})
test('padang mengikuti kemajuan: kambing, timbangan, dan dinding sesuai bacaan yang sudah selesai', async ({ page }) => {
  await isiSimpanan(page, 3, 'kecil', 2)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  const padang = () => page.evaluate(() => { const p = (window as any).__dunia.padang; return { kandang: p.kambing.every((k: any) => k.grup.position.distanceTo(k.dalam) < 0.01), miring: p.neraca.miring, batu: p.isi.filter((o: any) => o.visible).length } })
  expect(await padang()).toEqual({ kandang: true, miring: 0, batu: 5 })
  // Membatalkan kegiatan mengembalikan padang ke keadaan sebelum kegiatan.
  await page.evaluate(() => { const t = (window as any).__toko, d = (window as any).__dunia; t.setState({ selesai: 2, kegiatan: 'dinding' }); d.mulaiKegiatan('dinding', 'kecil'); d.kegiatan.langkah() })
  await expect.poll(async () => (await padang()).batu).toBe(1)
  await page.getByRole('button', { name: 'Nanti dulu' }).click()
  expect((await padang()).batu).toBe(0)
  expect(bab2.pos).toHaveLength(5)
})
