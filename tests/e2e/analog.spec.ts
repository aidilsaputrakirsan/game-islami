import { expect, type Page, test } from '@playwright/test'
import { awalBabak, BAB, babakKe, DAFTAR_BAB, type NomorBab } from '../../src/data/bab'
import { NARASI } from '../../src/data/narasi'
import { letakPos, pakaiMedan, PANJANG } from '../../src/dunia/medan'
import type { Setelan } from '../../src/toko'
import { awasi, isiSimpanan, lompat, sudahSinggah, tungguBabak } from './bantu'

// Chrome Android memakai sentuhan sungguhan. WebKit tidak bisa meniru jari yang menahan, jadi di sana dipakai tetikus.
async function analog(page: Page) {
  const chrome = page.context().browser()!.browserType().name() === 'chromium', cdp = chrome ? await page.context().newCDPSession(page) : null
  const titik: { x: number; y: number; id: number }[] = []
  const kirim = (type: string) => cdp!.send('Input.dispatchTouchEvent', { type, touchPoints: titik } as never)
  return {
    /** Menahan analog ke suatu arah: x ke kanan, y ke atas. */
    async dorong(x: number, y: number) {
      const k = (await page.locator('#analog').boundingBox())!, t = { x: k.x + k.width / 2, y: k.y + k.height / 2 }, ke = { x: t.x + x * k.width * 0.36, y: t.y - y * k.width * 0.36 }
      if (cdp) { titik[0] = { ...t, id: 0 }; await kirim('touchStart'); titik[0] = { ...ke, id: 0 }; await kirim('touchMove') } else { await page.mouse.move(t.x, t.y); await page.mouse.down(); await page.mouse.move(ke.x, ke.y, { steps: 3 }) }
    },
    async lepas() { titik.length = 0; if (cdp) await kirim('touchEnd'); else await page.mouse.up() },
    /** Menyentuh dengan jari kedua, sementara analognya masih ditahan. Peniru sentuhan Chrome hanya bisa mengangkat kedua jari bersamaan. */
    async jariKedua(x: number, y: number) { titik[1] = { x, y, id: 1 }; await kirim('touchStart') },
  }
}
const dunia = (page: Page) => page.evaluate(() => {
  const d = (window as any).__dunia, l = d.kamera.getWorldDirection(new d.kamera.position.constructor()), kamera = Math.atan2(l.x, l.z) as number
  // searah: 1 = unta memunggungi kamera, -1 = unta menghadap kamera.
  return { u: d.u as number, arah: d.arah as number, laju: d.laju as number, dekat: d.dekat as boolean, hadap: d.hadap as number, kamera, searah: Math.cos(d.hadap - kamera) }
})
const beda = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
const kegiatan = (page: Page) => page.evaluate(() => (window as any).__toko.getState().kegiatan as string | null)
async function masuk(page: Page, selesai: number, tingkat: string, bab: NomorBab, setelan: Partial<Setelan> = {}) {
  await isiSimpanan(page, selesai, tingkat, bab, false, setelan)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).tap()
  await expect(page.locator('#analog')).toBeVisible()
  // Yang diuji di sini cara berjalannya, jadi kegiatan di jalan sebelum kitabnya dianggap sudah selesai.
  await tungguBabak(page, selesai)
  await sudahSinggah(page, selesai)
}

for (const arah of ['tegak', 'rebah']) test(`layar ${arah}: berjalan dengan analog, berhenti di kitab, lalu memulai dengan tombol aksi`, async ({ page }) => {
  const masalah = awasi(page)
  if (arah === 'rebah') await page.setViewportSize({ width: 734, height: 331 })
  await masuk(page, 0, 'sedang', 2)
  const a = await analog(page), aksi = page.getByRole('button', { name: 'Mulai kegiatan' })
  await expect(aksi).toHaveCount(0)
  await a.dorong(0, 1)
  await expect(aksi).toBeEnabled({ timeout: 20_000 })
  // Analognya masih ditahan, tetapi untanya tidak melewati kitabnya.
  await page.waitForTimeout(500)
  const tiba = await dunia(page)
  await page.waitForTimeout(700)
  expect((await dunia(page)).u).toBeCloseTo(tiba.u, 3)
  await a.lepas()
  expect(await kegiatan(page), 'umur 8 tahun ke atas menekan tombolnya sendiri').toBeNull()
  await aksi.tap()
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  await expect(page.locator('#analog')).toHaveCount(0)
  // Untanya duduk dulu. Petunjuk kegiatannya baru muncul setelah itu.
  const petunjuk = page.getByText(NARASI['b2-11-giring-ajak-sabar']), unta = () => page.evaluate(() => { const d = (window as any).__dunia; return { turun: d.unta.turun as number, tunggu: !!d.tunggu, petunjuk: !!d.petunjuk() } })
  expect(await unta()).toMatchObject({ tunggu: true, petunjuk: false })
  await expect.poll(async () => (await unta()).tunggu, { timeout: 6_000 }).toBe(false)
  expect((await unta()).turun).toBeGreaterThan(0.5)
  await expect(petunjuk).toBeVisible()
  await page.getByRole('button', { name: 'Nanti dulu' }).tap()
  // Setelah dibatalkan, kegiatannya masih bisa dimulai dari tempat unta duduk, dan pemain juga bisa berjalan pergi.
  // Ditunggu dulu, karena tombolnya pernah hanya tampak sekejap: unta ini duduk belasan meter dari kitabnya.
  await page.waitForTimeout(800)
  await expect(aksi).toBeEnabled()
  await a.dorong(0, 1)
  await expect(aksi).toHaveCount(0, { timeout: 8_000 })
  await a.lepas()
  expect(masalah).toEqual([])
})
test('umur 5–7 tahun: kegiatannya dimulai sendiri kalau tombolnya tidak ditekan', async ({ page }) => {
  await masuk(page, 0, 'kecil', 1)
  const a = await analog(page), aksi = page.getByRole('button', { name: 'Mulai kegiatan' })
  await a.dorong(0, 1)
  await expect(aksi).toBeEnabled({ timeout: 20_000 })
  await a.lepas()
  expect(await kegiatan(page), 'anak diberi waktu untuk menekannya sendiri').toBeNull()
  await expect.poll(() => kegiatan(page), { timeout: 7_000 }).toBe('nasab')
  // Yang dibatalkan tidak dimulai lagi sendiri.
  await page.getByRole('button', { name: 'Nanti dulu' }).tap()
  await page.waitForTimeout(4_600)
  expect(await kegiatan(page)).toBeNull()
})
test('pembuka untuk pemain analog disambung kalimat tentang analog, bukan tentang mengetuk jalan', async ({ page }) => {
  await isiSimpanan(page, 0, 'kecil', 1, true, {})
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await expect(page.getByText('Ayo menyusuri lembah Makkah')).toBeVisible()
  await expect(page.getByText('Ketuk jalannya')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => ((window as any).__suara ?? []).join(', ') as string), { timeout: 15_000 }).toContain('selesai b1-01-mulai, mulai 04-analog')
  await expect(page.getByText('Geser lingkaran di bawah layar')).toBeAttached()
})
test('selama analognya tampil, mengetuk atau menahan jari di jalan tidak menjalankan unta', async ({ page }) => {
  await masuk(page, 0, 'sedang', 2)
  const awal = (await dunia(page)).u, titik = () => page.evaluate(() => (window as any).__dunia.petunjuk().dari as { x: number; y: number; tampak: boolean })
  // Sebelum gambar pertama tampil, titiknya masih dihitung dari kamera yang lama.
  await expect.poll(async () => (await titik()).tampak).toBe(true)
  const t = await titik()
  await page.touchscreen.tap(t.x, t.y)
  await page.waitForTimeout(900)
  expect((await dunia(page)).u).toBeCloseTo(awal, 4)
  await page.mouse.move(t.x, t.y)
  await page.mouse.down()
  await page.waitForTimeout(900)
  await page.mouse.up()
  expect((await dunia(page)).u).toBeCloseTo(awal, 4)
  // Kalau analognya dimatikan, ketukan menjadi cara berjalannya.
  await page.evaluate(() => (window as any).__toko.getState().atur({ analog: false }))
  await page.touchscreen.tap(t.x, t.y)
  await expect.poll(async () => (await dunia(page)).u).toBeGreaterThan(awal + 0.004)
})
test('menarik analog ke bawah: untanya yang berbalik, kameranya baru menyusul setelah analognya dilepas', async ({ page }) => {
  await masuk(page, 3, 'sedang', 2)
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.13))
  await page.waitForTimeout(300)
  const a = await analog(page), awal = await dunia(page)
  expect(awal.searah).toBeGreaterThan(0.9)
  await a.dorong(0, -1)
  await page.waitForTimeout(250)
  expect(beda((await dunia(page)).hadap, awal.hadap), 'untanya membelok bertahap, tidak melompat ke arah barunya').toBeLessThan(1.6)
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(250)
    const d = await dunia(page)
    expect(beda(d.kamera, awal.kamera), 'selama ditahan, kameranya tidak berputar').toBeLessThan(0.6)
    expect(d.arah).toBe(1)
  }
  const jauh = await dunia(page)
  expect(jauh.searah, 'untanya berjalan ke arah pemain').toBeLessThan(-0.8)
  expect(jauh.u).toBeLessThan(awal.u - 0.01)
  await a.lepas()
  await expect.poll(async () => (await dunia(page)).laju).toBeLessThan(0.05)
  await expect.poll(async () => (await dunia(page)).searah, { timeout: 8_000, message: 'kameranya pindah ke belakang unta' }).toBeGreaterThan(0.9)
  const kini = await dunia(page)
  expect(beda(kini.hadap, jauh.hadap), 'untanya sendiri tidak ikut berputar').toBeLessThan(0.3)
  // Ke atas berarti menjauhi kamera, jadi untanya meneruskan perjalanan baliknya.
  await a.dorong(0, 1)
  await expect.poll(async () => (await dunia(page)).u).toBeLessThan(kini.u - 0.01)
  await a.lepas()
  // Dorongan ringan membuat untanya berjalan pelan.
  await a.dorong(0, 0.4)
  await page.waitForTimeout(1_200)
  const pelan = (await dunia(page)).laju
  await a.lepas()
  await a.dorong(0, 1)
  await page.waitForTimeout(1_200)
  const penuh = (await dunia(page)).laju
  await a.lepas()
  expect(pelan).toBeGreaterThan(1)
  expect(penuh).toBeGreaterThan(pelan * 1.3)
})
test('kiri dan kanan di analog sama dengan kiri dan kanan di layar, juga saat unta menghadap kamera', async ({ page }) => {
  await masuk(page, 3, 'sedang', 2)
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.13))
  await page.waitForTimeout(300)
  // Pergeseran unta diukur ke sisi kanan kamera.
  const letak = () => page.evaluate(() => { const d = (window as any).__dunia, l = d.kamera.getWorldDirection(new d.kamera.position.constructor()), m = Math.hypot(l.x, l.z); return { x: d.pos.x as number, z: d.pos.z as number, kx: -l.z / m, kz: l.x / m } })
  const a = await analog(page)
  for (const [x, y] of [[1, 0], [-1, 0], [0.7, -0.7], [-0.7, -0.7]]) {
    const p = await letak()
    await a.dorong(x, y)
    await page.waitForTimeout(1_300)
    await a.lepas()
    const q = await letak()
    expect(((q.x - p.x) * p.kx + (q.z - p.z) * p.kz) * x, `analog ke (${x}, ${y})`).toBeGreaterThan(0.7)
  }
})
test('dari punggung unta: ke bawah mundur pelan, ke samping membelok sampai berbalik arah', async ({ page }) => {
  await masuk(page, 3, 'sedang', 2, { tunggang: true })
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.13))
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.tunggang.lekat as number), { timeout: 8_000 }).toBe(1)
  await page.waitForTimeout(300)
  const a = await analog(page), awal = await dunia(page)
  await a.dorong(0, -1)
  await page.waitForTimeout(1_500)
  const mundur = await dunia(page)
  await a.lepas()
  expect(mundur.u, 'untanya melangkah mundur').toBeLessThan(awal.u - 0.003)
  expect(mundur.laju).toBeLessThan(2.6)
  expect(beda(mundur.kamera, awal.kamera), 'pandangannya tetap ke depan').toBeLessThan(0.35)
  await a.dorong(1, 0)
  // Kekangnya ditahan sampai menghadap ke belakang, lalu ke atas berarti maju ke sana.
  await expect.poll(async () => beda((await dunia(page)).kamera, awal.kamera), { timeout: 5_000, intervals: [60] }).toBeGreaterThan(2.7)
  await a.lepas()
  expect((await dunia(page)).arah).toBe(-1)
  const balik = await dunia(page)
  await a.dorong(0, 1)
  await expect.poll(async () => (await dunia(page)).u).toBeLessThan(balik.u - 0.01)
  await a.lepas()
})
for (const arah of [1, -1]) test(`dari punggung unta: setelah analog ${arah > 0 ? 'kanan' : 'kiri'} dilepas, pandangannya tetap di arah itu, dan maju berarti ke sana`, async ({ page }) => {
  await masuk(page, 3, 'kecil', 2, { tunggang: true })
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.13))
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.tunggang.lekat as number), { timeout: 8_000 }).toBe(1)
  await page.waitForTimeout(500)
  const a = await analog(page), awal = await dunia(page), letak = () => page.evaluate(() => { const p = (window as any).__dunia.pos; return { x: p.x as number, z: p.z as number } })
  await a.dorong(arah, 0)
  await expect.poll(async () => beda((await dunia(page)).hadap, awal.hadap), { timeout: 5_000, intervals: [40] }).toBeGreaterThan(1)
  await a.lepas()
  await page.waitForTimeout(500)
  const lepas = await dunia(page), dari = await letak()
  await page.waitForTimeout(2_500)
  const nanti = await dunia(page)
  expect(beda(nanti.hadap, lepas.hadap), 'untanya tidak berputar sendiri').toBeLessThan(0.02)
  expect(beda(nanti.kamera, lepas.kamera), 'pandangannya tidak kembali ke depan').toBeLessThan(0.06)
  expect(beda(nanti.kamera, awal.kamera)).toBeGreaterThan(0.9)
  await a.dorong(0, 1)
  await page.waitForTimeout(900)
  const ke = await letak()
  expect(beda(Math.atan2(ke.x - dari.x, ke.z - dari.z), nanti.hadap), 'majunya ke arah yang dilihat').toBeLessThan(0.5)
  // Di tepi jalan untanya menyusuri tepinya, tidak macet.
  await page.waitForTimeout(2_500)
  const tepi = await letak()
  await page.waitForTimeout(700)
  const lanjut = await letak()
  expect((await dunia(page)).dekat, 'belum sampai di kitab').toBe(false)
  expect(Math.hypot(lanjut.x - tepi.x, lanjut.z - tepi.z)).toBeGreaterThan(1)
  await a.lepas()
})
for (const bab of DAFTAR_BAB) test(`Bab ${bab}: semua kitab bisa dicapai hanya dengan mendorong lurus`, async ({ page }) => {
  await masuk(page, 0, 'besar', bab)
  const a = await analog(page)
  for (const no of BAB[bab].pos.keys()) {
    // Pos yang bersinggah dianggap sudah mengerjakan kegiatannya, karena yang dituju di sini kitabnya.
    const di = await lompat(page, no, { dekat: false, dikerjakan: BAB[bab].pos[no].singgah ? no : null })
    // Unta diletakkan di tengah jalan, 14 meter sebelum kitabnya, dari arah datangnya pemain.
    const ke = letakPos[di].u, dari = di ? letakPos[di - 1].u : 0
    await page.evaluate((u) => (window as any).__dunia.pindahKe(u), ke - Math.sign(ke - dari) * Math.min(Math.abs(ke - dari), 14 / PANJANG))
    await a.dorong(0, 1)
    await expect.poll(async () => (await dunia(page)).dekat, { timeout: 9_000, message: `kitab ke-${no + 1}` }).toBe(true)
    await a.lepas()
  }
})
// Dua yang pertama ada di babak yang bisa dijelajahi, dan yang terakhir di jalan biasa.
for (const [bab, pos] of [[4, 2], [5, 4], [2, 3]] as const) test(`Bab ${bab}: kitab di belakang bisa dicapai dengan menarik analog ke bawah, dan tulisan nama beliau ﷺ tidak pernah terpotong selama berjalan`, async ({ page }) => {
  await masuk(page, pos, 'besar', bab)
  pakaiMedan(bab, babakKe(bab, pos))
  const a = await analog(page), no = pos - awalBabak(bab, babakKe(bab, pos))
  // Unta berdiri sedikit melewati kitabnya dan masih memandang ke depan.
  await page.evaluate((u) => { const d = (window as any).__dunia; d.pindahKe(u); d.arah = 1; d.hadap += Math.PI; d.edar.sudut = d.hadap + Math.PI; d.arahKamera(1) }, letakPos[no].u + 12 / PANJANG)
  await page.waitForTimeout(300)
  const terpotong = () => page.evaluate(() => {
    const d = (window as any).__dunia, V = d.kamera.position.constructor
    return d.tulisan.filter((m: any) => m?.visible && m.material.opacity > 0.1).filter((m: any) => {
      m.geometry.computeBoundingBox()
      const b = m.geometry.boundingBox, x = [b.min.x, b.max.x].map((s) => { const v = m.localToWorld(new V(s, (b.min.y + b.max.y) / 2, 0)).project(d.kamera); return v.z < 1 ? v.x : NaN })
      return x.some((s) => Math.abs(s) < 1) && x.some((s) => !(Math.abs(s) <= 1))
    }).length as number
  })
  await a.dorong(0, -1)
  await expect.poll(async () => { expect(await terpotong()).toBe(0); return (await dunia(page)).dekat }, { timeout: 9_000, intervals: [80] }).toBe(true)
  const tiba = await dunia(page)
  expect(tiba.searah, 'untanya datang sambil menghadap kamera').toBeLessThan(0)
  // Di depan kitabnya kamera tidak berpindah, supaya kitabnya tetap di tempat yang sama di layar.
  await a.lepas()
  await page.waitForTimeout(1_500)
  expect(beda((await dunia(page)).kamera, tiba.kamera)).toBeLessThan(0.4)
  await expect(page.getByRole('button', { name: BAB[bab].pos[pos].kegiatan && !BAB[bab].pos[pos].singgah ? 'Mulai kegiatan' : 'Baca', exact: true })).toBeEnabled()
})
test('tombol aksi bisa ditekan jempol kanan selagi jempol kiri menahan analog', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Dua jari hanya bisa ditiru di Chrome.')
  await masuk(page, 0, 'sedang', 2)
  const a = await analog(page), aksi = page.getByRole('button', { name: 'Mulai kegiatan' })
  await a.dorong(0, 1)
  await expect(aksi).toBeEnabled({ timeout: 20_000 })
  const k = (await aksi.boundingBox())!
  const klik = page.evaluate(() => new Promise<boolean>((usai) => { addEventListener('click', () => usai(true), true); setTimeout(() => usai(false), 1500) }))
  await a.jariKedua(k.x + k.width / 2, k.y + k.height / 2)
  await a.lepas()
  await expect.poll(() => kegiatan(page)).toBe('giring')
  expect(await klik, 'browser tidak mengirim click untuk jari kedua, jadi tombolnya memakai pointerup').toBe(false)
})
for (const [width, height] of [[320, 568], [390, 664], [734, 331], [568, 320], [768, 1024]]) test(`layar ${width}×${height}: analog, tombol, dan teks tidak saling menutupi`, async ({ page }) => {
  await page.setViewportSize({ width, height })
  await masuk(page, 0, 'sedang', 1)
  for (const ukuran of ['kecil', 'sedang', 'besar'] as const) for (const sisi of ['kiri', 'kanan'] as const) {
    await page.evaluate((s) => { const t = (window as any).__toko; t.getState().atur(s); t.setState({ teks: 'b1-01-mulai', sebagian: null, dekat: true }) }, { ukuran, sisi })
    await expect(page.getByRole('button', { name: 'Mulai kegiatan' })).toBeEnabled()
    const k = await page.evaluate(() => {
      const el = [document.getElementById('analog')!, ...document.querySelectorAll('#kelompok-aksi button'), ...document.querySelectorAll('#akar .bg-lembar')]
      return [...el].map((e) => { const { left, right, top, bottom } = e.getBoundingClientRect(); return { bulat: e.id === 'analog' || !!e.closest('#kelompok-aksi'), nama: e.id || e.getAttribute('aria-label') || e.textContent!.slice(0, 20), left, right, top, bottom } })
    })
    for (const [i, a] of k.entries()) {
      expect(a.left >= 0 && a.top >= 0 && a.right <= width && a.bottom <= height, `${a.nama} di dalam layar (${ukuran}, ${sisi})`).toBe(true)
      for (const b of k.slice(i + 1)) expect(a.bulat && b.bulat
        ? Math.hypot(a.left + a.right - b.left - b.right, a.top + a.bottom - b.top - b.bottom) < a.right - a.left + b.right - b.left
        : a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, `${a.nama} dan ${b.nama} (${ukuran}, ${sisi})`).toBe(false)
    }
    expect(k[0].left + k[0].right < width, `analog di ${sisi}`).toBe(sisi === 'kiri')
  }
})

test('unta duduk, makan, dielus, dan berdiri lewat tombol, lalu berjalan lagi saat analognya didorong', async ({ page }) => {
  const masalah = awasi(page)
  await masuk(page, 0, 'sedang', 1)
  const a = await analog(page), tombol = (name: string) => page.getByRole('button', { name, exact: true })
  const kepala = () => page.evaluate(() => { const d = (window as any).__dunia, V = d.kamera.position.constructor; d.unta.grup.updateMatrixWorld(true); let k: any; d.unta.grup.traverse((o: any) => { if (o.isSkinnedMesh) k = o.skeleton.bones[3] }); return (k.getWorldPosition(new V()).y - d.pos.y) as number })
  const turun = () => page.evaluate(() => (window as any).__dunia.unta.turun as number)
  const tegak = await kepala()
  await tombol('Beri makan').tap()
  await expect.poll(kepala, { message: 'kepalanya menunduk ke tanah' }).toBeLessThan(0.9)
  await expect.poll(kepala, { timeout: 8_000, message: 'lalu tegak lagi sendiri' }).toBeGreaterThan(tegak - 0.15)
  await tombol('Duduk').tap()
  // Duduknya bertahap, tidak langsung melompat.
  await page.waitForTimeout(500)
  const tengah = await turun()
  expect(tengah).toBeGreaterThan(0.02)
  expect(tengah).toBeLessThan(0.7)
  await expect.poll(turun, { timeout: 5_000 }).toBe(1)
  await tombol('Elus unta').tap()
  await expect.poll(() => page.evaluate(() => { let y = 0; (window as any).__dunia.unta.grup.traverse((o: any) => { if (o.isSkinnedMesh) y = Math.abs(o.skeleton.bones[1].rotation.y) }); return y })).toBeGreaterThan(0.4)
  await tombol('Berdiri').tap()
  await expect.poll(turun, { timeout: 5_000 }).toBe(0)
  await tombol('Duduk').tap()
  await expect.poll(turun, { timeout: 5_000 }).toBe(1)
  const diam = (await dunia(page)).u
  await a.dorong(0, 1)
  await expect.poll(async () => (await dunia(page)).u, { timeout: 6_000 }).toBeGreaterThan(diam + 0.004)
  expect(await turun()).toBeLessThan(0.1)
  await expect(tombol('Duduk')).toBeVisible()
  await a.lepas()
  expect(masalah).toEqual([])
})
test('tombol lari menambah kecepatan, dan berhenti sendiri saat analognya dilepas', async ({ page }) => {
  await masuk(page, 3, 'sedang', 2)
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.13))
  const a = await analog(page), lari = page.getByRole('button', { name: 'Lari' })
  await a.dorong(0, 1)
  await page.waitForTimeout(1_000)
  const biasa = (await dunia(page)).laju
  await a.lepas()
  await lari.tap()
  await expect(lari).toHaveAttribute('aria-pressed', 'true')
  await a.dorong(0, 1)
  await page.waitForTimeout(1_000)
  expect((await dunia(page)).laju).toBeGreaterThan(biasa * 1.35)
  await a.lepas()
  await expect(lari).toHaveAttribute('aria-pressed', 'false')
})
