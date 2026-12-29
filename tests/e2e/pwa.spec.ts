import { readdirSync, readFileSync, statSync } from 'node:fs'
import { expect, type Page, test } from '@playwright/test'
import { awasi } from './bantu'

const mulai = (page: Page) => page.getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ })
const siapLuring = (page: Page) => page.waitForFunction(async () => { const r = await navigator.serviceWorker.ready; return r.active?.state === 'activated' && !!navigator.serviceWorker.controller })
/** Jumlah ukuran semua rekaman, dalam MB. Dihitung dari berkasnya, karena bertambah di tiap bab. */
const suaraMB = () => { const d = new URL('../../src/narasi/', import.meta.url); return Math.round(readdirSync(d).filter((f) => f.endsWith('.mp3')).reduce((n, f) => n + statSync(new URL(f, d)).size, 0) / 1e6) }
const cache = (page: Page) => page.evaluate(() => caches.keys())

test('tanpa internet: game tetap terbuka, bisa dimainkan, dan naratornya bersuara', async ({ page, context }) => {
  const masalah = awasi(page)
  await page.goto('/')
  await siapLuring(page)
  await page.getByRole('button', { name: 'Pengaturan' }).tap()
  const status = page.getByText('Suara naratornya baru')
  await expect(status).toBeVisible()
  await page.getByRole('button', { name: `Simpan semua suara (${suaraMB()} MB)`, exact: true }).tap()
  await expect(page.getByText('Siap. Game dan semua suaranya sudah tersimpan.')).toBeVisible({ timeout: 20_000 })
  expect(masalah).toEqual([])
  await context.setOffline(true)
  await page.reload()
  await expect(mulai(page)).toBeEnabled({ timeout: 10_000 })
  await mulai(page).tap()
  await expect(page.locator('#analog')).toBeVisible()
  await expect.poll(() => page.evaluate(() => ((window as any).__suara ?? []) as string[]), { timeout: 8_000 }).toContain('mulai b1-01-mulai')
  // Huruf Arab dan judulnya juga ikut tersimpan.
  expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'error').length })).toBe(0)
})
test('halaman meminta service worker yang versinya sama', async ({ page }) => {
  await page.goto('/')
  await siapLuring(page)
  const { versi, alamat } = await page.evaluate(async () => ({ versi: document.documentElement.dataset.versi!, alamat: (await navigator.serviceWorker.ready).active!.scriptURL }))
  expect(versi).toMatch(/^[0-9a-f]{12}$/)
  expect(alamat).toMatch(new RegExp(`/sw\\.js\\?v=${versi}$`))
  expect(await cache(page)).toContain(`jejak-sirah:inti:${versi}`)
})
test('versi baru membersihkan simpanan lama, dan tidak menyentuh milik aplikasi lain', async ({ page }) => {
  await page.goto('/ikon-64.png')
  await page.evaluate(async () => {
    for (const n of ['aplikasi-lain', 'jejak-sirah:inti:lama', 'jejak-sirah:suara']) await (await caches.open(n)).put('/assets/usang.mp3', new Response('usang'))
  })
  await page.goto('/')
  await siapLuring(page)
  await expect.poll(async () => (await cache(page)).filter((k) => k.startsWith('jejak-sirah:inti:')).length).toBe(1)
  expect(await cache(page)).toContain('aplikasi-lain')
  expect(await cache(page)).not.toContain('jejak-sirah:inti:lama')
  expect(await page.evaluate(async () => (await (await caches.open('jejak-sirah:suara')).keys()).filter((r) => r.url.endsWith('usang.mp3')).length)).toBe(0)
})
/** Chrome di HP belum punya navigator.install, sedangkan Chrome yang dipakai menguji berjalan di laptop. */
const sepertiHp = (page: Page) => page.addInitScript(() => { delete (Navigator.prototype as { install?: unknown }).install })
const kirimAjakan = (page: Page) => page.evaluate(() => dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => { (window as any).__ajakan = true }, userChoice: Promise.resolve({ outcome: 'accepted' }) })))
test('tautan ?pasang langsung membuka layar pasang: langkahnya dulu, lalu tombolnya begitu browser mengizinkan', async ({ page }) => {
  const masalah = awasi(page), layar = page.getByRole('dialog', { name: 'Pasang Jejak Sirah' })
  await sepertiHp(page)
  await page.goto('/?pasang')
  await expect(layar).toBeVisible()
  await expect(layar.getByText('Tambahkan ke layar utama')).toBeVisible()
  await expect(layar.getByRole('button', { name: 'Pasang game' })).toHaveCount(0)
  await kirimAjakan(page)
  await expect(layar.getByText('Tambahkan ke layar utama')).toHaveCount(0)
  await layar.getByRole('button', { name: 'Pasang game' }).tap()
  expect(await page.evaluate(() => (window as any).__ajakan)).toBe(true)
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')))
  await expect(page.getByRole('dialog', { name: 'Sudah terpasang' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Tutup' }).last().tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(mulai(page)).toBeEnabled()
  expect(masalah).toEqual([])
})
test('layar pasang bisa dilewati, tidak muncul tanpa ?pasang, dan muat di layar kecil', async ({ page }) => {
  await sepertiHp(page)
  await page.goto('/')
  await expect(mulai(page)).toBeEnabled()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  for (const [width, height] of [[320, 568], [568, 320], [412, 839]]) {
    await page.setViewportSize({ width, height })
    await page.goto('/?pasang')
    const lewati = page.getByRole('button', { name: 'Main tanpa memasang' })
    await expect(lewati).toBeInViewport({ ratio: 1 })
    // Panelnya masuk dengan bergeser, jadi letaknya diukur setelah geserannya selesai.
    expect(await page.getByRole('dialog').evaluate(async (d) => { await Promise.all(d.getAnimations().map((a) => a.finished)); const k = d.getBoundingClientRect(); return k.left >= 0 && k.right <= innerWidth + 0.5 && k.top >= 0 && d.scrollWidth <= d.clientWidth })).toBe(true)
    await lewati.tap()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await mulai(page).tap()
  await expect(page.locator('#analog')).toBeVisible()
})
test('di iPhone langkahnya lewat tombol Bagikan', async ({ page }) => {
  await sepertiHp(page)
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: false }))
  await page.goto('/?pasang')
  await expect(page.getByText('Tambah ke Layar Utama')).toBeVisible()
  await expect(page.getByText('buka tautan ini di Safari')).toBeVisible()
})
test('kalau browser bisa memasang langsung, tombolnya siap sejak awal, dan batal tidak menghilangkannya', async ({ page }) => {
  await page.addInitScript(() => { (Navigator.prototype as any).install = async () => { const n = ((window as any).__pasang = ((window as any).__pasang ?? 0) + 1); throw new DOMException('', n === 1 ? 'AbortError' : 'DataError') } })
  await page.goto('/?pasang')
  const tombol = page.getByRole('button', { name: 'Pasang game' })
  await tombol.tap()
  await expect.poll(() => page.evaluate(() => (window as any).__pasang)).toBe(1)
  await expect(tombol).toBeVisible()
  // Kalau browsernya menolak, pemain diberi langkah-langkahnya.
  await tombol.tap()
  await expect(tombol).toHaveCount(0)
  await expect(page.getByText('Tambahkan ke layar utama')).toBeVisible()
})
test('tombol pasang muncul kalau browser mengizinkan, dan manifesnya lengkap', async ({ page }) => {
  await sepertiHp(page)
  await page.goto('/')
  await expect(mulai(page)).toBeEnabled()
  await kirimAjakan(page)
  await page.getByRole('button', { name: 'Pengaturan' }).tap()
  await page.getByRole('button', { name: 'Pasang game' }).tap()
  expect(await page.evaluate(() => (window as any).__ajakan)).toBe(true)
  await expect(page.getByRole('button', { name: 'Pasang game' })).toHaveCount(0)
  const cdp = await page.context().newCDPSession(page)
  expect(((await cdp.send('Page.getAppManifest')) as { errors: unknown[] }).errors).toEqual([])
})
test('alamat http dipindahkan ke https tanpa kehilangan kemajuan', async ({ page }) => {
  const berkas = (n: string) => readFileSync(new URL(`../../dist-uji/${n}`, import.meta.url))
  const jenis: Record<string, string> = { js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', webmanifest: 'application/manifest+json', html: 'text/html; charset=utf-8', mp3: 'audio/mpeg' }
  await page.route(/^https?:\/\/contoh\.example\/jejak-sirah\//, (r) => {
    const n = new URL(r.request().url()).pathname.replace('/jejak-sirah/', '') || 'index.html'
    return r.fulfill({ body: berkas(n), contentType: jenis[n.split('.').pop()!] })
  })
  await page.addInitScript(() => { if (location.protocol === 'http:') localStorage.setItem('jejak-sirah', JSON.stringify({ state: { bab: 2, kemajuan: { 2: 3 }, suara: false }, version: 1 })) })
  await page.goto('http://contoh.example/jejak-sirah/')
  await page.waitForURL('https://contoh.example/jejak-sirah/')
  await expect(page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' })).toBeVisible()
  expect(await page.evaluate(() => (window as any).__toko.getState().suara), 'pilihan suaranya ikut').toBe(false)
})
