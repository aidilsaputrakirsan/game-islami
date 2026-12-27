import { expect, type Page, test } from '@playwright/test'
import { awasi, dekati, isiSimpanan, jari, lanjut } from './bantu'

// Melihat dunia dari punggung unta. Diuji di laptop dan HP.
const mata = (page: Page) => page.getByRole('button', { name: 'Naik di punggung unta' })
const kini = (page: Page) => page.evaluate(() => {
  const d = (window as any).__dunia, t = d.tunggang, V = d.kamera.position.constructor, k = d.keLayar(d.unta.letakKepala(new V()))
  return { lekat: t.lekat as number, tengok: t.tengok.y as number, u: d.u as number, laju: d.laju as number, x: d.pos.x as number, z: d.pos.z as number,
    jauh: Math.hypot(d.kamera.position.x - d.pos.x, d.kamera.position.z - d.pos.z) as number, tinggi: (d.kamera.position.y - d.pos.y) as number, kepala: k as { x: number; y: number; tampak: boolean } }
})
async function masuk(page: Page, selesai = 0, tunggang = false, bab: 1 | 3 = 1) {
  await isiSimpanan(page, selesai, 'sedang', bab, false, { analog: false, tunggang })
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).click()
  await expect(mata(page)).toBeVisible()
}
const naik = (page: Page) => expect.poll(async () => (await kini(page)).lekat, { timeout: 8_000 }).toBe(1)

test('ikon mata memindahkan pandangan ke punggung unta, kepalanya kelihatan, dan pilihannya tersimpan', async ({ page }) => {
  const masalah = awasi(page), layar = page.viewportSize()!
  await masuk(page)
  const awal = await kini(page)
  expect(awal.jauh, 'awalnya dari belakang unta').toBeGreaterThan(3)
  await mata(page).click()
  await expect(mata(page)).toHaveAttribute('aria-pressed', 'true')
  await naik(page)
  const k = await kini(page)
  expect(k.jauh, 'mata pemain ada di atas pelana').toBeLessThan(1.2)
  expect(k.tinggi).toBeGreaterThan(2)
  expect(k.kepala.tampak && k.kepala.x > 0 && k.kepala.x < layar.width && k.kepala.y > 0 && k.kepala.y < layar.height, `kepala unta di layar: ${JSON.stringify(k.kepala)}`).toBe(true)
  await page.reload()
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).click()
  await naik(page)
  await page.keyboard.press('v')
  await expect(mata(page)).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(async () => (await kini(page)).jauh, { timeout: 8_000 }).toBeGreaterThan(3)
  expect(masalah).toEqual([])
})
test('dari punggung unta: geseran jari menengok, ketukan menjalankan unta', async ({ page }, info) => {
  const v = page.viewportSize()!, j = await jari(page, info.project.name === 'hp')
  await masuk(page, 0, true)
  await naik(page)
  await page.waitForTimeout(300)
  const awal = await kini(page), y = v.height * 0.45
  await j.geser({ x: v.width * 0.7, y }, { x: v.width * 0.35, y })
  const usai = await kini(page)
  expect(Math.abs(usai.tengok), 'pandangannya menoleh').toBeGreaterThan(0.15)
  expect(Math.hypot(usai.x - awal.x, usai.z - awal.z), 'untanya tetap di tempat').toBeLessThan(0.05)
  await j.ketuk({ x: v.width / 2, y: v.height * 0.62 })
  await expect.poll(async () => { const k = await kini(page); return Math.hypot(k.x - usai.x, k.z - usai.z) }, { timeout: 6_000 }).toBeGreaterThan(1)
})
test('selama kisah kameranya turun dulu, lalu naik lagi sesudahnya', async ({ page }) => {
  await isiSimpanan(page, 3, 'kecil', 1, false, { analog: false, tunggang: true })
  await page.goto('/')
  await page.getByRole('button', { name: 'Lanjutkan dari bacaan 4' }).click()
  await dekati(page, 3)
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 12_000 })
  await expect.poll(async () => (await kini(page)).lekat, { message: 'unta pemain tidak boleh tersorot sebagai bagian kisah' }).toBe(0)
  await lanjut(page, 3)
  await naik(page)
})
test('saat unta duduk dan kameranya bergeser ke samping, tulisan nama beliau ﷺ tidak pernah tampak terpotong', async ({ page }) => {
  await isiSimpanan(page, 1, 'sedang', 4, false, { analog: false })
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Lanjutkan dari/ }).click()
  await expect(mata(page)).toBeVisible()
  await page.waitForTimeout(700)
  await page.evaluate(() => (window as any).__dunia.aksi('duduk'))
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.unta.turun as number), { timeout: 6_000 }).toBe(1)
  await page.waitForTimeout(500)
  const terpotong = await page.evaluate(() => {
    const d = (window as any).__dunia, V = d.kamera.position.constructor
    return d.tulisan.filter((m: any) => m?.visible).map((m: any) => {
      m.geometry.computeBoundingBox()
      const b = m.geometry.boundingBox, x = [b.min.x, b.max.x].map((s) => { const v = m.localToWorld(new V(s, (b.min.y + b.max.y) / 2, 0)).project(d.kamera); return v.z < 1 ? v.x : NaN })
      return x.some((s) => Math.abs(s) < 1) && x.some((s) => !(Math.abs(s) <= 1))
    }).filter(Boolean).length as number
  })
  expect(terpotong).toBe(0)
})
