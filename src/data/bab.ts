import { bab1 } from './bab1'
import { bab2 } from './bab2'
import { bab3 } from './bab3'
import { bab4 } from './bab4'
import { bab5 } from './bab5'

/** Bab yang sudah bisa dimainkan. Tempat 3D-nya didaftarkan dengan nomor yang sama di src/dunia/medan.ts. */
export const BAB = { 1: bab1, 2: bab2, 3: bab3, 4: bab4, 5: bab5 }
export type NomorBab = keyof typeof BAB
export const DAFTAR_BAB = Object.values(BAB).map((b) => b.nomor as NomorBab)
/** Bab tahap 1 yang belum dibuat. Judulnya mengikuti docs/riset-sirah-tahap-1.md. Setelah babnya jadi, hapus dari sini dan daftarkan di BAB. */
export const BAB_NANTI = [
  { nomor: 6, judul: 'Ujian di Madinah' },
  { nomor: 7, judul: 'Dari perjanjian ke kemenangan' },
  { nomor: 8, judul: "Haji Wada'" },
  { nomor: 9, judul: 'Wafatnya Rasulullah ﷺ' },
]
