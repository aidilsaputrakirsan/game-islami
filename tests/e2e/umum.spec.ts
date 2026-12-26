import { expect, test } from '@playwright/test'
import { awasi, dekati, isiSimpanan, jari, kerjakan, lanjut } from './bantu'

test('kemajuan tersimpan setelah halaman dimuat ulang, dan bisa diulang dari awal', async ({ page }) => {
  await isiSimpanan(page, 3)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await expect(page.getByText('Bacaan 4/7')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Ulangi dari awal' }).click()
  await expect(page.getByText('Bacaan 1/7')).toBeVisible()
})
test('data simpanan yang rusak tidak membuat game macet', async ({ page }) => {
  const masalah = awasi(page)
  await isiSimpanan(page, 'rusak')
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Mulai perjalanan' })).toBeVisible()
  expect(masalah).toEqual([])
})
test('kegiatan bisa ditunda, tidak menuntaskan bacaan, dan bisa dimulai lagi', async ({ page }) => {
  await isiSimpanan(page, 1)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 2' }).click()
  await dekati(page, 1)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByText('Bacaan 2/7')).toBeVisible()
  await dekati(page, 1)
  await page.getByRole('button', { name: 'Mulai kegiatan' }).click()
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
})
test('Esc menutup bacaan tanpa menuntaskannya, dan bacaan tidak langsung terbuka lagi', async ({ page }) => {
  await isiSimpanan(page, 2)
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 3' }).click()
  await dekati(page, 2)
  await kerjakan(page, await jari(page, false), 'ketuk')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByText('Bacaan 3/7')).toBeVisible()
  // Kegiatannya sudah dikerjakan, jadi bacaannya terbuka lagi tanpa mengulang.
  await page.getByRole('button', { name: 'Baca', exact: true }).click()
  await lanjut(page, 2)
  await expect(page.getByText('Bacaan 4/7')).toBeVisible()
})
test('papan tombol saja cukup: panah untuk berjalan, Enter untuk kegiatan', async ({ page }) => {
  await page.goto('/')
  await page.getByText('8–12 tahun').click()
  await page.getByRole('button', { name: 'Mulai perjalanan' }).press('Enter')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(600)
  await page.keyboard.up('ArrowUp')
  expect(await page.evaluate(() => (window as any).__dunia.u)).toBeGreaterThan(0)
  await dekati(page, 0)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  for (let i = 0; i < 7; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(120) }
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Terjemahan hadits' })).toBeVisible()
})
test('tanpa WebGL, haditsnya tetap bisa dibaca', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await page.getByRole('button', { name: 'Baca', exact: true }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Mimpi yang benar' })).toBeVisible()
})
test('suara narator tidak dipotong petunjuk atau hadits berikutnya', async ({ page }) => {
  const masalah = awasi(page)
  await page.addInitScript(() => {
    const catatan: string[] = ((window as any).__suara = []), asli = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      const id = this.src.split('/').pop()!.replace(/-.{8}\.mp3$/, '')
      catatan.push('mulai ' + id)
      this.addEventListener('ended', () => catatan.push('selesai ' + id))
      return asli.call(this)
    }
  })
  const suara = () => page.evaluate(() => (window as any).__suara as string[])
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  await expect.poll(suara, { timeout: 16_000 }).toEqual(['mulai 01-mulai', 'selesai 01-mulai', 'mulai 02-ayo-jalan'])
  await page.evaluate(() => { const t = (window as any).__toko, d = (window as any).__dunia; (window as any).__suara.length = 0; t.setState({ kegiatan: 'fajar' }); d.mulaiKegiatan('fajar', 'kecil') })
  for (let i = 0; i < 12 && !(await suara()).includes('mulai 03-bagus'); i++) { await page.evaluate(() => (window as any).__dunia.kegiatan?.langkah()); await page.waitForTimeout(250) }
  await expect.poll(async () => (await suara()).slice(-3), { timeout: 8_000 }).toEqual(['mulai 03-bagus', 'selesai 03-bagus', 'mulai 12-fajar-kisah'])
  expect(masalah).toEqual([])
})
