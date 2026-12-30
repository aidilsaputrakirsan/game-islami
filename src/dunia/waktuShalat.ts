import type { IdNarasi } from '../data/narasi'
import { campur, jepit } from './acak'

/**
 * Letak matahari di tiap waktu shalat, dalam derajat dari ufuk timur (kiri). Diringkas dari Shahih Muslim 612 dan 613, dan hanya untuk belajar:
 * Subuh sejak terbit fajar, Zuhur setelah matahari condong, Asar setelah bayangan sepanjang bendanya, Magrib setelah terbenam, Isya setelah cahaya merahnya hilang.
 */
export const WAKTU: { nama: string; sudut: number; id: IdNarasi }[] = [
  { nama: 'Subuh', sudut: -17, id: 'b4-83-subuh' },
  { nama: 'Zuhur', sudut: 97, id: 'b4-84-zuhur' },
  { nama: 'Asar', sudut: 135, id: 'b4-85-asar' },
  { nama: 'Magrib', sudut: 186, id: 'b4-86-magrib' },
  { nama: 'Isya', sudut: 199, id: 'b4-87-isya' },
]
/** Letak matahari sebelum digeser, yaitu ketika masih malam. */
export const AWAL = -25
export const RAD = Math.PI / 180
/** Terang langit menurut letak mataharinya. */
const LANGIT: [number, number][] = [[AWAL, 0.13], [-17, 0.4], [-6, 0.52], [4, 0.62], [22, 0.84], [50, 1], [140, 1], [160, 0.84], [176, 0.64], [186, 0.5], [193, 0.32], [199, 0.16]]
export function terangLangit(sudut: number) {
  const n = LANGIT.findIndex(([s]) => s > sudut), i = n < 0 ? LANGIT.length - 1 : Math.max(1, n), [a, ta] = LANGIT[i - 1], [b, tb] = LANGIT[i]
  return campur(ta, tb, jepit((sudut - a) / (b - a), 0, 1))
}
/** Panjang bayangan dibanding tinggi bendanya. Positif = jatuh ke kanan. Selama mataharinya di bawah ufuk, tidak ada bayangan. */
export const bayangan = (sudut: number) => (sudut <= 0 || sudut >= 180 ? 0 : Math.cos(sudut * RAD) / Math.sin(sudut * RAD))
