/** Letak di kolam: x ke kanan, z ke arah pemain. */
export type Titik = { x: number; z: number }
/** Pelampung di kolam. Yang pertama tempat perahu berangkat, yang terakhir dermaga tujuannya. */
export const PELAMPUNG: Titik[] = [{ x: -2.7, z: 2.5 }, { x: -3, z: -0.2 }, { x: 0.1, z: 2.9 }, { x: -1.2, z: -2.6 }, { x: 0.2, z: 0.1 }, { x: 2.9, z: 1 }, { x: 2.6, z: -2.6 }]
export const KARANG: (Titik & { r: number })[] = [{ x: -1.4, z: 0.75, r: 0.7 }, { x: 1.5, z: -1.2, r: 0.6 }, { x: 0.7, z: -2.4, r: 0.55 }, { x: 1.2, z: 1.6, r: 0.5 }]
/** Setengah lebar perahu, supaya badannya juga tidak menyentuh batu. */
const PERAHU = 0.32

/** Benar kalau garis lurus antara dua titik terhalang batu. */
export function terhalang(a: Titik, b: Titik) {
  const dx = b.x - a.x, dz = b.z - a.z, p = dx * dx + dz * dz || 1
  return KARANG.some((k) => {
    const t = Math.min(1, Math.max(0, ((k.x - a.x) * dx + (k.z - a.z) * dz) / p))
    return Math.hypot(a.x + dx * t - k.x, a.z + dz * t - k.z) < k.r + PERAHU
  })
}
/** Jalan terpendek ke dermaga: daftar pelampung yang disinggahi, tanpa titik asalnya. */
export function rute(dari: number, ke = PELAMPUNG.length - 1): number[] {
  const asal = new Map([[dari, -1]]), antre = [dari]
  for (let i = antre.shift(); i !== undefined; i = antre.shift()) {
    if (i === ke) { const jalan: number[] = []; for (let n = ke; n !== dari; n = asal.get(n)!) jalan.unshift(n); return jalan }
    PELAMPUNG.forEach((p, n) => { if (!asal.has(n) && !terhalang(PELAMPUNG[i], p)) { asal.set(n, i); antre.push(n) } })
  }
  return []
}
