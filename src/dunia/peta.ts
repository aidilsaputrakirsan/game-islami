import { cabang, diCabang, diJalur, jalur, lapang, luar, pelataran, terdekat } from './medan'

type Titik = { x: number; z: number }
/** Sisi satu petak, dalam meter. */
const PETAK = 1.5
/** Jarak unta dari dinding bangunan yang bisa dikelilingi. */
export const SELA = 1.9
/** Jarak ke sebuah tujuan dari tiap petak, dihitung lewat jalan yang bisa dilalui. */
export type Alir = { x: number; z: number; jauh: Float32Array }

/** Letak sebuah titik terhadap bangunan persegi: x sejajar dinding depannya, z ke arah depannya. */
export function diKotak(l: (typeof lapang)[number], p: Titik) {
  const a = Math.atan2(l.ke![0] - l.x, l.ke![1] - l.z), c = Math.cos(a), s = Math.sin(a), dx = p.x - l.x, dz = p.z - l.z
  return { x: dx * c - dz * s, z: dx * s + dz * c, c, s }
}
/** Mendorong sebuah titik keluar dari bangunan persegi. null = titiknya memang sudah di luar. */
export function keluarKotak(l: (typeof lapang)[number], p: Titik, sela = SELA): Titik | null {
  const { x, z, c, s } = diKotak(l, p), a = l.kotak!.p / 2, b = l.kotak!.l / 2, qx = Math.max(-a, Math.min(a, x)), qz = Math.max(-b, Math.min(b, z)), dx = x - qx, dz = z - qz, d = Math.hypot(dx, dz)
  if (d >= sela) return null
  let nx = qx, nz = qz
  if (d > 1e-6) { nx += (dx / d) * sela; nz += (dz / d) * sela }
  // Titiknya di dalam dinding: dikeluarkan lewat sisi yang paling dekat.
  else if (a - Math.abs(x) < b - Math.abs(z)) nx = (Math.sign(x) || 1) * (a + sela)
  else nz = (Math.sign(z) || 1) * (b + sela)
  return { x: l.x + nx * c + nz * s, z: l.z - nx * s + nz * c }
}
/** Benar kalau titik ini berada di dalam bangunan atau tempat yang tidak bisa ditembus. */
export const terhalang = (x: number, z: number, sela = 0.5) => lapang.some((l) => (l.kotak ? !!keluarKotak(l, { x, z }, sela + SELA - 0.5) : Math.hypot(x - l.x, z - l.z) < l.jari + sela))

/**
 * Peta tempat yang bisa dilalui unta, untuk babak yang jalannya bercabang dan punya pelataran.
 * Dipakai untuk menunjukkan jalan ke kitab, dan untuk berjalan ke tempat yang diketuk pemain.
 */
export class Peta {
  private x0 = Infinity
  private z0 = Infinity
  private n: number
  private m: number
  /** Beratnya melewati tiap petak. 0 = tidak bisa dilalui. Di tepi jalan lebih berat, supaya rutenya memilih tengah jalan. */
  private berat: Float32Array

  constructor() {
    let x1 = -Infinity, z1 = -Infinity
    const muat = (x: number, z: number, r: number) => { this.x0 = Math.min(this.x0, x - r); this.z0 = Math.min(this.z0, z - r); x1 = Math.max(x1, x + r); z1 = Math.max(z1, z + r) }
    for (const t of jalur) muat(t.x, t.z, t.lebar + 2)
    for (const c of cabang) for (const t of c.titik) muat(t.x, t.z, c.lebar + 2)
    for (const p of pelataran) muat(p.x, p.z, p.jari + 2)
    this.n = Math.ceil((x1 - this.x0) / PETAK) + 1
    this.m = Math.ceil((z1 - this.z0) / PETAK) + 1
    this.berat = new Float32Array(this.n * this.m)
    for (let j = 0; j < this.m; j++) for (let i = 0; i < this.n; i++) {
      const { x, z } = this.titik(j * this.n + i), e = luar(x, z)
      if (e > -0.7 || terhalang(x, z)) continue
      this.berat[j * this.n + i] = 1 + 3.2 * Math.max(0, 1 + e / 4.6) + (terhalang(x, z, 2.2) ? 1.2 : 0)
    }
  }
  private titik(k: number): Titik { return { x: this.x0 + (k % this.n) * PETAK, z: this.z0 + Math.floor(k / this.n) * PETAK } }
  /** Petak yang bisa dilalui dan paling dekat dengan sebuah titik. */
  private petak(x: number, z: number) {
    const i0 = Math.round((x - this.x0) / PETAK), j0 = Math.round((z - this.z0) / PETAK)
    for (let r = 0; r < Math.max(this.n, this.m); r++) {
      let min = Infinity, hasil = -1
      for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r || i < 0 || j < 0 || i >= this.n || j >= this.m) continue
        const k = j * this.n + i, t = this.titik(k), d = Math.hypot(t.x - x, t.z - z)
        if (this.berat[k] && d < min) { min = d; hasil = k }
      }
      if (hasil >= 0) return hasil
    }
    return 0
  }
  /** Semua petak yang bisa dilalui, dengan jaraknya ke sebuah tujuan. */
  semua(a: Alir) { return [...a.jauh].flatMap((jauh, k) => (this.berat[k] ? [{ ...this.titik(k), jauh }] : [])) }
  /** Titik yang bisa didatangi unta, paling dekat dengan titik ini. */
  bisa(x: number, z: number): Titik { return luar(x, z) < -0.7 && !terhalang(x, z) ? { x, z } : this.titik(this.petak(x, z)) }
  /** Benar kalau unta bisa berjalan lurus di antara dua titik. */
  lurus(a: Titik, b: Titik) {
    const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.8)
    for (let i = 1; i < n; i++) { const x = a.x + ((b.x - a.x) * i) / n, z = a.z + ((b.z - a.z) * i) / n; if (luar(x, z) > -0.2 || terhalang(x, z, 0.1)) return false }
    return true
  }
  /** Menghitung jarak dari semua petak ke satu tujuan. */
  ke(x: number, z: number): Alir {
    const { n, m, berat } = this, jauh = new Float32Array(n * m).fill(Infinity), awal = this.petak(x, z)
    // Antrean berurut sederhana: petaknya hanya beberapa ribu.
    const isi: number[] = [awal], nilai: number[] = [0]
    const tambah = (k: number, v: number) => { let i = isi.length; isi.push(k); nilai.push(v); while (i) { const p = (i - 1) >> 1; if (nilai[p] <= v) break; isi[i] = isi[p]; nilai[i] = nilai[p]; i = p } isi[i] = k; nilai[i] = v }
    const ambil = () => {
      const k = isi[0], a = isi.pop()!, v = nilai.pop()!
      if (isi.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= isi.length) break; if (c + 1 < isi.length && nilai[c + 1] < nilai[c]) c++; if (nilai[c] >= v) break; isi[i] = isi[c]; nilai[i] = nilai[c]; i = c } isi[i] = a; nilai[i] = v }
      return k
    }
    jauh[awal] = 0
    while (isi.length) {
      const v = nilai[0], k = ambil(), i = k % n, j = (k - i) / n
      if (v > jauh[k]) continue
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj, q = b * n + a
        if ((!di && !dj) || a < 0 || b < 0 || a >= n || b >= m || !berat[q]) continue
        // Tidak memotong sudut bangunan.
        if (di && dj && (!berat[j * n + a] || !berat[b * n + i])) continue
        // Dibulatkan seperti yang tersimpan. Kalau tidak, petaknya disangka sudah punya jalan yang lebih pendek dan terlewat.
        const baru = Math.fround(v + PETAK * (di && dj ? Math.SQRT2 : 1) * berat[q])
        if (baru < jauh[q]) { jauh[q] = baru; tambah(q, baru) }
      }
    }
    return { x, z, jauh }
  }
  /** Rute dari sebuah titik ke tujuannya, petak demi petak, paling jauh `batas` meter. */
  private *rute(a: Alir, p: Titik, batas: number): Generator<Titik & { s: number }> {
    let k = this.petak(p.x, p.z), s = 0
    while (a.jauh[k] > 0 && s < batas) {
      const i = k % this.n, j = (k - i) / this.n
      let b = k
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const x = i + di, z = j + dj, q = z * this.n + x; if (x >= 0 && z >= 0 && x < this.n && z < this.m && a.jauh[q] < a.jauh[b]) b = q }
      if (b === k) return
      s += PETAK * ((b % this.n !== i && Math.floor(b / this.n) !== j) ? Math.SQRT2 : 1)
      k = b
      yield { ...this.titik(k), s }
    }
  }
  /** Titik yang dituju unta sekarang: sejauh-jauhnya di rute, asalkan bisa didatangi lurus. */
  langkah(a: Alir, p: Titik, jauh: number): Titik {
    if (Math.hypot(a.x - p.x, a.z - p.z) <= jauh && this.lurus(p, a)) return a
    let hasil: Titik | null = null
    for (const t of this.rute(a, p, jauh)) { if (hasil && !this.lurus(p, t)) break; hasil = t }
    return hasil ?? a
  }
  /** Panjang rutenya dalam meter. */
  jarak(a: Alir, p: Titik) { let s = 0, akhir = p; for (const t of this.rute(a, p, 1000)) { s = t.s; akhir = t } return s + Math.hypot(a.x - akhir.x, a.z - akhir.z) }
}

/** Jalan-jalan yang melewati sebuah titik: arahnya, dan titik tengah jalannya. Di pertigaan ada lebih dari satu, dan di pelataran tidak ada. */
export function arahJalan(p: Titik): { ax: number; az: number; x: number; z: number; /** Jalan utama, yang melewati semua kitab. */ utama?: true }[] {
  if (pelataran.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < q.jari - 3)) return []
  const n = terdekat(p.x, p.z), hasil = cabang.flatMap((c) => { const q = diCabang(c, p.x, p.z); return q.d < c.lebar + 0.2 ? [q] : [] })
  if (n.d > n.lebar + 0.2) return hasil
  const { ax, az } = diJalur(n.u)
  return [{ ax, az, x: n.x, z: n.z, utama: true }, ...hasil]
}
