import { type Letak, type Proyeksi, proyeksikan, type Tempat } from '../data/denah'
import { cabang, jalur, lapang, letakPos, pelataran, tinggi } from './medan'

/** Peta dilihat dari atas, tetapi agak miring. Tegak lurus, Ka'bah dan rumah hanya kelihatan atapnya. */
export const SUDUT = (55 * Math.PI) / 180
/** Lebar dibagi tinggi gambarnya. */
export const RASIO = 3 / 4
const bulat = (v: number, n: number) => Math.round(v * 10 ** n) / 10 ** n

/** Bingkai peta untuk babak yang sedang aktif: semua jalan, kitab, dan pelatarannya muat, lalu letak kitab dan tempatnya dihitung dengan bingkai itu. */
export function hitungDenah(tempat: Tempat[]): Letak {
  const c = Math.cos(SUDUT), s = Math.sin(SUDUT)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  const muat = (x: number, z: number, r: number, y = tinggi(x, z)) => { const u = y * c - z * s; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, u - r); y1 = Math.max(y1, u + r) }
  for (const t of jalur) muat(t.x, t.z, t.lebar, t.y)
  for (const k of cabang) for (const t of k.titik) muat(t.x, t.z, k.lebar)
  for (const p of pelataran) muat(p.x, p.z, p.jari)
  // Tanda kitab di tepi jalan juga harus utuh, termasuk lingkarannya.
  for (const k of letakPos) muat(k.x, k.z, 9)
  const l = Math.max((x1 - x0) * 1.1, (y1 - y0) * 1.08 * RASIO), t = l / RASIO, a = 100 / l, b = 100 / t
  const p = [a, 50 - ((x0 + x1) / 2) * a, -c * b, s * b, 50 + ((y0 + y1) / 2) * b].map((v) => bulat(v, 6)) as Proyeksi
  const letak = (x: number, z: number, naik = 0) => proyeksikan(p, { x, y: tinggi(x, z) + naik, z }).map((v) => bulat(v, 2))
  return {
    p, kitab: letakPos.map((k) => letak(k.x, k.z)),
    tempat: tempat.map(({ di: [x, z, naik], dari }) => {
      const m = dari ? lapang.find((l) => l.nama === dari)! : { x: 0, z: 0 }
      // Tingginya diukur dari tanah di tempat itu sendiri, bukan dari tanah di titik yang sudah digeser.
      return proyeksikan(p, { x: m.x + x, y: (dari ? tinggi(m.x, m.z) : tinggi(x, z)) + naik, z: m.z + z }).map((v) => bulat(v, 2))
    }),
  }
}
