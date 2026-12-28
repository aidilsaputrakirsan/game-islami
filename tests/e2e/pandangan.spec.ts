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
test('panah bawah: dari belakang untanya berbalik dan kameranya diam, dari punggungnya untanya mundur pelan', async ({ page }) => {
  await masuk(page, 1)
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.2))
  await page.waitForTimeout(300)
  const arah = () => page.evaluate(() => { const d = (window as any).__dunia, l = d.kamera.getWorldDirection(new d.kamera.position.constructor()); return { u: d.u as number, laju: d.laju as number, kamera: Math.atan2(l.x, l.z) as number, searah: Math.cos(d.hadap - Math.atan2(l.x, l.z)) } })
  const tahan = async () => { await page.keyboard.down('ArrowDown'); await page.waitForTimeout(1_500); const d = await arah(); await page.keyboard.up('ArrowDown'); return d }
  const awal = await arah(), balik = await tahan()
  expect(balik.u).toBeLessThan(awal.u - 0.005)
  expect(balik.searah, 'untanya menghadap pemain').toBeLessThan(-0.8)
  expect(Math.cos(balik.kamera - awal.kamera), 'kameranya tidak berputar').toBeGreaterThan(0.85)
  await expect.poll(async () => (await arah()).laju, { message: 'melepas tombolnya menghentikan unta' }).toBeLessThan(0.05)
  await mata(page).click()
  await naik(page)
  await page.waitForTimeout(1_200)
  const duduk = await arah(), mundur = await tahan()
  expect(Math.abs(mundur.u - duduk.u)).toBeGreaterThan(0.002)
  expect(mundur.laju).toBeLessThan(2.6)
  expect(mundur.searah, 'pandangannya tetap ke depan').toBeGreaterThan(0.9)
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
for (const layar of ['mendatar', 'tegak']) test(`dari punggung unta, layar ${layar}: ke arah mana pun pandangannya dibiarkan, tulisan nama beliau ﷺ tidak pernah tampak terpotong`, async ({ page }) => {
  const v = page.viewportSize()!, [pendek, panjang] = [Math.min(v.width, v.height), Math.max(v.width, v.height)]
  await page.setViewportSize(layar === 'tegak' ? { width: pendek, height: panjang } : { width: panjang, height: pendek })
  // Untanya sedikit melewati kitab yang sudah terbuka, jadi namanya melintasi kedua tepi layar saat pandangannya diputar.
  await isiSimpanan(page, 5, 'kecil', 3, false, { analog: true, tunggang: true })
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Lanjutkan dari/ }).click()
  await expect.poll(async () => (await kini(page)).lekat).toBe(1)
  const hasil = await page.evaluate(async () => {
    const d = (window as any).__dunia, V = d.kamera.position.constructor, h = { tampil: 0, terpotong: [] as string[] }
    d.pindahKe(0.335)
    const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms))
    await tunggu(800)
    for (let i = 0; i < 9; i++) {
      // Pertama dilihat lurus ke depan, lalu diputar sedikit demi sedikit.
      if (i) { d.geserTuas({ x: 1, y: 0 }); await tunggu(420); d.geserTuas(null) }
      await tunggu(1000)
      // Beberapa gambar berturut-turut, karena dulu tulisannya berkedip.
      for (let j = 0; j < 6; j++) {
        await new Promise((r) => requestAnimationFrame(r))
        d.tulisan.forEach((m: any, n: number) => {
          if (!m?.visible || !d.penanda[n].grup.visible || m.material.opacity < 0.1) return
          m.geometry.computeBoundingBox()
          const b = m.geometry.boundingBox, s = [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.min.x, b.max.y], [b.max.x, b.max.y]].map(([x, y]) => m.localToWorld(new V(x, y, 0)).project(d.kamera))
          const dalam = s.map((v: any) => v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1)
          if (dalam.every(Boolean)) h.tampil++
          else if (dalam.some(Boolean)) h.terpotong.push(`arah ${i}, kitab ${n + 1}`)
        })
      }
    }
    return h
  })
  expect(hasil.terpotong).toEqual([])
  // Layar tegak terlalu sempit: namanya disembunyikan supaya tidak tampak di atas kepala unta.
  if (layar === 'mendatar') expect(hasil.tampil, 'tulisannya memang sempat terlihat').toBeGreaterThan(0)
})
