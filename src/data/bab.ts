import { bab1 } from './bab1'
import { bab2 } from './bab2'
import { bab3 } from './bab3'
import { bab4 } from './bab4'
import { bab5 } from './bab5'
import type { Bab } from './skema'

/** Bab yang sudah bisa dimainkan. Tempat 3D-nya didaftarkan dengan nomor yang sama di src/dunia/medan.ts. */
export const BAB = { 1: bab1, 2: bab2, 3: bab3, 4: bab4, 5: bab5 }
export type NomorBab = keyof typeof BAB
export const DAFTAR_BAB = Object.values(BAB).map((b) => b.nomor as NomorBab)
/** Pos pertama tiap babak. Bab tanpa babak dianggap satu babak yang dimulai dari pos pertama. */
const awalan = (bab: NomorBab) => (BAB[bab] as Bab).babak?.map((b) => b.dari) ?? [0]
export const jumlahBabak = (bab: NomorBab) => awalan(bab).length
export const awalBabak = (bab: NomorBab, babak: number) => awalan(bab)[babak]
/** Babak tempat pemain berada setelah `selesai` pos tuntas. Kalau babnya sudah tamat, ia tetap di babak terakhir. */
export const babakKe = (bab: NomorBab, selesai: number) => awalan(bab).filter((n) => n <= Math.min(selesai, BAB[bab].pos.length - 1)).length - 1
/** Bab tahap 1 yang belum dibuat. Judulnya mengikuti docs/riset-sirah-tahap-1.md. Setelah babnya jadi, hapus dari sini dan daftarkan di BAB. */
export const BAB_NANTI = [
  { nomor: 6, judul: 'Ujian di Madinah' },
  { nomor: 7, judul: 'Dari perjanjian ke kemenangan' },
  { nomor: 8, judul: "Haji Wada'" },
  { nomor: 9, judul: 'Wafatnya Rasulullah ﷺ' },
]
