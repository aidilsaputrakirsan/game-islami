// Memotret peta tiap babak dari dunia 3D-nya sendiri, dilihat dari atas, lalu menyimpannya ke src/denah.
// Jalankan setelah bentang alam berubah, atau setelah menambah bab di src/data/denah.ts: node scripts/foto-denah.mjs
import { readdir, unlink, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const DIR = new URL('../src/denah/', import.meta.url), LEBAR = 720
const server = await createServer({ mode: 'uji', server: { port: 4396, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const alamat = 'http://127.0.0.1:4396/'
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
const galat = []
async function buka(bab, selesai) {
  const p = await (await browser.newContext({ viewport: { width: 1000, height: 700 } })).newPage()
  p.on('pageerror', (e) => galat.push(String(e)))
  if (bab) await p.addInitScript((s) => localStorage.setItem('jejak-sirah', s), JSON.stringify({ state: { bab, kemajuan: { [bab]: selesai }, suara: false, tingkat: 'kecil', setelan: {} }, version: 2 }))
  await p.goto(alamat)
  await p.waitForFunction(() => window.__dunia)
  return p
}
const awal = await buka()
const daftar = await awal.evaluate(async () => {
  const { DENAH } = await import('/src/data/denah.ts'), { awalBabak, BAB, jumlahBabak } = await import('/src/data/bab.ts')
  /** Bangunan yang jadi di akhir babak difoto dari babak itu juga, bukan dari babak sesudahnya. */
  const akhir = (bab, i) => (i + 1 < jumlahBabak(bab) ? awalBabak(bab, i + 1) : BAB[bab].pos.length) - 1
  return Object.entries(DENAH).flatMap(([bab, b]) => b.flatMap((g, i) => [{ bab: +bab, babak: i, selesai: awalBabak(+bab, i), nama: `${bab}-${i}` }, ...(g.jadi ? [{ bab: +bab, babak: i, selesai: Math.min(g.jadi, akhir(+bab, i)), jadi: true, nama: `${bab}-${i}-jadi` }] : [])]))
})
await awal.close()

const hasil = await Promise.all(daftar.map(async ({ bab, babak, selesai, jadi = false, nama }) => {
  const p = await buka(bab, selesai)
  // Dunianya memakai bentang babak ini, jadi letak tandanya dihitung di halaman yang sama.
  const h = await p.evaluate(async ({ bab, babak, jadi, LEBAR }) => {
    const { DENAH } = await import('/src/data/denah.ts'), { hitungDenah, SUDUT, RASIO } = await import('/src/dunia/denah.ts'), { buatTanah } = await import('/src/dunia/bentang.ts'), T = await import('/node_modules/.vite/deps/three.js')
    const d = window.__dunia, R = d.render, letak = hitungDenah(DENAH[bab][babak].tempat), q = letak.p
    R.setAnimationLoop(null)
    d.aturHalus(true)
    if (jadi) d.tengara.bangun(1, true)
    // Yang bergerak dan yang hanya petunjuk tidak ikut difoto.
    for (const o of [d.unta.grup, d.jejak.mesh, d.warga.grup, d.tujuan, ...d.penanda.map((k) => k.grup)]) o.visible = false
    const V = T.Vector3, lebar = 100 / q[0], tinggi = lebar / RASIO, arah = new V(0, Math.sin(SUDUT), Math.cos(SUDUT)), atas = new V(0, Math.cos(SUDUT), -Math.sin(SUDUT))
    const pusat = new V((50 - q[1]) / q[0], 0, 0).addScaledVector(atas, ((q[4] - 50) * tinggi) / 100)
    const k = new T.OrthographicCamera(-lebar / 2, lebar / 2, tinggi / 2, -tinggi / 2, 1, 900)
    k.up.copy(atas); k.position.copy(pusat).addScaledVector(arah, 330); k.lookAt(pusat); k.updateMatrixWorld()
    // Gunung di kejauhan hanya bagus dilihat dari bawah. Kalau bingkainya melewati tepi tanah, tanahnya diperluas dengan kerapatan yang sama.
    const benda = (nama) => d.adegan.getObjectByName(nama), dalam = tinggi / 2 / Math.sin(SUDUT)
    benda('cakrawala').visible = false
    const z0 = pusat.z + pusat.y / Math.tan(SUDUT)
    if (Math.max(Math.abs(pusat.x) + lebar / 2, Math.abs(z0) + dalam) > 135) benda('tanah').geometry = buatTanah(330, 520).geometry
    // Semua peta memakai cahaya siang yang tinggi dari kiri depan, supaya bayangan gunungnya tidak menutupi jalan.
    d.langit.atur(0.97, pusat, k.position)
    const s = d.langit.surya, tengah = new V(pusat.x, 0, z0), sinar = new V(-0.5, 1, 0.42).normalize()
    s.position.copy(tengah).addScaledVector(sinar, 260); s.target.position.copy(tengah); s.updateMatrixWorld(); s.target.updateMatrixWorld()
    Object.assign(s.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 20, far: 520 }); s.shadow.camera.updateProjectionMatrix()
    s.castShadow = true; s.shadow.mapSize.set(4096, 4096); s.shadow.map?.dispose(); s.shadow.map = null
    d.adegan.traverse((o) => { if (o.isPoints) o.visible = false })
    d.adegan.fog = null
    // Difoto dua kali lebih besar lalu dikecilkan, supaya tepinya halus.
    const L = LEBAR * 2, H = Math.round(L / RASIO), c = document.createElement('canvas')
    R.setPixelRatio(1); R.setSize(L, H, false); R.render(d.adegan, k); R.render(d.adegan, k)
    c.width = LEBAR; c.height = H / 2
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, c.width, c.height)
    return { letak, gambar: c.toDataURL('image/webp', 0.8).split(',')[1] }
  }, { bab, babak, jadi, LEBAR })
  await p.close()
  return { bab, babak, nama, ...h }
}))
await browser.close()
await server.close()
if (galat.length) throw new Error(galat.join('\n'))

const letak = {}
for (const { bab, babak, letak: l } of hasil) (letak[bab] ??= [])[babak] = l
await writeFile(new URL('denah.json', DIR), JSON.stringify(letak) + '\n')
for (const f of await readdir(DIR)) if (f.endsWith('.webp') && !hasil.some((h) => `${h.nama}.webp` === f)) await unlink(new URL(f, DIR))
for (const { nama, gambar } of hasil) {
  const isi = Buffer.from(gambar, 'base64')
  await writeFile(new URL(`${nama}.webp`, DIR), isi)
  console.log(`${nama}.webp ${Math.round(isi.length / 1024)} KB`)
}
