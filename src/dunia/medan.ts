import { campur, derau, fbm, halus, jepit } from './acak'

/** Diorama Jabal Nur. Bentuk dan ukurannya ilustrasi, bukan peta sebenarnya. */
export const JARI = 84
export const TINGGI = 50
const RUAS = 360
const PUTARAN = 4.6
const AKHIR = 19
/** Bagian awal jalur yang berada di lembah datar. */
const LEMBAH = 0.16

const profil = (r: number) => TINGGI * Math.pow(jepit(1 - r / JARI, 0, 1), 1.3)

type Titik = { x: number; y: number; z: number; s: number; lebar: number }
function titikMentah(k: number) {
  if (k < LEMBAH) {
    const t = k / LEMBAH
    const r = campur(JARI + 46, JARI, t)
    return { r, y: 0, sudut: Math.PI / 2 + 0.1 * Math.sin(t * Math.PI) }
  }
  const v = (k - LEMBAH) / (1 - LEMBAH), r = AKHIR + (JARI - AKHIR) * Math.pow(1 - v, 1.5)
  // Di ujung, jalur berbelok masuk ke tebing supaya pemain datang menghadap mulut gua.
  return { r: r - 6.5 * halus(0.95, 1, v), y: profil(r), sudut: Math.PI / 2 - PUTARAN * (v < 0.95 ? v : 0.95 + (v - 0.95) * 0.4) }
}
export const jalur: Titik[] = []
for (let i = 0, s = 0; i <= RUAS; i++) {
  const { r, y, sudut } = titikMentah(i / RUAS)
  const x = Math.cos(sudut) * r, z = Math.sin(sudut) * r
  const p = jalur[i - 1]
  if (p) s += Math.hypot(x - p.x, z - p.z, y - p.y)
  jalur.push({ x, y, z, s, lebar: 0 })
}
export const PANJANG = jalur[RUAS].s
for (const t of jalur) {
  const u = t.s / PANJANG
  // Lebar di lembah, menyempit di lereng, lalu melebar lagi di pelataran gua.
  t.lebar = campur(11, 2.9, halus(0.12, 0.26, u)) + 1.7 * halus(0.95, 0.99, u)
}

/** Titik di jalur menurut u (0 = awal lembah, 1 = mulut gua). */
export function diJalur(u: number) {
  const s = jepit(u, 0, 1) * PANJANG
  let a = 0, b = RUAS
  while (b - a > 1) { const m = (a + b) >> 1; if (jalur[m].s <= s) a = m; else b = m }
  const p = jalur[a], q = jalur[b], t = (s - p.s) / (q.s - p.s)
  const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz)
  return { x: campur(p.x, q.x, t), y: campur(p.y, q.y, t), z: campur(p.z, q.z, t), lebar: campur(p.lebar, q.lebar, t), ax: dx / d, az: dz / d }
}

export type Dekat = { u: number; d: number; x: number; y: number; z: number; lebar: number }
/** Titik jalur terdekat dari sebuah posisi. */
export function terdekat(x: number, z: number, hasil: Dekat = { u: 0, d: 0, x: 0, y: 0, z: 0, lebar: 0 }): Dekat {
  let min = Infinity
  for (let i = 0; i < RUAS; i++) {
    const p = jalur[i], q = jalur[i + 1]
    const dx = q.x - p.x, dz = q.z - p.z
    const t = jepit(((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz), 0, 1)
    const cx = p.x + dx * t, cz = p.z + dz * t, d2 = (x - cx) ** 2 + (z - cz) ** 2
    if (d2 < min) {
      min = d2
      hasil.x = cx; hasil.z = cz; hasil.y = p.y + (q.y - p.y) * t
      hasil.lebar = p.lebar + (q.lebar - p.lebar) * t; hasil.u = (p.s + (q.s - p.s) * t) / PANJANG
    }
  }
  hasil.d = Math.sqrt(min)
  return hasil
}

function alam(x: number, z: number) {
  const r = Math.hypot(x, z)
  const isi = halus(JARI + 8, JARI - 26, r)
  const rr = r + 10 * fbm(x * 0.028 + 3, z * 0.028) * halus(6, 26, r)
  const tebing = (Math.pow(1 - Math.abs(derau(x * 0.075, z * 0.075)), 2) * 7.5 + (1 - Math.abs(derau(x * 0.21 + 9, z * 0.21))) * 2.4) * isi * halus(3, 16, r)
  const tepi = 9 * Math.pow(halus(JARI + 50, JARI + 90, r), 2) * (1 + fbm(x * 0.03, z * 0.03))
  return profil(rr) + tebing - 2.5 * isi + 0.7 * fbm(x * 0.05, z * 0.05) + tepi
}
const bantu: Dekat = { u: 0, d: 0, x: 0, y: 0, z: 0, lebar: 0 }
export function tinggiDanJalur(x: number, z: number) {
  const n = terdekat(x, z, bantu)
  const w = 1 - halus(n.lebar + 0.6, n.lebar + campur(7.5, 4.6, halus(0.9, 0.98, n.u)), n.d)
  return { y: campur(alam(x, z), n.y, w), d: n.d, lebar: n.lebar, u: n.u }
}
export const tinggi = (x: number, z: number) => tinggiDanJalur(x, z).y

/** Menahan pemain agar tetap di jalur. Posisi di luar batas digeser ke tepi terdekat. */
export function batasi(x: number, z: number) {
  const n = terdekat(x, z, bantu)
  if (n.d <= n.lebar) return { x, z, u: n.u }
  const k = n.lebar / n.d
  return { x: n.x + (x - n.x) * k, z: n.z + (z - n.z) * k, u: n.u }
}

/** Titik di samping jalur. Sisi dalam meter: positif = kanan orang yang mendaki. */
export function diSamping(u: number, sisi: number) {
  const p = diJalur(u)
  return { x: p.x - p.az * sisi, z: p.z + p.ax * sisi }
}
/** Bidang tempat kegiatan. x ke kanan layar, z ke arah kamera, dan tingginya mengikuti tanah. */
export function meja(pusat: { x: number; z: number }, kanan: { x: number; z: number }) {
  const letak = (x: number, z: number) => ({ x: pusat.x + kanan.x * x - kanan.z * z, z: pusat.z + kanan.z * x + kanan.x * z })
  return {
    /** Putaran benda supaya sumbu x-nya sejajar dengan bidang ini. */
    putar: Math.atan2(-kanan.z, kanan.x),
    /** Arah dari bidang ke kamera. */
    dekat: { x: -kanan.z, z: kanan.x },
    letak,
    titik(x: number, z: number, naik = 0): [number, number, number] { const p = letak(x, z); return [p.x, tinggi(p.x, p.z) + naik, p.z] },
  }
}

/** Pusat perkemahan di lembah, tempat kegiatan lima kebaikan. */
export const KEMAH = { u: 0.1, sisi: 7.6, jari: 5.6, ...diSamping(0.1, 7.6) }

/** Letak tujuh pos: u di jalur, dan sisi dalam meter agar tidak menghalangi jalan. */
const LETAK: [number, number][] = [[0.045, -4.5], [0.17, 4.2], [0.52, 2], [1, 0], [0.1, 0.6], [0.035, 5], [0.145, -5]]
export const letakPos = LETAK.map(([u, sisi]) => {
  const { x, z } = diSamping(u, sisi)
  return { u, x, z, y: tinggi(x, z) }
})
