import letak from '../denah/denah.json'
import type { NomorBab } from './bab'

/** Gambar kecil di samping nama tempat pada peta. */
export type IkonTempat = 'kabah' | 'sumur' | 'gua' | 'laut' | 'kurma' | 'masjid' | 'rumah' | 'kandang' | 'tenda' | 'kolam' | 'batu' | 'matahari'
export type SisiTempat = 'atas' | 'bawah' | 'serong'
export type Tempat = {
  nama: string
  ikon: IkonTempat
  /** Letaknya di dunia: x, z, dan berapa meter di atas tanah. Kalau tempatnya bernama di medan.ts, cukup sebut namanya dan geserannya. */
  di: [x: number, z: number, naik: number]
  dari?: string
  /** Tulisannya di sebelah mana dari titik itu. serong = di atas, dan ujung kanannya tepat di titik itu. */
  sisi: SisiTempat
  /** Untuk tempat yang berubah di tengah bab: hanya tampil sebelum atau sesudah banyaknya bacaan yang tuntas mencapai angka ini. */
  sebelum?: number
  sejak?: number
}
type Bagian = {
  /** Nama pendek untuk tombol di bawah peta. */
  nama: string
  tempat: Tempat[]
  /** Setelah bacaan sebanyak ini tuntas, dipakai gambar kedua, misalnya karena masjidnya sudah berdiri. */
  jadi?: number
}
const KABAH: Tempat = { nama: "Ka'bah", ikon: 'kabah', di: [-28, 5, 13], sisi: 'atas' }, ZAMZAM: Tempat = { nama: 'Zamzam', ikon: 'sumur', dari: 'zamzam', di: [0, 2.5, 0], sisi: 'bawah' }
/** Rumahnya bukan rumah siapa pun di dalam kisah, jadi namanya selalu "Rumah warga". */
const rumah = (x: number, z: number): Tempat => ({ nama: 'Rumah warga', ikon: 'rumah', di: [x, z, 5], sisi: 'atas' })
/**
 * Peta semua bab, satu bagian per babak. Gambarnya difoto dari dunia 3D-nya sendiri oleh scripts/foto-denah.mjs.
 * Kalau bentang alamnya berubah, jalankan lagi skripnya. tests/denah.test.ts gagal kalau petanya ketinggalan.
 */
export const DENAH: Record<NomorBab, Bagian[]> = {
  1: [
    { nama: 'Rumah-rumah', tempat: [rumah(-33, 22)] },
    { nama: 'Pinggir lembah', tempat: [{ nama: 'Kandang', ikon: 'kandang', dari: 'kandang', di: [18, -3, 0], sisi: 'bawah' }] },
    { nama: 'Jalan sepi', tempat: [rumah(1, 32.4)] },
  ],
  2: [
    { nama: 'Padang gembala', tempat: [{ nama: 'Kandang', ikon: 'kandang', dari: 'kandang', di: [16, 0, 0], sisi: 'bawah' }, { nama: 'Sumur', ikon: 'sumur', dari: 'sumur', di: [0, 0, 3], sisi: 'atas' }] },
    { nama: "Dekat Ka'bah", jadi: 3, tempat: [{ nama: 'Tumpukan batu', ikon: 'batu', di: [-28, 3, 0], sisi: 'atas', sebelum: 3 }, { ...KABAH, sejak: 3 }, ZAMZAM] },
    { nama: 'Padang luas', tempat: [{ nama: 'Tempat istirahat', ikon: 'tenda', dari: 'rehat', di: [0, -3, 3], sisi: 'atas' }] },
  ],
  3: [
    { nama: 'Gua Hira', tempat: [{ nama: 'Gua', ikon: 'gua', di: [-23, -8, 6], sisi: 'serong' }] },
    { nama: 'Lembah', tempat: [{ nama: 'Perkemahan', ikon: 'tenda', dari: 'kemah', di: [14, -8, 0], sisi: 'atas' }] },
  ],
  4: [
    { nama: "Dekat Ka'bah", tempat: [KABAH, ZAMZAM] },
    { nama: 'Kampung', tempat: [{ nama: 'Kolam', ikon: 'kolam', dari: 'kolam', di: [-20, -4, 0], sisi: 'bawah' }] },
    { nama: 'Kebun', tempat: [{ nama: 'Kebun kurma', ikon: 'kurma', dari: 'kebun', di: [6, 11, 0], sisi: 'bawah' }] },
    { nama: 'Lembah malam', tempat: [{ nama: 'Jam matahari', ikon: 'matahari', dari: 'waktu', di: [0, 0, 2], sisi: 'serong' }] },
    { nama: 'Tenda', tempat: [{ nama: 'Tendamu', ikon: 'tenda', dari: 'tenda', di: [0, 0, 3], sisi: 'atas' }] },
  ],
  5: [
    { nama: 'Makkah', tempat: [KABAH, ZAMZAM] },
    { nama: 'Bukit batu', tempat: [{ nama: 'Gua', ikon: 'gua', dari: 'tengara', di: [0, -3, 6], sisi: 'atas' }] },
    { nama: 'Tepi laut', tempat: [{ nama: 'Laut', ikon: 'laut', di: [-55, 0, 0], sisi: 'atas' }] },
    { nama: 'Madinah', jadi: 6, tempat: [
      { nama: 'Jemuran kurma', ikon: 'kurma', dari: 'tengara', di: [5, -10, 0], sisi: 'serong', sebelum: 6 },
      { nama: 'Masjid', ikon: 'masjid', dari: 'tengara', di: [5, -10, 0], sisi: 'serong', sejak: 6 },
      { nama: 'Kebun kurma', ikon: 'kurma', di: [-24, 54, 0], sisi: 'bawah' },
    ] },
  ],
}

/** Angka yang mengubah letak di dunia menjadi letak di gambar peta. */
export type Proyeksi = [number, number, number, number, number]
export type Letak = { p: Proyeksi; kitab: number[][]; tempat: number[][] }
/** Letak tanda di tiap peta, dalam persen lebar dan tinggi gambarnya. Ditulis oleh scripts/foto-denah.mjs. */
export const LETAK = letak as unknown as Record<NomorBab, Letak[]>
export const proyeksikan = (p: Proyeksi, t: { x: number; y: number; z: number }) => [p[0] * t.x + p[1], p[2] * t.y + p[3] * t.z + p[4]]

/**
 * Tulisan "Kamu di sini" ditaruh di atas atau di bawah tandanya, di sisi yang lebih kosong. Kitab lebih penting daripada nama tempat.
 * Semua letaknya dalam persen lebar dan tinggi peta.
 */
export function sisiTulisan([x, y]: number[], kitab: number[][], tempat: { di: number[]; sisi: SisiTempat }[]): 'atas' | 'bawah' {
  const nilai = (arah: number) => {
    const ty = y + arah * 9, tx = x < 25 ? x + 14 : x > 75 ? x - 14 : x
    return kitab.reduce((n, k) => n + (Math.abs(k[0] - tx) < 27 && Math.abs(k[1] - ty) < 8.5 ? 3 : 0), 0)
      + tempat.reduce((n, t) => n + (Math.abs(t.di[0] - (t.sisi === 'serong' ? 18 : 0) - tx) < 38 && Math.abs(t.di[1] + (t.sisi === 'bawah' ? 4 : -4) - ty) < 7.5 ? 1 : 0), 0)
      // Di HP terkecil, tanda dan tulisannya memakan 16% tinggi peta.
      + (ty < 7.5 || ty > 92.5 ? 99 : 0)
  }
  return nilai(1) < nilai(-1) ? 'bawah' : 'atas'
}
