import { bab1 } from './bab1'
import { bab2 } from './bab2'
import { bab3 } from './bab3'

/** Bab yang sudah bisa dimainkan. Tempat 3D-nya didaftarkan dengan nomor yang sama di src/dunia/medan.ts. */
export const BAB = { 1: bab1, 2: bab2, 3: bab3 }
export type NomorBab = keyof typeof BAB
export const DAFTAR_BAB = Object.values(BAB).map((b) => b.nomor as NomorBab)
