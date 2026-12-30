import * as T from 'three'
import type { GambarHalaman } from '../data/skema'
import { campur, hash } from './acak'

/** Ukuran gambar yang terbentang di dua halaman. Perbandingannya sama dengan kitabnya yang terbuka. */
const L = 648, H = 576, TEPI = 34
type Kuas = CanvasRenderingContext2D
const bidang = (c: Kuas, warna: string | CanvasGradient, titik: [number, number][]) => { c.fillStyle = warna; c.beginPath(); titik.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill() }
const pudar = (c: Kuas, y0: number, y1: number, ...warna: string[]) => { const g = c.createLinearGradient(0, y0, 0, y1); warna.forEach((w, i) => g.addColorStop(i / (warna.length - 1), w)); return g }

/** Langit malam dengan bintang. sampai = tinggi kaki langitnya. */
function langitMalam(c: Kuas, sampai: number, banyak: number) {
  c.fillStyle = pudar(c, 0, sampai, '#0d1440', '#26357a', '#5b6cb0')
  c.fillRect(0, 0, L, H)
  for (let i = 0; i < banyak; i++) {
    const x = hash(i, 1) * L, y = hash(i, 2) * sampai * 0.94, terang = hash(i, 3), r = campur(1, 3.4, terang ** 3)
    c.fillStyle = `rgba(255, ${campur(236, 252, hash(i, 4))}, ${campur(200, 255, hash(i, 5))}, ${campur(0.55, 1, terang)})`
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
    // Bintang yang paling terang diberi sinar kecil ke empat arah.
    if (terang > 0.93) bidang(c, 'rgba(255, 246, 214, 0.9)', Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 4, j = k % 2 ? 2.4 : 11; return [x + Math.sin(a) * j, y + Math.cos(a) * j] }))
  }
}
/** Bukit-bukit di kejauhan. */
const bukit = (c: Kuas, dasar: number, tinggi: number, warna: string, benih: number) => bidang(c, warna, [[0, H], ...Array.from({ length: 41 }, (_, i) => { const x = i / 40; return [x * L, dasar - tinggi * (0.5 + 0.28 * Math.sin(x * 7 + benih) + 0.22 * Math.sin(x * 15.7 + benih * 2.3))] as [number, number] }), [L, H]])

const LUKIS: Record<GambarHalaman, (c: Kuas) => void> = {
  /** Ka'bah di malam hari, tanpa siapa pun. Pintunya tinggi dari tanah, seperti di dunianya. */
  kabah(c) {
    langitMalam(c, 380, 130)
    bukit(c, 400, 120, '#2c376f', 1.2)
    bukit(c, 420, 70, '#222b5a', 3.4)
    c.fillStyle = pudar(c, 400, H, '#6f6a86', '#8d8190')
    c.fillRect(0, 404, L, H)
    // Dinding pintunya di kiri, dan sisi lainnya di kanan. Garis atas dan bawahnya condong ke titik yang sama.
    const muka = (u: number, v: number): [number, number] => [campur(170, 398, u), campur(campur(150, 128, u), campur(446, 474, u), v)], sisi = (u: number, v: number): [number, number] => [campur(398, 506, u), campur(campur(128, 160, u), campur(474, 436, u), v)]
    const kotak = (f: typeof muka, u0: number, v0: number, u1: number, v1: number, w: string) => bidang(c, w, [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)])
    bidang(c, 'rgba(20, 22, 54, 0.4)', [[150, 452], [400, 484], [612, 470], [506, 432]])
    kotak(muka, 0, 0, 1, 1, '#3d3539')
    kotak(sisi, 0, 0, 1, 1, '#292429')
    for (let i = 0; i < 17; i++) kotak(muka, (i + 0.3) / 17, 0.02, (i + 0.62) / 17, 0.78, 'rgba(255, 240, 225, 0.06)')
    for (let i = 0; i < 9; i++) kotak(sisi, (i + 0.3) / 9, 0.02, (i + 0.62) / 9, 0.78, 'rgba(255, 240, 225, 0.045)')
    for (let b = 0; b < 3; b++) for (let i = -1; i < 9; i++) {
      const g = b % 2 ? 0.5 : 0, y0 = 0.785 + b * 0.072, y1 = y0 + 0.064, k = (n: number) => Math.min(1, Math.max(0, n)), w = 0.86 + hash(i + 2, b) * 0.2
      kotak(muka, k((i + g) / 8 + 0.004), y0, k((i + 1 + g) / 8 - 0.004), y1, `rgb(${158 * w}, ${138 * w}, ${122 * w})`)
      if (i < 4) kotak(sisi, k((i + g) / 4 + 0.008), y0, k((i + 1 + g) / 4 - 0.008), y1, `rgb(${112 * w}, ${98 * w}, ${94 * w})`)
    }
    kotak(muka, 0.17, 0.34, 0.37, 0.76, '#b98a4e')
    kotak(muka, 0.19, 0.36, 0.265, 0.75, '#8d6846')
    kotak(muka, 0.275, 0.36, 0.35, 0.75, '#8d6846')
    // Pagar rendah di sisi kanannya.
    for (let i = 0; i < 9; i++) { const x = 512 + i * 11, y = 440 + Math.sin((i / 8) * Math.PI) * 24; c.fillStyle = i % 2 ? '#a79a9c' : '#968a90'; c.fillRect(x, y - 26, 10, 28) }
  },
  /** Pintu batu dengan gelang besar. Hanya ilustrasi, bukan bentuk masjidnya, jadi tidak ada kubah atau lengkungnya. */
  pintu(c) {
    langitMalam(c, 260, 60)
    for (let b = 0; b < 9; b++) for (let i = -1; i < 8; i++) {
      const w = 0.84 + hash(i + 3, b) * 0.22, p = 92, x = i * p + (b % 2 ? p / 2 : 0), y = 96 + b * 54
      c.fillStyle = `rgb(${196 * w}, ${172 * w}, ${142 * w})`
      c.fillRect(x + 2, y + 2, p - 4, 50)
      c.fillStyle = 'rgba(255, 244, 220, 0.16)'
      c.fillRect(x + 2, y + 2, p - 4, 6)
    }
    // Ambang dan kedua tiang batunya.
    const batu = (x: number, y: number, p: number, t: number) => { c.fillStyle = '#6f5b49'; c.fillRect(x - 3, y - 3, p + 6, t + 6); c.fillStyle = '#d9c3a0'; c.fillRect(x, y, p, t); c.fillStyle = 'rgba(255, 250, 232, 0.4)'; c.fillRect(x, y, p, 7) }
    batu(158, 150, 332, 58)
    for (let i = 0; i < 4; i++) { batu(166, 214 + i * 92, 58, 86); batu(424, 214 + i * 92, 58, 86) }
    for (const x of [230, 325]) {
      c.fillStyle = '#4f3524'
      c.fillRect(x, 214, 91, H)
      for (let i = 0; i < 3; i++) { c.fillStyle = ['#8a6140', '#7d573a', '#92683f'][i]; c.fillRect(x + 4 + i * 28.5, 218, 26, H) }
      for (const y of [262, 470]) { c.fillStyle = '#4a4550'; c.fillRect(x + 2, y, 87, 15); c.fillStyle = '#b9b0b0'; for (const k of [12, 44, 76]) { c.beginPath(); c.arc(x + k, y + 7, 3.4, 0, 7); c.fill() } }
    }
    // Gelangnya di daun pintu kanan, tidak tepat di lipatan kitabnya.
    const x = 371, y = 356
    c.fillStyle = '#3b3640'
    c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill()
    c.lineWidth = 15; c.strokeStyle = '#5a3f16'
    c.beginPath(); c.arc(x, y + 40, 36, 0, 7); c.stroke()
    c.lineWidth = 10; c.strokeStyle = '#e3b14e'
    c.beginPath(); c.arc(x, y + 40, 36, 0, 7); c.stroke()
    c.lineWidth = 3; c.strokeStyle = '#fbe3a4'
    c.beginPath(); c.arc(x, y + 40, 38, 3.5, 5.4); c.stroke()
    c.fillStyle = '#e3b14e'
    c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill()
  },
  /** Langit malam biasa. Tidak menggambarkan apa pun dari perjalanan Mi'raj. */
  bintang(c) {
    langitMalam(c, 520, 300)
    // Jalur bintang yang samar, dari kiri bawah ke kanan atas.
    for (let i = 0; i < 420; i++) {
      const t = hash(i, 11), s = (hash(i, 12) + hash(i, 13) + hash(i, 14) - 1.5) * 120, x = t * (L + 160) - 80 + s * 0.45, y = campur(470, 40, t) + s
      c.fillStyle = `rgba(225, 230, 255, ${campur(0.1, 0.5, hash(i, 15))})`
      c.beginPath()
      c.arc(x, y, campur(0.8, 2, hash(i, 16)), 0, 7)
      c.fill()
    }
    bukit(c, 520, 90, '#1d2553', 0.6)
    bukit(c, 556, 60, '#141a40', 2.7)
  },
}

const jadi = new Map<GambarHalaman, T.CanvasTexture>()
/** Lukisan sederhana di halaman kitab. Dilukis saat pertama kali dibutuhkan, lalu dipakai lagi. */
export function lukisHalaman(apa: GambarHalaman) {
  const ada = jadi.get(apa)
  if (ada) return ada
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = L
  k.height = H
  LUKIS[apa](c)
  // Pinggirnya kertas, dengan bingkai emas yang sama seperti halaman lainnya.
  c.fillStyle = '#f3e8ce'
  c.fillRect(0, 0, L, TEPI); c.fillRect(0, H - TEPI, L, TEPI); c.fillRect(0, 0, TEPI, H); c.fillRect(L - TEPI, 0, TEPI, H)
  c.strokeStyle = '#c0914a'
  c.lineWidth = 6
  c.strokeRect(TEPI, TEPI, L - TEPI * 2, H - TEPI * 2)
  c.lineWidth = 2
  c.strokeRect(TEPI - 10, TEPI - 10, L - TEPI * 2 + 20, H - TEPI * 2 + 20)
  // Halamannya melengkung ke dalam di lipatan tengahnya.
  const g = c.createLinearGradient(L / 2 - 46, 0, L / 2 + 46, 0)
  for (const [t, a] of [[0, 0], [0.5, 0.42], [1, 0]]) g.addColorStop(t, `rgba(30, 20, 20, ${a})`)
  c.fillStyle = g
  c.fillRect(L / 2 - 46, 0, 92, H)
  const t = Object.assign(new T.CanvasTexture(k), { colorSpace: T.SRGBColorSpace, anisotropy: 8 })
  jadi.set(apa, t)
  return t
}
