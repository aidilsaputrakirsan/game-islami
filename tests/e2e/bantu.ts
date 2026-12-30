import { expect, type Page } from '@playwright/test'
import { awalBabak, BAB, babakKe, type NomorBab } from '../../src/data/bab'
import { ayatMenurutKunci } from '../../src/data/ayat'
import { diJalur, letakPos, letakSinggah, pakaiMedan } from '../../src/dunia/medan'
import type { Setelan } from '../../src/toko'

type Titik = { x: number; y: number; tampak: boolean }
/** Mengumpulkan galat dan permintaan ke luar. Game harus jalan tanpa mengambil apa pun dari situs lain. */
export function awasi(page: Page) {
  const masalah: string[] = []
  page.on('pageerror', (e) => masalah.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') masalah.push(m.text()) })
  page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) masalah.push('permintaan luar: ' + r.url()) })
  return masalah
}
/**
 * Tingkat selain umur 5–7 tahun disembunyikan dari pemain. Uji membukanya lagi, supaya kodenya tetap jalan kalau nanti dipakai.
 * Tombol lanjut menunggu kisahnya habis. Tanpa suara, waktu bacanya dipercepat supaya ujinya tidak ikut menunggu.
 * Analog dimatikan, kecuali uji yang memang memeriksanya, supaya cara bermain dengan ketukan tetap teruji.
 */
export const isiSimpanan = (page: Page, selesai: unknown, tingkat = 'kecil', bab: NomorBab = 3, suara = false, setelan: Partial<Setelan> = { analog: false }) =>
  page.addInitScript(([isi, tingkat, cepat]) => {
    if (cepat) (window as any).__lajuBaca = 12
    if (tingkat !== 'kecil') localStorage.setItem('jejak-sirah:semua-umur', 'ya')
    if (!localStorage.getItem('jejak-sirah')) localStorage.setItem('jejak-sirah', isi)
  }, [JSON.stringify({ state: { bab, kemajuan: { [bab]: selesai }, suara, tingkat, setelan }, version: 2 }), tingkat, suara ? '' : 'ya'])
/** Bab yang sedang dibuka di halaman. */
const babnya = async (page: Page) => BAB[(await page.evaluate(() => (window as any).__toko.getState().bab)) as NomorBab]

/** Satu jari di layar: tetikus di laptop, sentuhan sungguhan di HP. */
export async function jari(page: Page, sentuh: boolean) {
  const cdp = sentuh ? await page.context().newCDPSession(page) : null
  const kirim = (type: string, p?: { x: number; y: number }) => cdp!.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] } as never)
  return {
    async ketuk(p: { x: number; y: number }) {
      if (cdp) { await kirim('touchStart', p); await kirim('touchEnd') } else await page.mouse.click(p.x, p.y)
    },
    async geser(a: { x: number; y: number }, b: { x: number; y: number }) {
      const n = 8, di = (i: number) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n })
      if (cdp) await kirim('touchStart', a)
      else { await page.mouse.move(a.x, a.y); await page.mouse.down() }
      for (let i = 1; i <= n; i++) { if (cdp) await kirim('touchMove', di(i)); else await page.mouse.move(di(i).x, di(i).y); await page.waitForTimeout(16) }
      await page.waitForTimeout(120)
      if (cdp) await kirim('touchEnd')
      else await page.mouse.up()
    },
  }
}
type Jari = Awaited<ReturnType<typeof jari>>

/**
 * Menunggu sebentar sampai beberapa gambar benar-benar tampil. Menunggu waktunya saja tidak cukup:
 * kalau laptop sibuk dan gambarnya macet, kamera yang masih berpindah tampak seperti sudah diam.
 */
export async function jedaGambar(page: Page, ms: number) {
  const gambar = page.evaluate(() => new Promise<void>((usai) => { let sisa = 5; const f = () => { if (--sisa) requestAnimationFrame(f); else usai() }; requestAnimationFrame(f) }))
  await Promise.all([page.waitForTimeout(ms), gambar])
}
const keadaan = (page: Page) => page.evaluate(() => {
  const s = (window as any).__toko.getState(), d = (window as any).__dunia
  return { kegiatan: s.kegiatan as string | null, panel: s.panel as string | null, dekat: s.dekat as boolean, maju: s.maju, petunjuk: d.petunjuk() as { dari: Titik; ke?: Titik } | null }
})
/** Berjalan hanya dengan mengetuk titik yang ditunjuk gambar tangan, sampai kegiatan atau bacaan terbuka. */
export async function jalan(page: Page, j: Jari, detik = 25) {
  for (const batas = Date.now() + detik * 1000; Date.now() < batas; ) {
    // Diulang, karena dunianya bisa berganti di tengah jalan.
    await page.evaluate(() => { (window as any).__dunia.cepat = 3 })
    const k = await keadaan(page)
    if (k.kegiatan || k.panel) return
    if (k.petunjuk?.dari.tampak) await j.ketuk(k.petunjuk.dari)
    await page.waitForTimeout(260)
  }
  throw new Error('Pos berikutnya tidak tercapai: ' + JSON.stringify(await page.evaluate(() => (window as any).__dunia.pos.toArray())))
}
/** Mengantar barang yang sudah di unta ke tujuannya, menyerahkannya kalau perlu, mendengar pesannya sampai selesai, lalu berjalan ke kitabnya. */
export async function antarkan(page: Page, j: Jari, cara: 'ketuk' | 'geser') {
  await jalan(page, j)
  if ((await keadaan(page)).kegiatan === 'kembali') await kerjakan(page, j, cara)
  await keKitab(page, j)
}
/** Setelah kegiatan di tempat singgah: pesannya didengar sampai selesai, lalu untanya berjalan ke kitabnya. */
async function keKitab(page: Page, j: Jari) {
  const lagi = page.getByRole('dialog').getByRole('button', { name: 'Jalan lagi' })
  await expect(lagi, 'pesannya terbuka setelah kegiatannya selesai').toBeVisible({ timeout: 20_000 })
  await expect(lagi, 'naratornya ditunggu sampai selesai').toBeEnabled({ timeout: 45_000 })
  await lagi.click()
  await expect(lagi).toHaveCount(0)
  await jalan(page, j)
}
/** Pesan setelah kegiatan yang tidak mengantar barang: didengar sampai selesai, lalu kisahnya langsung terbuka, atau untanya berjalan dulu ke kitabnya. Di pos lain tidak ada pesannya. */
async function dengarPesan(page: Page, j: Jari) {
  const { pesan, selesai } = await page.evaluate(() => { const { pesan, selesai } = (window as any).__toko.getState(); return { pesan: pesan as boolean, selesai: selesai as number } })
  const singgah = (await babnya(page)).pos[selesai].singgah
  if (!pesan || singgah?.antar) return
  if (singgah) return keKitab(page, j)
  const terus = page.getByRole('dialog').getByRole('button', { name: 'Lanjut', exact: true })
  await expect(terus, 'naratornya ditunggu sampai selesai').toBeEnabled({ timeout: 45_000 })
  await terus.click()
  await expect.poll(() => page.evaluate(() => (window as any).__toko.getState().panel)).toBe('baca')
}
/** Menuntaskan kegiatan dengan mengetuk atau menggeser di tempat yang ditunjuk gambar tangan. */
export async function kerjakan(page: Page, j: Jari, cara: 'ketuk' | 'geser') {
  const dialog = page.getByRole('dialog')
  let lama: Titik | null = null
  // Lima kebaikan butuh sekitar 25 detik di laptop yang sibuk, jadi batasnya dibuat longgar.
  for (const batas = Date.now() + 45_000; Date.now() < batas; ) {
    if (await dialog.isVisible()) return dengarPesan(page, j)
    // Di tempat tujuannya, barangnya masih harus dicocokkan dengan pemiliknya.
    if (await page.evaluate(() => { const s = (window as any).__toko.getState(); return (s.antar && s.kegiatan !== 'kembali') as boolean })) return antarkan(page, j, cara)
    const p = (await keadaan(page)).petunjuk
    // Kamera ditunggu sampai diam, seperti pemain yang melihat dulu sebelum menyentuh.
    const diam = p && lama && Math.hypot(p.dari.x - lama.x, p.dari.y - lama.y) < 6
    lama = p?.dari ?? null
    if (!diam) { await jedaGambar(page, 120); continue }
    if (p) {
      for (const t of [p.dari, p.ke ?? p.dari]) {
        const v = page.viewportSize()!
        expect(t.x > 0 && t.x < v.width && t.y > 60 && t.y < v.height, `titik sentuh harus terlihat: ${JSON.stringify(t)}`).toBe(true)
      }
      if (cara === 'geser' && p.ke) await j.geser(p.dari, p.ke)
      else await j.ketuk(p.dari)
    }
    await jedaGambar(page, 200)
  }
  throw new Error('Kegiatan tidak selesai: ' + JSON.stringify(await keadaan(page)))
}
const tampilanKisah = (page: Page) => page.evaluate(() => { const s = (window as any).__toko.getState(); return s.tingkat === 'kecil' && !s.tanpa3d })
export async function lanjut(page: Page, no: number) {
  const dialog = page.getByRole('dialog'), p = (await babnya(page)).pos[no]
  await expect(dialog.getByRole('heading', { name: p.judul, exact: true })).toBeVisible({ timeout: 12_000 })
  // Di tampilan umur 5–7 tahun rujukannya berupa teks, supaya anak tidak terbawa keluar dari game.
  const rujukan = (await tampilanKisah(page)) ? dialog.getByText(p.kutipan.rujukan.label) : dialog.getByRole('link', { name: p.kutipan.rujukan.label }).first()
  await expect(rujukan, 'rujukan selalu tampil').toBeAttached()
  // Tombolnya menunggu narator selesai. Dengan suara menyala, satu kisah bisa lebih dari setengah menit.
  const tombol = dialog.getByRole('button', { name: /Lanjutkan perjalanan|Selesaikan bab/ })
  await expect(tombol).toBeEnabled({ timeout: 45_000 })
  await tombol.click()
}
export async function jawab(page: Page, no: number) {
  const p = (await babnya(page)).pos[no], t = p.tantangan!, dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: p.judul, exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Jawab tantangan' }).click()
  await expect(dialog.getByText(t.tanya)).toBeVisible()
  if (t.jenis === 'pilih') {
    const opsi = (i: number) => dialog.getByRole('button', { name: t.opsi[i], exact: true })
    await opsi(t.opsi.findIndex((_, i) => !t.benar.includes(i))).click()
    await expect(dialog.getByRole('status')).toContainText('Belum tepat')
    for (const i of t.benar) await opsi(i).click()
  } else {
    const butir = (k: string) => dialog.getByRole('button').filter({ hasText: t.arab ? ayatMenurutKunci.get(k)!.arti : k })
    await butir(t.urutan[t.urutan.length - 1]).click()
    await expect(dialog.getByRole('status')).toContainText(t.arab ? 'Bukan ayat berikutnya' : 'lebih dulu')
    for (const k of t.urutan) await butir(k).click()
  }
  await expect(dialog.getByRole('status')).toContainText('Benar.')
  await dialog.getByRole('button', { name: /Lanjutkan perjalanan|Selesaikan bab/ }).click()
}
/** Menunggu sampai dunia yang tampil adalah babak tempat pos ke-`no` berada, dan layarnya sudah terbuka. Mengembalikan nomor pos itu di dalam babaknya. */
export async function tungguBabak(page: Page, no: number) {
  const bab = (await babnya(page)).nomor as NomorBab, babak = babakKe(bab, no), awal = awalBabak(bab, babak)
  await expect.poll(() => page.evaluate(() => { const s = (window as any).__toko.getState(), d = (window as any).__dunia; return { pindah: s.pindah, awal: d.awal, pos: d.awal + d.selesai } }), { timeout: 20_000, message: `dunia untuk pos ke-${no + 1}` }).toEqual({ pindah: null, awal, pos: no })
  pakaiMedan(bab, babak)
  return no - awal
}
/** Memindahkan permainan langsung ke pos ke-`no`, termasuk ke babaknya, tanpa melewati layar pergantian babak. */
export async function lompat(page: Page, no: number, lain: Record<string, unknown> = {}) {
  const babak = babakKe((await babnya(page)).nomor as NomorBab, no)
  await page.evaluate(([isi]) => (window as any).__toko.setState(isi), [{ selesai: no, babak, pindah: null, ...lain }])
  const di = await tungguBabak(page, no)
  if (lain.dikerjakan === no) await sudahSinggah(page, no)
  return di
}
/** Menganggap kegiatan sebelum kitab sudah tuntas, jadi yang dituju berikutnya kitabnya sendiri. Tidak berpengaruh di pos lain. */
export async function sudahSinggah(page: Page, no: number) {
  if (!(await babnya(page)).pos[no].singgah) return
  await page.evaluate((no) => {
    const d = (window as any).__dunia
    if (d.kegiatan) d.akhiriKegiatan(false)
    d.beres = d.selesai + 1
    d.setelIsi()
    // Sama seperti setelah airnya diturunkan: untanya tidak lagi dianggap berada di tempat tujuannya, lalu menghadap ke kitab.
    d.batalDi = null
    d.aturDekat(false)
    d.hadapTujuan()
    ;(window as any).__toko.setState({ kegiatan: null, dekat: false, dikerjakan: no })
  }, no)
  // Tombol yang dilepas selama kegiatan baru terbaca di gambar berikutnya.
  await jedaGambar(page, 100)
}
/** Meletakkan unta beberapa meter dari rehal, lalu membiarkannya sampai sendiri. Kalau kegiatannya dikerjakan sebelum kitab, untanya diletakkan di tempat kegiatan itu. */
export async function dekati(page: Page, no: number) {
  // Babaknya dipasang dulu, karena letakPos diganti isinya oleh pakaiMedan.
  const di = await tungguBabak(page, no)
  const singgah = !!(await babnya(page)).pos[no].singgah && (await page.evaluate(() => (window as any).__toko.getState().dikerjakan)) !== no
  const p = singgah ? letakSinggah[0] : letakPos[di], q = diJalur(p.u === 1 ? 0.975 : p.u), d = Math.hypot(q.x - p.x, q.z - p.z) || 1
  await page.evaluate(([x, z]) => { const g = (window as any).__dunia; g.pos.x = x; g.pos.z = z }, [p.x + ((q.x - p.x) / d) * 2.6, p.z + ((q.z - p.z) / d) * 2.6])
}
/** Titik di layar tempat sebuah barang berada, dicari menurut jenisnya, setelah kamera diam. */
export async function letakBarang(page: Page, jenis: string, keadaan?: 'diam' | 'jadi'): Promise<Titik> {
  const letak = () => page.evaluate(([jenis, keadaan]) => {
    const d = (window as any).__dunia, p = d.kegiatan.barang.semua.find((b: any) => b.jenis === jenis && (!keadaan || b.keadaan === keadaan)).o.position
    return d.keLayar(p.clone().setY(p.y + 0.3)) as Titik
  }, [jenis, keadaan])
  let lama = await letak()
  for (let i = 0; i < 40; i++) {
    await jedaGambar(page, 150)
    const kini = await letak(), diam = Math.hypot(kini.x - lama.x, kini.y - lama.y) < 1
    lama = kini
    if (diam) break
  }
  return lama
}

/** Kamera tidak pernah berada di dalam bangunan. Dicek terus selama unta berjalan. */
const kameraDiLuar = (page: Page) => page.evaluate(() => {
  const w = window as any, d = w.__dunia
  w.__masuk = 0
  w.__jaga = setInterval(() => { const k = d.kamera.position; if (d.dalamBangunan(k.x, k.z, k.y)) w.__masuk++ }, 50)
})
const kameraMasuk = (page: Page) => page.evaluate(() => { clearInterval((window as any).__jaga); return (window as any).__masuk as number })
/** Dari awal sampai tiap kitab, hanya dengan menahan panah atas. Kameranya tidak boleh masuk ke bangunan di sepanjang jalan. */
export async function dorongLurus(page: Page, bab: NomorBab, daftar: number[], tunggang: boolean) {
  const masalah = awasi(page)
  await isiSimpanan(page, 0, 'kecil', bab, false, { analog: true, tunggang })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).click()
  for (const no of daftar) {
    await lompat(page, no, { dekat: false, kegiatan: null, panel: null })
    // Mulai dari kitab sebelumnya, seperti pemain yang baru menyelesaikan kisahnya.
    await page.evaluate((no) => { const d = (window as any).__dunia; d.mulaiDari(no); d.cepat = 2 }, no)
    await kameraDiLuar(page)
    await page.keyboard.down('ArrowUp')
    await expect.poll(() => page.evaluate(() => (window as any).__dunia.dekat as boolean), { timeout: 20_000, message: `kitab ${no + 1}` }).toBe(true)
    await page.keyboard.up('ArrowUp')
    expect(await kameraMasuk(page)).toBe(0)
    if (!BAB[bab].pos[no].singgah || (await page.evaluate(() => (window as any).__toko.getState().dikerjakan)) === no) continue
    // Yang baru dicapai tempat singgahnya. Setelah kegiatannya tuntas, kitabnya juga harus bisa dicapai.
    await sudahSinggah(page, no)
    await kameraDiLuar(page)
    await page.keyboard.down('ArrowUp')
    await expect.poll(() => page.evaluate(() => (window as any).__dunia.dekat as boolean), { timeout: 20_000, message: `kitab ${no + 1} setelah singgah` }).toBe(true)
    await page.keyboard.up('ArrowUp')
    expect(await kameraMasuk(page)).toBe(0)
  }
  expect(masalah).toEqual([])
}
/** Mengelilingi sebuah tempat satu putaran penuh dengan analog, sejauh `sisi` meter dari tengahnya. */
export async function kelilingi(page: Page, pusat: { x: number; z: number }, sisi: number) {
  await kameraDiLuar(page)
  const hasil = await page.evaluate(async ({ pusat, sisi }) => {
    const d = (window as any).__dunia, t = (window as any).__toko, ada = new Set<string>(), letak = () => ({ a: Math.atan2(d.pos.x - pusat.x, d.pos.z - pusat.z), r: Math.hypot(d.pos.x - pusat.x, d.pos.z - pusat.z) })
    d.cepat = 2
    d.pos.x = pusat.x + sisi; d.pos.z = pusat.z
    let lama = letak().a, putar = 0, dekat = 99
    for (const t0 = performance.now(); performance.now() - t0 < 20_000 && Math.abs(putar) < Math.PI * 2; ) {
      const { a, r } = letak()
      putar += Math.atan2(Math.sin(a - lama), Math.cos(a - lama)); lama = a; dekat = Math.min(dekat, r)
      // Berjalan menyamping dari tengahnya, sedikit mendekat kalau terlalu jauh.
      const mau = a - Math.PI / 2 - Math.max(-0.5, Math.min(0.5, (r - sisi) * 0.12)), layar = d.edar.sudut + Math.PI - mau
      d.geserTuas({ x: Math.sin(layar), y: Math.cos(layar) })
      if (t.getState().dekatLihat) ada.add(t.getState().dekatLihat)
      await new Promise((r) => setTimeout(r, 40))
    }
    d.geserTuas(null)
    return { putar: Math.abs(putar), dekat, ada: [...ada].sort() }
  }, { pusat, sisi })
  return { ...hasil, kameraMasuk: await kameraMasuk(page) }
}
