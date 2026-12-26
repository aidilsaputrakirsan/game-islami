/** Pemberat di piring kiri, dan berat tiap keranjang yang tersedia. */
export const SOAL = { kecil: { kiri: [3], keranjang: [1, 1, 1, 1] }, sedang: { kiri: [4, 3], keranjang: [1, 2, 3, 4, 5] }, besar: { kiri: [8, 5], keranjang: [2, 3, 4, 6, 7] } }

/** Mencari keranjang yang jumlah beratnya pas. Kosong kalau tidak ada. */
export function cariPas(berat: number[], butuh: number): number[] | null {
  if (butuh === 0) return []
  for (let i = 0; i < berat.length; i++) {
    if (berat[i] > butuh) continue
    const sisa = cariPas(berat.slice(i + 1), butuh - berat[i])
    if (sisa) return [i, ...sisa.map((n) => n + i + 1)]
  }
  return null
}
