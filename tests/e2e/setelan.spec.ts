import { expect, type Page, test } from '@playwright/test'
import { BAB } from '../../src/data/bab'
import { awasi, isiSimpanan } from './bantu'

const isi = (page: Page) => page.evaluate(() => { const s = (window as any).__toko.getState(); return { suara: s.suara, ...s.setelan } as Record<string, unknown> })
const gerigi = (page: Page) => page.getByRole('button', { name: 'Pengaturan' })

test('pengaturan dibuka sekali tekan, langsung berlaku, dan tetap tersimpan', async ({ page }) => {
  const masalah = awasi(page)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Mulai perjalanan' })).toBeEnabled()
  // Di HP, analog menyala sejak awal untuk semua umur.
  expect(await isi(page)).toEqual({ suara: true, narator: 10, alam: 10, analog: true, sisi: 'kiri', ukuran: 'sedang', hemat: false, halus: true, getar: true, tunggang: false })
  await gerigi(page).tap()
  const dialog = page.getByRole('dialog', { name: 'Pengaturan' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('slider', { name: 'Angin dan ketukan' }).fill('3')
  await dialog.getByText('Kanan', { exact: true }).tap()
  await dialog.getByText('Besar', { exact: true }).tap()
  await dialog.getByRole('switch', { name: 'Hemat baterai' }).tap()
  await dialog.getByRole('button', { name: 'Tutup' }).tap()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Mulai perjalanan' })).toBeEnabled()
  expect(await isi(page)).toMatchObject({ alam: 3, sisi: 'kanan', ukuran: 'besar', hemat: true })
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await expect(page.locator('#analog')).toBeVisible()
  const k = (await page.locator('#analog').boundingBox())!
  expect(k.x).toBeGreaterThan(page.viewportSize()!.width / 2)
  await expect.poll(() => page.evaluate(() => { const d = (window as any).__dunia; return [d.rasio, d.langit.surya.castShadow] })).toEqual([1, false])

  // Dari dalam permainan juga sekali tekan.
  await gerigi(page).tap()
  await dialog.getByRole('switch', { name: 'Analog dan tombol aksi' }).tap()
  await expect(dialog.getByText('Letak analog')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Tutup' }).tap()
  await expect(page.locator('#analog')).toHaveCount(0)
  await gerigi(page).tap()
  await dialog.getByRole('button', { name: 'Kembalikan pengaturan awal' }).tap()
  expect(await isi(page)).toEqual({ suara: true, narator: 10, alam: 10, analog: true, sisi: 'kiri', ukuran: 'sedang', hemat: false, halus: true, getar: true, tunggang: false })
  await expect.poll(() => page.evaluate(() => (window as any).__dunia.langit.surya.castShadow)).toBe(true)
  expect(masalah).toEqual([])
})
test('volume narator berlaku untuk rekaman, dan contohnya terdengar saat digeser', async ({ page }) => {
  await page.addInitScript(() => {
    const G = window.GainNode
    ;(window as any).__pintu = []
    window.GainNode = class extends G { constructor(c: BaseAudioContext, o?: GainOptions) { super(c, o); (window as any).__pintu.push(this) } }
  })
  await isiSimpanan(page, 0, 'kecil', 3, true, { narator: 5 })
  await page.goto('/')
  await gerigi(page).tap()
  await page.getByRole('slider', { name: 'Narator' }).press('ArrowLeft')
  await expect.poll(() => page.evaluate(() => ((window as any).__suara ?? []) as string[])).toContain('mulai 03-bagus')
  // Volume 4 dari 10 = 0,16, karena dikuadratkan.
  await expect.poll(() => page.evaluate(() => (window as any).__pintu.some((g: GainNode) => Math.abs(g.gain.value - 0.16) < 0.005))).toBe(true)
  await page.getByRole('switch', { name: 'Nyalakan suara' }).tap()
  await expect(page.getByRole('slider', { name: 'Narator' })).toBeDisabled()
})
test('simpanan pengaturan yang rusak diganti nilai bawaan', async ({ page }) => {
  await isiSimpanan(page, 1, 'kecil', 3, false, { narator: 99, alam: '7', sisi: 'atas', ukuran: null, hemat: 'ya', analog: false } as never)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Lanjutkan dari bacaan 2' })).toBeVisible()
  expect(await isi(page)).toEqual({ suara: false, narator: 10, alam: 10, analog: false, sisi: 'kiri', ukuran: 'sedang', hemat: false, halus: true, getar: true, tunggang: false })
})
test('gambar lebih halus dipakai di semua babak, dan benar-benar mati saat dimatikan', async ({ page }) => {
  const masalah = awasi(page)
  await isiSimpanan(page, 0, 'kecil', 5)
  await page.goto('/')
  /** Isi yang sedang dipakai di dunianya: bahan bertekstur, langit, dan debu. */
  const pakai = () => page.evaluate(() => {
    const d = (window as any).__dunia, bahan = new Set<any>()
    let debu = false, langit = false
    d.adegan.traverse((o: any) => {
      if (o.material?.userData?.tekstur) bahan.add(o.material)
      if (o.isPoints && o.geometry.attributes.ukuran) debu ||= o.visible
      if (o.material?.uniforms?.cakram) langit = 'HALUS' in (o.material.defines ?? {})
    })
    const nyala = [...bahan].filter((m) => 'HALUS' in (m.defines ?? {})).length
    return { tekstur: nyala === 0 ? 'mati' : nyala === bahan.size ? 'nyala' : 'sebagian', debu, langit }
  })
  const nyala = { tekstur: 'nyala', debu: true, langit: true }, mati = { tekstur: 'mati', debu: false, langit: false }
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await expect.poll(pakai).toEqual(nyala)
  // Debunya digambar sebelum tulisan nama beliau ﷺ, jadi tidak pernah menutupinya.
  expect(await page.evaluate(() => { let n = 9; (window as any).__dunia.adegan.traverse((o: any) => { if (o.isPoints && o.geometry.attributes.ukuran) n = o.renderOrder }); return n })).toBeLessThan(0)

  await gerigi(page).tap()
  const sakelar = page.getByRole('switch', { name: 'Gambar lebih halus' })
  await sakelar.tap()
  await expect.poll(pakai).toEqual(mati)
  await sakelar.tap()
  await expect.poll(pakai).toEqual(nyala)
  await page.getByRole('switch', { name: 'Hemat baterai' }).tap()
  await expect.poll(pakai).toEqual(mati)
  await expect(page.getByText('Tidak dipakai selama hemat baterai menyala.')).toBeVisible()
  await page.getByRole('switch', { name: 'Hemat baterai' }).tap()
  await expect.poll(pakai).toEqual(nyala)

  // Di HP yang tidak kuat, gambarnya mati sendiri setelah ketajamannya dikurangi, sebelum bayangannya hilang. Di sini tiap gambar sengaja dibuat berat.
  await page.evaluate(() => {
    const d = (window as any).__dunia, asli = d.render.render.bind(d.render)
    d.rasio = 1
    d.beban = 60
    d.render.render = (...a: unknown[]) => { const t = performance.now(); while (performance.now() - t < d.beban); asli(...a) }
  })
  await expect.poll(pakai, { timeout: 25_000 }).toEqual(mati)
  expect(await page.evaluate(() => { const d = (window as any).__dunia; d.beban = 0; return [d.rasio, d.langit.surya.castShadow] })).toEqual([1, true])
  // Pengaturannya mengatakan yang sebenarnya. Kalau pemain menyalakannya lagi, gambarnya dicoba lagi dari awal.
  await expect(page.getByText('Sedang berhenti sendiri karena gamenya tersendat.')).toBeVisible()
  await sakelar.tap()
  await sakelar.tap()
  await expect.poll(pakai).toEqual(nyala)
  await expect(page.getByText('Sedang berhenti sendiri')).toHaveCount(0)

  // Semua babak di semua bab.
  for (const [bab, { babak }] of Object.entries(BAB)) for (const { dari } of babak ?? []) {
    await page.evaluate(([bab, dari]) => { const t = (window as any).__toko; t.setState({ kemajuan: { [bab]: dari } }); t.getState().pilihBab(bab) }, [+bab, dari])
    await expect.poll(() => page.evaluate(() => { const d = (window as any).__dunia; return [(window as any).__toko.getState().bab, d.awal] })).toEqual([+bab, dari])
    await expect.poll(pakai, `Bab ${bab} mulai bacaan ${dari + 1}`).toEqual(nyala)
  }
  expect(masalah).toEqual([])
})
test('HP yang membatasi 30 gambar per detik tetap mendapat gambar halus dan ketajaman penuh', async ({ page }) => {
  // iPhone dalam Mode Daya Rendah melewatkan setiap gambar kedua, seringan apa pun gamenya.
  await page.addInitScript(() => {
    const asli = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => asli(() => asli(f))
  })
  await isiSimpanan(page, 0, 'kecil', 5)
  await page.goto('/?ukur')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  const keadaan = () => page.evaluate(() => { const d = (window as any).__dunia; return { halus: d.halusNyala, penuh: d.rasio === d.rasioPenuh, bayangan: d.langit.surya.castShadow, kewalahan: (window as any).__toko.getState().kewalahan } })
  const baik = { halus: true, penuh: true, bayangan: true, kewalahan: false }
  await expect(page.getByText(/HP membatasi ke \d+ gambar\/detik/)).toBeVisible({ timeout: 25_000 })
  expect(await keadaan()).toEqual(baik)
  // Babak berikutnya sudah tahu, dan kualitasnya tetap.
  await page.evaluate(() => { const t = (window as any).__toko; t.setState({ kemajuan: { 1: 0 } }); t.getState().pilihBab(1) })
  await page.waitForTimeout(8_000)
  expect(await keadaan()).toEqual(baik)
})
test('debu dan awan diam kalau perangkatnya meminta gerakan dikurangi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await isiSimpanan(page, 0, 'kecil', 5)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await page.waitForTimeout(600)
  expect(await page.evaluate(() => {
    const d = (window as any).__dunia
    let debu = true
    d.adegan.traverse((o: any) => { if (o.isPoints && o.geometry.attributes.ukuran) debu = o.visible })
    return { debu, jam: d.langit.seragam.jam.value }
  })).toEqual({ debu: false, jam: 0 })
})
test('catatan kelancaran hanya tampil kalau diminta lewat alamatnya', async ({ page }) => {
  await isiSimpanan(page, 0, 'kecil', 5)
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai perjalanan' }).tap()
  await page.waitForTimeout(2500)
  await expect(page.getByText('gambar/detik')).toHaveCount(0)
  await page.goto('/?ukur')
  await expect(page.getByText(/^\d+ gambar\/detik.*halus nyala/s)).toBeVisible({ timeout: 10_000 })
})
