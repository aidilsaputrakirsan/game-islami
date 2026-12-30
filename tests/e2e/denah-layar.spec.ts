import { expect, type Page, test } from '@playwright/test'
import { BAB, DAFTAR_BAB, jumlahBabak, type NomorBab } from '../../src/data/bab'
import { awasi, isiSimpanan, lompat } from './bantu'

// Peta bab: dibuka dari menu atau dari penunjuk arah. Diuji di HP, dan ukuran layarnya diganti-ganti.
const peta = (page: Page) => page.getByRole('dialog', { name: /^Peta Bab \d$/ })
async function masuk(page: Page, selesai: number, bab: NomorBab = 5) {
  await isiSimpanan(page, selesai, 'kecil', bab, false, { analog: true })
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).click()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()
}

test('peta dibuka dari menu dan dari penunjuk arah, dan dunianya berhenti selama peta dibuka', async ({ page }) => {
  const masalah = awasi(page)
  await masuk(page, 0)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Peta', exact: true }).click()
  await expect(peta(page).getByRole('img', { name: 'Makkah dilihat dari atas' })).toBeVisible()
  await expect(peta(page).getByText('Kamu di sini')).toBeVisible()
  await expect(peta(page).getByText("Ka'bah")).toBeVisible()
  await expect(peta(page).getByText('Gambar ilustrasi, bukan letak dan jarak sebenarnya.')).toBeVisible()
  // Yang ditandai hanya kitab, tempat, dan unta pemain.
  await expect(peta(page)).not.toContainText(/Rasulullah|Abu Bakar|Muhammad/)
  expect(await page.evaluate(() => (window as any).__dunia.main)).toBe(false)
  await peta(page).getByRole('button', { name: 'Tutup' }).click()
  await expect(peta(page)).toBeHidden()
  await page.getByRole('button', { name: 'Buka peta' }).click()
  await expect(peta(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(peta(page)).toBeHidden()
  expect(await page.evaluate(() => (window as any).__dunia.main)).toBe(true)
  await page.keyboard.press('m')
  await expect(peta(page)).toBeVisible()
  await page.keyboard.press('m')
  await expect(peta(page)).toBeHidden()
  expect(masalah).toEqual([])
})
test('tanda unta berada di tempat untanya berdiri, dan ikut pindah serta berputar', async ({ page }) => {
  await masuk(page, 0)
  const di = async (u: number) => {
    await page.evaluate((u) => { const d = (window as any).__dunia; d.pindahKe(u); (window as any).__toko.getState().buka('peta') }, u)
    await expect(peta(page)).toBeVisible()
    await page.waitForTimeout(400)
    const h = await peta(page).evaluate((d) => {
      const g = d.querySelector('img')!.getBoundingClientRect(), k = d.querySelector('[data-unta] > span')!.getBoundingClientRect(), b = d.querySelector('ol > li')!.getBoundingClientRect()
      return { x: ((k.x + k.width / 2 - g.x) / g.width) * 100, y: ((k.y + k.height / 2 - g.y) / g.height) * 100, kitab: Math.hypot(k.x + k.width / 2 - b.x - b.width / 2, k.y + k.height / 2 - b.y - b.height / 2) / g.width, putar: (d.querySelector('[data-unta] svg') as SVGElement).style.transform }
    })
    await page.keyboard.press('Escape')
    return h
  }
  const awal = await di(0), dekat = await di(0.6)
  expect(awal.y).toBeGreaterThan(85)
  expect(dekat.y).toBeLessThan(awal.y - 30)
  expect(dekat.kitab, 'di samping kitabnya').toBeLessThan(0.09)
  expect(dekat.putar).not.toBe(awal.putar)
})
test('babak lain bisa dilihat, yang belum dicapai ditandai, dan masjid baru tampak setelah dibangun', async ({ page }) => {
  await masuk(page, 2)
  await page.getByRole('button', { name: 'Buka peta' }).click()
  await expect(peta(page).getByRole('img', { name: 'Tepi laut dilihat dari atas' })).toBeVisible()
  await expect(peta(page).getByText('Belum sampai')).toBeHidden()
  await peta(page).getByRole('button', { name: 'Madinah' }).click()
  await expect(peta(page).getByText('Belum sampai')).toBeVisible()
  await expect(peta(page).getByText('Kamu di sini')).toBeHidden()
  await expect(peta(page).getByText('Jemuran kurma')).toBeVisible()
  await expect(peta(page).getByText('Masjid', { exact: true })).toBeHidden()
  await peta(page).getByRole('button', { name: 'Makkah' }).click()
  await expect(peta(page).getByText("Bacaan 1: Bekal dari Asma', sudah selesai")).toBeAttached()
  await page.keyboard.press('Escape')
  await lompat(page, 6)
  await page.getByRole('button', { name: 'Buka peta' }).click()
  await expect(peta(page).getByText('Masjid', { exact: true })).toBeVisible()
  await expect(peta(page).getByText('Jemuran kurma')).toBeHidden()
  await expect(peta(page).getByRole('img')).toHaveAttribute('src', /5-3-jadi/)
})
// Diperiksa di awal bab dan setelah semuanya tuntas, karena sebagian tempat baru tampak di tengah bab.
for (const bab of DAFTAR_BAB) test(`Bab ${bab}: di semua ukuran layar petanya utuh tanpa digulir, dan nama tempat tidak terpotong atau menutupi kitab`, async ({ page }) => {
  for (const selesai of [0, BAB[bab].pos.length]) {
    if (selesai) await lompat(page, selesai)
    else await masuk(page, 0, bab)
    await page.getByRole('button', { name: 'Buka peta' }).click()
    await expect(peta(page)).toBeVisible()
    // Yang ditandai hanya kitab, tempat, dan unta pemain.
    for (const t of await peta(page).locator('[data-tempat]').allTextContents()) expect(t).not.toMatch(/Rasulullah|Nabi|Muhammad|Abu Bakar|Khadijah|makam/i)
    for (const [width, height] of [[320, 568], [360, 640], [412, 839], [568, 320], [844, 390], [768, 1024], [1280, 760]]) {
      await page.setViewportSize({ width, height })
      for (let i = 0; i < jumlahBabak(bab); i++) {
        await peta(page).locator('button[aria-pressed]').nth(i).click()
        await page.waitForTimeout(60)
        const salah = await peta(page).evaluate((d) => {
          const kotak = (e: Element) => e.getBoundingClientRect(), g = kotak(d.querySelector('img')!), salah: string[] = [], isi = d.querySelector('[tabindex="-1"]')!
          const nama = [...d.querySelectorAll('[data-tempat]')], kitab = [...d.querySelectorAll('[data-kitab]')], tombol = [...d.querySelectorAll('button')]
          if (isi.scrollHeight > isi.clientHeight + 1) salah.push(`harus digulir ${isi.scrollHeight - isi.clientHeight}`)
          if (Math.abs(g.width / g.height - 0.75) > 0.01 || g.width < 180) salah.push(`ukuran peta ${g.width}x${g.height}`)
          for (const e of [d.querySelector('img')!, ...tombol]) { const k = kotak(e); if (k.left < 0 || k.top < 0 || k.right > innerWidth + 0.5 || k.bottom > innerHeight + 0.5) salah.push(`keluar layar: ${e.textContent}`) }
          for (const e of [...nama, ...d.querySelectorAll('[data-unta] > span')]) { const k = kotak(e); if (k.left < g.left - 0.5 || k.right > g.right + 0.5 || k.top < g.top || k.bottom > g.bottom) salah.push(`terpotong: ${e.textContent}`) }
          const tindih = (a: DOMRect, b: DOMRect, sela: number) => a.left < b.right - sela && b.left < a.right - sela && a.top < b.bottom - sela && b.top < a.bottom - sela
          for (const e of nama) for (const k of kitab) if (tindih(kotak(e), kotak(k), 5)) salah.push(`${e.textContent} menutupi ${k.textContent}`)
          for (const e of nama) for (const f of nama) if (e !== f && tindih(kotak(e), kotak(f), 1)) salah.push(`nama bertumpuk: ${e.textContent} dan ${f.textContent}`)
          for (const e of tombol) if (e.scrollWidth > e.clientWidth + 1) salah.push(`tulisan tombol meluber: ${e.textContent}`)
          const judul = document.createRange(); judul.selectNodeContents(d.querySelector('h2')!)
          for (const e of tombol) if (tindih(kotak(e), judul.getBoundingClientRect(), 1)) salah.push(`tombol menutupi judul: ${e.textContent}`)
          for (const e of d.querySelectorAll('p')) if (kotak(e).bottom > innerHeight + 0.5) salah.push(`terpotong di bawah: ${e.textContent}`)
          for (const e of tombol) for (const f of tombol) if (e !== f && tindih(kotak(e), kotak(f), 1)) salah.push(`tombol bertumpuk: ${e.textContent} dan ${f.textContent}`)
          return salah
        })
        expect(salah, `${width}x${height} babak ${i + 1}, ${selesai} tuntas`).toEqual([])
      }
    }
    await page.keyboard.press('Escape')
  }
})
test("Ka'bah di Bab 2 baru tampak di peta setelah kisah pembangunannya", async ({ page }) => {
  await masuk(page, 2, 2)
  await page.getByRole('button', { name: 'Buka peta' }).click()
  await expect(peta(page).getByText('Tumpukan batu')).toBeVisible()
  await expect(peta(page).getByText("Ka'bah", { exact: true })).toBeHidden()
  await page.keyboard.press('Escape')
  await lompat(page, 3)
  await page.getByRole('button', { name: 'Buka peta' }).click()
  await peta(page).getByRole('button', { name: "Dekat Ka'bah" }).click()
  await expect(peta(page).getByRole('img')).toHaveAttribute('src', /2-1-jadi/)
  await expect(peta(page).getByText("Ka'bah", { exact: true })).toBeVisible()
  await expect(peta(page).getByText('Tumpukan batu')).toBeHidden()
})
