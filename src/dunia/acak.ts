/** Angka acak yang selalu sama untuk masukan yang sama, supaya medan tidak berubah tiap dimuat. */
export function hash(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function pengacak(benih: number) {
  let i = 0
  return () => hash(benih, i++)
}
const lembut = (t: number) => t * t * (3 - 2 * t)
/** Derau halus dua dimensi, hasilnya -1 sampai 1. */
export function derau(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const u = lembut(x - xi), v = lembut(y - yi)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1
}
export const fbm = (x: number, y: number) => derau(x, y) * 0.55 + derau(x * 2.1 + 7, y * 2.1 - 3) * 0.3 + derau(x * 4.3 - 11, y * 4.3 + 5) * 0.15
export const jepit = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const campur = (a: number, b: number, t: number) => a + (b - a) * t
export const halus = (a: number, b: number, v: number) => lembut(jepit((v - a) / (b - a), 0, 1))
