import { expect, type Page, test } from '@playwright/test'
import { BAB, BAB_NANTI, DAFTAR_BAB, type NomorBab } from '../../src/data/bab'
import { awasi, dekati, isiSimpanan, jedaGambar, lompat } from './bantu'

// Dijalankan di dua mesin: Chrome Android dan WebKit, mesin yang dipakai semua browser di iPhone.
const dunia = (page: Page) => page.evaluate(() => { const d = (window as any).__dunia; return { u: d.u as number, arah: d.arah as number, aspek: d.kamera.aspect as number } })
async function masuk(page: Page, selesai: number, tingkat?: string, bab?: NomorBab) {
  await isiSimpanan(page, selesai, tingkat, bab)
  await page.goto('/')
  await page.locator('main').getByRole('button', { name: /Mulai perjalanan|Lanjutkan dari/ }).tap()
}
const belakang = async (page: Page) => { const v = page.viewportSize()!; await page.touchscreen.tap(v.width / 2, v.height * 0.86) }

for (const arah of ['tegak', 'rebah']) test(`layar judul ${arah}: tombol mulai selalu terlihat, dan bab yang belum dibuat bertanda Segera tanpa bisa dipilih`, async ({ page }) => {
  if (arah === 'rebah') await page.setViewportSize({ width: 734, height: 331 })
  // Kemajuan di tengah bab memunculkan dua tombol, jadi ini keadaan yang paling penuh.
  await isiSimpanan(page, 2, 'kecil', 2)
  await page.goto('/')
  const terlihat = async () => {
    await expect(page.getByRole('heading', { name: 'Jejak Sirah' })).toBeInViewport({ ratio: 1 })
    for (const nama of ['Lanjutkan dari bacaan 3', 'Ulangi dari awal']) await expect(page.getByRole('button', { name: nama })).toBeInViewport({ ratio: 1 })
  }
  await terlihat()
  const nanti = page.getByRole('list', { name: 'Bab yang segera hadir' }).getByRole('listitem')
  await expect(nanti).toHaveCount(BAB_NANTI.length)
  await expect(nanti.first(), 'terlihat sebagian tanpa menggulir').toBeInViewport()
  for (const [i, b] of BAB_NANTI.entries()) await expect(nanti.nth(i)).toContainText(new RegExp(`Bab ${b.nomor}.*Segera.*${b.judul}`))
  await expect(page.locator('input[name=bab]')).toHaveCount(DAFTAR_BAB.length)
  await nanti.last().scrollIntoViewIfNeeded()
  await expect(nanti.last()).toBeInViewport({ ratio: 1 })
  await nanti.last().tap()
  await expect(page.getByRole('radio', { name: /Bab 2/ })).toBeChecked()
  await terlihat()
})
test('layar judul rebah: bab terakhir yang sedang dipilih langsung terlihat utuh', async ({ page }) => {
  await page.setViewportSize({ width: 734, height: 331 })
  const n = DAFTAR_BAB.at(-1)!
  await isiSimpanan(page, 1, 'kecil', n)
  await page.goto('/')
  await expect(page.locator('label', { has: page.locator('input[name=bab]:checked') })).toBeInViewport({ ratio: 1 })
  // Tepi bawah daftarnya memudar, jadi kartunya harus berhenti sebelum bagian itu.
  expect(await page.evaluate(() => { const k = document.querySelector('input[name=bab]:checked')!.closest('label')!, g = k.closest('.gulir')!; return g.getBoundingClientRect().bottom - k.getBoundingClientRect().bottom })).toBeGreaterThanOrEqual(20)
})
test('ketukan di atas teks narator sampai ke dunia di belakangnya', async ({ page }) => {
  await masuk(page, 3)
  await page.evaluate(() => { (window as any).__dunia.pindahKe(0.62); (window as any).__toko.setState({ teks: '01-mulai' }) })
  await expect(page.getByRole('button', { name: 'Dengarkan lagi' })).toBeVisible()
  const awal = await dunia(page)
  await belakang(page)
  await expect.poll(async () => (await dunia(page)).u).toBeLessThan(awal.u - 0.005)
})
test('ketukan beruntun di belakang unta: untanya berbalik ke sana, dan pandangannya baru menyusul sekali setelah ia berhenti', async ({ page }) => {
  await masuk(page, 3)
  await page.evaluate(() => (window as any).__dunia.pindahKe(0.62))
  await page.waitForTimeout(400)
  expect((await dunia(page)).arah).toBe(1)
  for (let i = 0; i < 4; i++) { await belakang(page); await page.waitForTimeout(250); expect((await dunia(page)).arah).toBe(1) }
  expect((await dunia(page)).u).toBeLessThan(0.62)
  await expect.poll(async () => (await dunia(page)).arah, { timeout: 8_000 }).toBe(-1)
  await page.waitForTimeout(2_500)
  expect((await dunia(page)).arah).toBe(-1)
})
test('setelah bacaan di puncak selesai, pandangan langsung menghadap jalan turun', async ({ page }) => {
  await masuk(page, 3)
  await page.evaluate(() => { (window as any).__dunia.pindahKe(0.97); (window as any).__toko.setState({ panel: 'baca' }) })
  expect((await dunia(page)).arah).toBe(1)
  await page.getByRole('button', { name: 'Lanjutkan perjalanan' }).tap()
  await expect.poll(async () => (await dunia(page)).arah).toBe(-1)
})
test('ukuran gambar benar setelah layar diputar bolak-balik', async ({ page }) => {
  const masalah = awasi(page), v = page.viewportSize()!
  await masuk(page, 1)
  for (const [width, height] of [[v.height, v.width], [v.width, v.height], [v.height, v.width - 60], [v.width, v.height - 80]]) {
    await page.setViewportSize({ width, height })
    await expect.poll(async () => (await dunia(page)).aspek).toBeCloseTo(width / height, 2)
    expect(await page.evaluate(() => { const k = document.querySelector('canvas')!.getBoundingClientRect(); return [k.left, k.top, k.width, k.height, scrollX, scrollY] })).toEqual([0, 0, width, height, 0, 0])
  }
  expect(masalah).toEqual([])
})
test('suara pulih setelah diputus sistem, dan kalimat yang tertunda tetap berbunyi', async ({ page }) => {
  // Meniru iPhone: suara hanya bisa dinyalakan tepat saat layar disentuh.
  await page.addInitScript(() => {
    let sentuh = -1e9
    for (const j of ['pointerup', 'touchend', 'click']) document.addEventListener(j, () => { sentuh = performance.now() }, true)
    const A = window.AudioContext
    window.AudioContext = class extends A {
      constructor() { super(); (window as any).__ctx = this }
      resume() { return performance.now() - sentuh < 60 ? super.resume() : new Promise<void>(() => {}) }
    }
  })
  await isiSimpanan(page, 0, 'kecil', 3, true)
  const suara = () => page.evaluate(() => ((window as any).__suara ?? []) as string[]), keadaan = () => page.evaluate(() => (window as any).__ctx.state as string)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await expect.poll(keadaan).toBe('running')
  await page.evaluate(() => (window as any).__ctx.suspend())
  await dekati(page, 0)
  await expect.poll(suara).toContain('antre 10-fajar-ajak')
  // Menyentuh langit tidak mengerjakan apa pun, tetapi cukup untuk menyalakan suara.
  await page.touchscreen.tap(page.viewportSize()!.width / 2, 130)
  await expect.poll(keadaan).toBe('running')
  // Untuk umur 5–7 tahun, teksnya tetap utuh selama dibacakan, lalu mengecil menjadi ikon pengeras.
  const teks = page.getByText('Geser jarimu ke atas'), lebar = async () => (await teks.boundingBox())?.width ?? 0
  expect(await lebar()).toBeGreaterThan(150)
  await expect.poll(suara, { timeout: 12_000 }).toContain('selesai 10-fajar-ajak')
  await expect.poll(lebar).toBeLessThan(5)
  await page.getByRole('button', { name: 'Dengarkan lagi' }).tap()
  await expect.poll(lebar).toBeGreaterThan(150)
})
test('judul bacaan mengecil saat berjalan, dan tetap ada di menu', async ({ page }) => {
  await masuk(page, 1)
  const judul = page.getByText('Bacaan 2/7')
  await expect(judul).toBeVisible()
  await expect(judul).toHaveCount(0, { timeout: 8_000 })
  await expect(page.getByText(/^\d+ m$/)).toBeVisible()
  await page.getByRole('button', { name: 'Menu' }).tap()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Menyendiri di Hira' })).toBeVisible()
  await expect(page.getByRole('dialog').getByText('Bacaan 2/7')).toBeVisible()
  await page.getByRole('button', { name: 'Catatan' }).tap()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Catatan' })).toBeVisible()
})
test('menu di tengah kegiatan tidak membatalkannya', async ({ page }) => {
  await masuk(page, 1, 'sedang')
  await dekati(page, 1)
  const petunjuk = page.getByText('Siapkan bekal untuk tiga malam')
  await expect(petunjuk).toBeVisible()
  await page.getByRole('button', { name: 'Menu' }).tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
  await expect(petunjuk).toBeVisible()
})
// Mulai Bab 5 hanya ada satu tingkat.
for (const bab of DAFTAR_BAB) for (const tingkat of bab < 5 ? ['kecil', 'sedang'] : ['kecil']) for (const arah of ['tegak', 'rebah']) test(`Bab ${bab}, layar ${arah}, tingkat ${tingkat}: petunjuk tiap kegiatan tidak tertutup tombol atau teks`, async ({ page }) => {
  const v = page.viewportSize()!
  // Tinggi HP rebah setelah dikurangi bilah browser.
  if (arah === 'rebah') await page.setViewportSize({ width: 734, height: 331 })
  await masuk(page, 0, tingkat, bab)
  for (const no of BAB[bab].pos.keys()) {
    if (!BAB[bab].pos[no].kegiatan) continue
    await page.evaluate(() => (window as any).__dunia.akhiriKegiatan(false))
    await lompat(page, no, { kegiatan: null, maju: null, dekat: false, dikerjakan: null, panel: null })
    await dekati(page, no)
    await expect(page.getByRole('button', { name: 'Nanti dulu' })).toBeVisible()
    const tertutup = () => page.evaluate(() => {
      const p = (window as any).__dunia.petunjuk() as { dari: { x: number; y: number }; ke?: { x: number; y: number } } | null
      const kotak = [...document.querySelectorAll('#akar .bg-lembar')].map((e) => e.getBoundingClientRect())
      return [p?.dari, p?.ke].filter((t) => !!t).filter((t) => t.x < 8 || t.y < 8 || t.x > innerWidth - 8 || t.y > innerHeight - 8 || kotak.some((k) => t.x > k.left && t.x < k.right && t.y > k.top && t.y < k.bottom)).map((t) => `${Math.round(t.x)},${Math.round(t.y)}`)
    })
    // Ditunggu sampai kamera diam, karena letak di layar baru berarti setelah itu.
    const kamera = () => page.evaluate(() => (window as any).__dunia.kamera.position.toArray() as number[])
    let lama = await kamera()
    for (let i = 0; i < 40; i++) { await jedaGambar(page, 150); const kini = await kamera(), gerak = Math.hypot(...kini.map((x, j) => x - lama[j])); lama = kini; if (gerak < 0.03) break }
    expect(await tertutup(), `kegiatan ke-${no + 1} di ${v.width}x${v.height}`).toEqual([])
  }
})
for (const tingkat of ['kecil', 'besar']) for (const arah of ['tegak', 'rebah']) test(`timbangan, layar ${arah}, tingkat ${tingkat}: tombol "Sudah pas" utuh dan tidak menutupi keranjang atau teks`, async ({ page }) => {
  if (arah === 'rebah') await page.setViewportSize({ width: 734, height: 331 })
  await masuk(page, 1, tingkat, 2)
  await dekati(page, 1)
  await expect(page.getByText('menimbang dengan jujur')).toBeVisible()
  await page.evaluate(() => { const b = (window as any).__dunia.kegiatan.barang; b.coba(b.semua[0]) })
  const pas = page.getByRole('button', { name: 'Sudah pas' }), kamera = () => page.evaluate(() => (window as any).__dunia.kamera.position.toArray() as number[])
  await expect(pas).toBeInViewport({ ratio: 1 })
  let lama = await kamera()
  for (let i = 0; i < 40; i++) { await jedaGambar(page, 150); const kini = await kamera(), gerak = Math.hypot(...kini.map((x, j) => x - lama[j])); lama = kini; if (gerak < 0.03) break }
  // Diperiksa dengan teks permintaan yang panjang, lalu dengan teks teguran.
  for (const teks of ['menimbang dengan jujur', 'Masih kurang']) {
    await expect(page.getByText(teks)).toBeVisible()
    expect(await page.evaluate(() => {
      const d = (window as any).__dunia, kotak = (e: Element) => e.getBoundingClientRect(), tombol = kotak(document.getElementById('periksa')!)
      const tumpuk = (k: DOMRect, x: number, y: number, r = 0) => x > k.left - r && x < k.right + r && y > k.top - r && y < k.bottom + r
      const lembar = [...document.querySelectorAll('#akar .bg-lembar')].map(kotak)
      const salah = lembar.filter((k) => k.left < tombol.right + 4 && k.right > tombol.left - 4 && k.top < tombol.bottom && k.bottom > tombol.top).map(() => 'teks menempel tombol')
      d.kegiatan.barang.semua.forEach((b: any) => { const t = d.keLayar(b.o.position.clone().setY(b.o.position.y + 0.3)); if ([tombol, ...lembar].some((k) => tumpuk(k, t.x, t.y, 6))) salah.push(`keranjang ${b.jenis}`) })
      return salah
    })).toEqual([])
    await pas.tap()
  }
})
for (const bab of DAFTAR_BAB) for (const arah of ['tegak', 'rebah']) test(`Bab ${bab}, layar ${arah}, umur 5–7: kitab dan nama beliau ﷺ terlihat utuh di tiap kalimat, dan unta pemain tidak ikut tersorot`, async ({ page }) => {
  // Tiap pos diperiksa kalimat demi kalimat, sekitar 4 detik di laptop yang lengang.
  test.setTimeout(20_000 + BAB[bab].pos.length * 8_000)
  const masalah = awasi(page)
  if (arah === 'rebah') await page.setViewportSize({ width: 734, height: 331 })
  await masuk(page, 0, 'kecil', bab)
  for (const [no, p] of BAB[bab].pos.entries()) {
    const di = await lompat(page, no, { kegiatan: null, maju: null, dekat: false, dikerjakan: no, panel: null })
    await dekati(page, no)
    // Titik kalimatnya baru bisa ditekan setelah kisahnya habis, jadi kisahnya dipercepat dulu. Sesudah itu lajunya dibuat biasa, supaya kalimatnya diam selama diperiksa.
    await page.evaluate(() => { (window as any).__lajuBaca = 12 })
    // Kegiatannya langsung dianggap tuntas, karena yang diperiksa di sini hanya pandangan kisahnya.
    await page.evaluate((k) => { const d = (window as any).__dunia; if (k) { d.mulaiKegiatan(k, 'kecil'); d.akhiriKegiatan(true) } (window as any).__toko.setState({ panel: 'baca', kegiatan: null }) }, p.kegiatan)
    await expect(page.getByRole('dialog').getByRole('heading', { name: p.judul, exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /Lanjutkan perjalanan|Selesaikan bab/ })).toBeEnabled({ timeout: 12_000 })
    await page.evaluate(() => { (window as any).__lajuBaca = 1 })
    for (const [i, jenis] of p.adegan.entries()) {
      if (p.adegan.length > 1) await page.getByRole('button', { name: `Kalimat ${i + 1}` }).tap()
      // Kamera dan untanya langsung ditaruh di tujuan akhirnya, supaya tidak perlu ditunggu.
      await page.evaluate(() => { const d = (window as any).__dunia; if (d.tepi) { d.pos.x = d.tepi.x; d.pos.z = d.tepi.z } d.kejar.copy(d.pandang.dari); d.arahPandang.copy(d.pandang.lihat) })
      await jedaGambar(page, i ? 500 : 1100)
      const hasil = await page.evaluate((no) => {
        const d = (window as any).__dunia, q = d.penanda[no].grup.position, V = d.kamera.position.constructor, m = d.tulisan[no]
        const layar = (x: number, y: number, z: number) => { const v = new V(x, y, z).project(d.kamera); return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, depan: v.z < 1 } }
        const kotak = [...document.querySelectorAll('[role=dialog] .bg-lembar')].map((e) => e.getBoundingClientRect())
        const bersih = (t: { x: number; y: number }) => t.x > 0 && t.x < innerWidth && t.y > 0 && t.y < innerHeight && !kotak.some((k) => t.x > k.left && t.x < k.right && t.y > k.top && t.y < k.bottom)
        let nama: boolean | null = null
        if (m?.visible) {
          m.geometry.computeBoundingBox()
          const b = m.geometry.boundingBox, sudut = [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.min.x, b.max.y], [b.max.x, b.max.y]].map(([x, y]) => { const v = m.localToWorld(new V(x, y, 0)); return layar(v.x, v.y, v.z) })
          nama = sudut.every(bersih)
        }
        const u = d.pos, unta = [0.4, 1.2, 2].map((y) => layar(u.x, u.y + y, u.z))
        return { kitab: bersih(layar(q.x, q.y + 1.1, q.z)), nama, unta: unta.some((t) => t.depan && t.x > 0 && t.x < innerWidth && t.y > 0 && t.y < innerHeight), seharusnya: !!m && no > d.namaDari }
      }, di)
      const ket = `${p.id}, kalimat ${i + 1} (${jenis})`
      if (jenis === 'kitab') { expect(hasil.kitab, `kitab terlihat: ${ket}`).toBe(true); expect(hasil.nama, `nama terlihat utuh: ${ket}`).toBe(hasil.seharusnya ? true : hasil.nama && true) }
      else expect(hasil.nama, `nama hanya di pandangan kitab: ${ket}`).toBeNull()
      if (jenis === 'lembah' || jenis === 'gunung' || jenis === 'tengara') expect(hasil.unta, `unta di luar gambar: ${ket}`).toBe(false)
    }
  }
  expect(masalah).toEqual([])
})
test('cubitan di panel bacaan tidak membuat layar tersangkut membesar', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Cubitan hanya bisa ditiru di Chrome.')
  await masuk(page, 1)
  await page.evaluate(() => (window as any).__toko.setState({ panel: 'baca' }))
  await expect(page.getByRole('dialog')).toBeVisible()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.synthesizePinchGesture', { x: 200, y: 600, scaleFactor: 2, relativeSpeed: 800 })
  expect(await page.evaluate(() => visualViewport!.scale)).toBe(1)
  // Isi panel yang panjang tetap bisa digulir dengan jari.
  await page.getByRole('button', { name: 'Pendamping' }).tap()
  await expect(page.getByRole('button', { name: 'Kembali ke kisah' })).toBeVisible()
  await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 600, yDistance: -250 })
  expect(await page.evaluate(() => document.querySelector('dialog > div')!.scrollTop)).toBeGreaterThan(50)
})
test('layar penuh: Android direbahkan otomatis, iPhone diberi petunjuk memutar HP', async ({ page, browserName }) => {
  await page.addInitScript(() => { if ('lock' in ScreenOrientation.prototype) (ScreenOrientation.prototype as any).lock = (a: string) => { (window as any).__kunci = a; return Promise.resolve() } })
  await page.goto('/')
  const saran = page.getByText('Putar HP ke samping')
  if (browserName === 'chromium') {
    await expect(saran).toHaveCount(0)
    await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
    await expect.poll(() => page.evaluate(() => [!!document.fullscreenElement, (window as any).__kunci])).toEqual([true, 'landscape'])
    await page.getByRole('button', { name: 'Pengaturan' }).tap()
    await page.getByRole('switch', { name: 'Layar penuh' }).tap()
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false)
  } else {
    // WebKit di Mac menyediakan layar penuh, sedangkan iPhone tidak. Yang diuji di sini hanya sarannya.
    await expect(saran).toBeVisible()
    await page.setViewportSize({ width: 734, height: 331 })
    await expect(saran).toHaveCount(0)
  }
})
for (const arah of ['tegak', 'rebah']) test(`tanda pemilik, layar ${arah}: selalu tampak utuh, dan tidak menutupi tombol atau teks apa pun`, async ({ page }) => {
  if (arah === 'rebah') await page.setViewportSize({ width: 734, height: 331 })
  await isiSimpanan(page, 2, 'kecil', 3, false, { analog: true })
  await page.goto('/')
  const periksa = async (di: string) => {
    const tanda = page.getByText('myst-tech.com', { exact: true })
    await expect(tanda, di).toBeInViewport({ ratio: 0.99 })
    expect(await tanda.evaluate((el) => {
      const r = document.createRange()
      r.selectNodeContents(el)
      // Kotak hurufnya sedikit lebih lebar daripada hurufnya sendiri.
      const a = r.getBoundingClientRect(), kena = (b: DOMRect) => b.width > 0 && b.left < a.right - 1.5 && b.right > a.left && b.top < a.bottom && b.bottom > a.top
      return [...document.querySelectorAll('button, a, input, h1, h2, p, svg, .bg-lembar')].filter((b) => b !== el && b.checkVisibility({ opacityProperty: true }) && !b.closest('[aria-hidden]') && kena(b.getBoundingClientRect())).map((b) => b.outerHTML.slice(0, 120))
    }), di).toEqual([])
  }
  const mulai = page.locator('main').getByRole('button', { name: /Lanjutkan dari/ })
  await expect(mulai).toBeEnabled()
  await periksa('judul')
  await mulai.tap()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()
  await periksa('berjalan')
  await page.evaluate(() => (window as any).__toko.setState({ dikerjakan: 2, panel: 'baca' }))
  await expect(page.getByRole('button', { name: 'Lanjutkan perjalanan' })).toBeVisible()
  await periksa('kisah')
})
