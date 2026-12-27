import * as T from 'three'
import { campur, halus, jepit, pengacak } from './acak'

/**
 * Warga biasa di sekitar Makkah. Wajahnya polos: tanpa mata, hidung, mulut, dan janggut.
 * Tidak ada yang mewakili tokoh sejarah. Rasulullah ﷺ, para nabi, malaikat, keluarga beliau, dan sahabat tidak digambarkan.
 *
 * Bentuk pakaiannya mengikuti yang disebut di hadits shahih: gamis dan serban (Bukhari 1542), kain bergaris dari Yaman (Bukhari 5813),
 * kerudung (Bukhari 4758), dan sandal bertali (Bukhari 5857). Warna dan potongannya ilustrasi.
 */
export type Busana = {
  /** gamis = gamis dan serban, rida = sarung dan selendang bergaris, gembala = gamis pendek, jubah, dan kain kepala, jilbab = kerudung panjang. */
  jenis: 'gamis' | 'rida' | 'gembala' | 'jilbab'
  /** Warna pakaian utama, lapisan luarnya, dan penutup kepalanya. */
  kain: string
  lapis: string
  kepala: string
  kulit: string
}
/** diam = berdiri santai, bicara dan simak = bercakap-cakap, sapa = melambai, kerja = tangannya sibuk, tunjuk = mempersilakan ke samping. */
export type Gaya = 'diam' | 'bicara' | 'simak' | 'sapa' | 'kerja' | 'tunjuk'

/** Semua orang memakai satu bahan, jadi memudarkannya cukup sekali. Pudarnya berupa butiran, supaya lapisan bajunya tidak tembus pandang. */
export const bahanOrang = () => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide, alphaHash: true })

const SANDAL = '#6b4226', RAMBUT = '#2b211c', SABUK = '#5b3a24'
/** Urutan tulang. Kiri = x positif, karena orangnya menghadap +z. */
const PANGGUL = 0, BADAN = 1, KEPALA = 2, LENGAN = [3, 5], KAKI = [7, 9]
const SENDI: [induk: number, x: number, y: number, z: number][] = [
  [-1, 0, 0.92, 0], [0, 0, 1, 0], [1, 0, 1.47, 0],
  [1, 0.19, 1.37, 0], [3, 0.245, 1.1, 0], [1, -0.19, 1.37, 0], [5, -0.245, 1.1, 0],
  [0, 0.1, 0.9, 0], [7, 0.1, 0.49, 0], [0, -0.1, 0.9, 0], [9, -0.1, 0.49, 0],
]
/** Tinggi panggul saat duduk bersila. Tubuh bagian atasnya sama, hanya diturunkan. */
const DUDUK = 0.78

/** Irisan baju dari atas ke bawah: [x, y, z, lebar, tebal depan, tebal belakang]. */
type Iris = [x: number, y: number, z: number, w: number, depan: number, belakang: number]
type Bobot = (x: number, y: number, z: number) => [tulang: number, bobot: number][]
const kaku = (t: number): Bobot => () => [[t, 1]]

class Jahitan {
  private pos: number[] = []
  private warna: number[] = []
  private tulang: number[] = []
  private bobot: number[] = []
  private c = new T.Color()
  private segi(titik: number[][], warna: string, bobot: Bobot) {
    this.c.set(warna)
    for (const [x, y, z] of titik) {
      this.pos.push(x, y, z)
      this.warna.push(this.c.r, this.c.g, this.c.b)
      const b = bobot(x, y, z).filter(([, w]) => w > 0.001).slice(0, 4), jumlah = b.reduce((n, [, w]) => n + w, 0)
      for (let i = 0; i < 4; i++) { this.tulang.push(b[i]?.[0] ?? 0); this.bobot.push((b[i]?.[1] ?? 0) / jumlah) }
    }
  }
  /** Tabung kain. warna menerima baris dan ruas kelilingnya. Ruas 0 di sisi kiri badan, seperempat pertama di depan. null = dibiarkan terbuka. */
  tabung(iris: Iris[], n: number, warna: (baris: number, ruas: number) => string | null, bobot: Bobot, tutup = [false, false]) {
    const titik = (r: Iris, k: number) => { const s = (k / n) * Math.PI * 2, d = Math.sin(s); return [r[0] + Math.cos(s) * r[3], r[1], r[2] + d * (d > 0 ? r[4] : r[5])] }
    for (let i = 0; i + 1 < iris.length; i++) for (let k = 0; k < n; k++) {
      const w = warna(i, k)
      if (!w) continue
      const a = titik(iris[i], k), b = titik(iris[i], k + 1), c = titik(iris[i + 1], k), d = titik(iris[i + 1], k + 1)
      this.segi((i + k) % 2 ? [a, b, c, b, d, c] : [a, b, d, a, d, c], w, bobot)
    }
    for (const [ada, i] of [[tutup[0], 0], [tutup[1], iris.length - 1]] as const) {
      if (!ada) continue
      const r = iris[i], pusat = [r[0], r[1], r[2]], baris = Math.min(i, iris.length - 2)
      for (let k = 0; k < n; k++) this.segi(i ? [pusat, titik(r, k), titik(r, k + 1)] : [pusat, titik(r, k + 1), titik(r, k)], warna(baris, k) ?? '#000', bobot)
    }
  }
  /** Bentuk jadi, misalnya lilitan serban atau sol sandal. */
  tempel(geo: T.BufferGeometry, warna: string, bobot: Bobot) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position
    this.segi(Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]), warna, bobot)
  }
  jadi(tulang: T.Bone[], bahan: T.Material) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.warna, 3))
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.tulang, 4))
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(this.bobot, 4))
    geo.computeVertexNormals()
    const mesh = new T.SkinnedMesh(geo, bahan)
    mesh.bind(new T.Skeleton(tulang))
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.5)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}

const gelapkan = (warna: string, k: number) => '#' + new T.Color(warna).multiplyScalar(k).getHexString()
/** Badan mengikuti punggung di atas pinggang, dan kedua paha di bawahnya, jadi gamisnya ikut melangkah. */
const ikutBadan: Bobot = (x, y) => {
  if (y > 1.02) return [[BADAN, 1]]
  if (y > 0.9) { const t = (y - 0.9) / 0.12; return [[BADAN, t], [PANGGUL, 1 - t]] }
  const turun = jepit((0.9 - y) / 0.55, 0, 1), kiri = halus(-0.15, 0.15, x), ikut = turun * 0.85, betis = halus(0.55, 0.2, y) * 0.45
  return [[KAKI[0], ikut * kiri * (1 - betis)], [KAKI[1], ikut * (1 - kiri) * (1 - betis)], [KAKI[0] + 1, ikut * kiri * betis], [KAKI[1] + 1, ikut * (1 - kiri) * betis], [PANGGUL, 1 - ikut]].sort((a, b) => b[1] - a[1]) as [number, number][]
}
const ikutLengan = (i: number): Bobot => (_, y) => { const t = halus(1.17, 1.03, y); return [[LENGAN[i], 1 - t], [LENGAN[i] + 1, t]] }
/** Kerudung panjang mengikuti kepala di atas, bahu di tengah, dan sedikit ikut terangkat bersama lengannya. */
const ikutKerudung: Bobot = (x, y) => {
  if (y > 1.4) { const t = halus(1.4, 1.52, y); return [[KEPALA, t], [BADAN, 1 - t]] }
  if (y < 0.95) return ikutBadan(x, y, 0)
  const l = halus(0.14, 0.3, Math.abs(x)) * 0.55 * halus(0.95, 1.1, y)
  return [[BADAN, 1 - l], [LENGAN[x > 0 ? 0 : 1], l]]
}

function jahit(b: Busana, duduk: boolean) {
  const j = new Jahitan(), tua = gelapkan(b.kain, 0.86), rida = b.jenis === 'rida', gembala = b.jenis === 'gembala', jilbab = b.jenis === 'jilbab'
  // Kepala: lonjong polos. Belakangnya rambut, dan sebagian besar tertutup kain.
  const wajah: Iris[] = [[0, 1.765, -0.01, 0.03, 0.035, 0.035], [0, 1.745, -0.01, 0.075, 0.08, 0.08], [0, 1.69, -0.005, 0.102, 0.108, 0.11], [0, 1.62, 0, 0.106, 0.112, 0.108], [0, 1.555, 0.005, 0.09, 0.104, 0.085], [0, 1.515, 0.012, 0.055, 0.075, 0.05]]
  j.tabung(wajah, 12, (i, k) => (i < 1 || (k >= 6 && i < 4) ? RAMBUT : b.kulit), kaku(KEPALA), [true, true])
  j.tabung([[0, 1.56, -0.005, 0.052, 0.052, 0.052], [0, 1.41, -0.005, 0.062, 0.058, 0.058]], 8, () => b.kulit, kaku(BADAN))

  // Badan dan rok bajunya.
  const kelim = gembala ? 0.36 : 0.19, bagianAtas: Iris[] = [[0, 1.455, -0.005, 0.066, 0.064, 0.066], [0, 1.425, 0, 0.135, 0.09, 0.095], [0, 1.385, 0, 0.198, 0.112, 0.112], [0, 1.24, 0, 0.198, 0.138, 0.128], [0, 1.07, 0, 0.172, 0.13, 0.12], [0, 1.02, 0, 0.17, 0.132, 0.122]]
  const rok: Iris[] = duduk
    ? [[0, 0.98, 0, 0.2, 0.16, 0.14], [0, 0.93, 0.02, 0.3, 0.26, 0.18], [0, 0.88, 0.05, 0.41, 0.36, 0.22], [0, 0.82, 0.05, 0.45, 0.42, 0.24], [0, DUDUK, 0.05, 0.43, 0.4, 0.23]]
    : [[0, 0.9, 0, 0.188, 0.146, 0.142], [0, 0.72, 0, 0.206, 0.16, 0.158], [0, 0.52, 0, 0.23, 0.178, 0.176], [0, 0.34, 0, 0.25, 0.196, 0.192], [0, kelim, 0, 0.262, 0.208, 0.204]]
  const badan: Bobot = duduk ? (_, y) => [[y > 1 ? BADAN : PANGGUL, 1]] : ikutBadan, lipat = (i: number, k: number) => (k % 4 === (i > 7 ? 1 : 3) ? tua : b.kain)
  j.tabung([...bagianAtas, ...rok], 16, (i, k) => (i === 4 && !rida ? SABUK : lipat(i, k)), badan)
  if (duduk) for (const s of [-1, 1]) j.tempel(new T.SphereGeometry(0.13, 8, 6).scale(1.25, 0.75, 1.15).translate(0.31 * s, 0.875, 0.24), b.kain, kaku(PANGGUL))

  // Lengan baju dan tangannya. Pada sarung dan selendang, lengan kanannya terbuka.
  for (const i of [0, 1]) {
    const s = i ? -1 : 1, buka = rida && i === 1
    const l = (lebar: number[]): Iris[] => [[0.165 * s, 1.41, 0, lebar[0], lebar[0], lebar[0]], [0.2 * s, 1.35, 0, lebar[1], lebar[1], lebar[1]], [0.235 * s, 1.17, 0, lebar[2], lebar[2], lebar[2]], [0.248 * s, 1.06, 0, lebar[3], lebar[3], lebar[3]], [0.256 * s, 0.87, 0, lebar[4], lebar[4], lebar[4]]]
    j.tabung(l(buka ? [0.045, 0.055, 0.045, 0.04, 0.03] : [0.05, 0.078, 0.072, 0.07, 0.078]), 8, (n, k) => (buka ? b.kulit : (n + k) % 5 ? b.kain : tua), ikutLengan(i), [true, false])
    j.tabung([[0.256 * s, 0.9, 0, 0.03, 0.03, 0.03], [0.259 * s, 0.82, 0.004, 0.036, 0.024, 0.024], [0.26 * s, 0.75, 0.01, 0.026, 0.018, 0.018]], 6, () => b.kulit, kaku(LENGAN[i] + 1), [true, true])
  }
  // Kaki dan sandal bertali.
  if (!duduk) for (const i of [0, 1]) {
    const s = i ? -1 : 1, betis = kaku(KAKI[i] + 1), x = 0.1 * s
    j.tabung([[x, 0.55, 0, 0.055, 0.055, 0.06], [x, 0.3, -0.005, 0.047, 0.045, 0.056], [x, 0.08, 0, 0.033, 0.035, 0.035]], 6, () => b.kulit, betis)
    j.tempel(new T.SphereGeometry(0.05, 7, 5).scale(0.85, 0.75, 2.1).translate(x, 0.045, 0.05), b.kulit, betis)
    j.tempel(new T.BoxGeometry(0.095, 0.022, 0.25).translate(x, 0.011, 0.045), SANDAL, betis)
    j.tempel(new T.BoxGeometry(0.1, 0.018, 0.035).translate(x, 0.078, 0.085), SANDAL, betis)
  }

  if (rida) {
    // Kain bergaris yang melingkari badan, satu ujungnya disampirkan ke bahu kiri.
    const garis = (_: number, k: number) => (k % 4 === 0 ? b.kepala : k % 4 === 2 ? gelapkan(b.lapis, 0.8) : b.lapis)
    j.tabung([[0, 1.44, 0, 0.12, 0.1, 0.105], [0, 1.395, 0, 0.215, 0.135, 0.13], [0, 1.22, 0, 0.225, 0.165, 0.15], [0, 1.02, 0, 0.21, 0.165, 0.152], [0, 0.86, 0, 0.225, 0.178, 0.168]], 20, garis, (x, y, z) => (y < 0.95 ? ikutBadan(x, y, z) : [[BADAN, 1]]))
    for (const [z, y] of [[0.15, 1.13], [-0.15, 1.16]]) for (let n = 0; n < 4; n++) j.tempel(new T.BoxGeometry(0.036, 0.56, 0.03).rotateX(z > 0 ? -0.05 : 0.05).translate(0.075 + n * 0.036, y, z), n % 2 ? b.lapis : n ? b.kepala : gelapkan(b.lapis, 0.8), kaku(BADAN))
  }
  if (gembala) {
    // Jubah wol yang terbuka di depan.
    const buka = (i: number, k: number) => (k >= 3 && k <= 4 ? null : (i + k) % 6 ? b.lapis : gelapkan(b.lapis, 0.84))
    const jubah: Iris[] = [[0, 1.445, 0, 0.11, 0.09, 0.1], [0, 1.4, 0, 0.225, 0.13, 0.135], [0, 1.2, 0, 0.245, 0.165, 0.165], [0, 0.98, 0, 0.245, 0.175, 0.18]]
    j.tabung([...jubah, ...(duduk ? [[0, 0.8, 0.02, 0.34, 0.24, 0.27]] : [[0, 0.7, 0, 0.27, 0.2, 0.215], [0, 0.42, 0, 0.3, 0.225, 0.245]]) as Iris[]], 16, buka, badan)
  }

  if (b.jenis === 'gamis' || rida) {
    // Serban: beberapa lilitan yang miring bergantian, dan ujungnya jatuh di punggung.
    const kepala = kaku(KEPALA), gelap = gelapkan(b.kepala, 0.86)
    j.tabung([[0, 1.835, -0.02, 0.03, 0.035, 0.035], [0, 1.82, -0.02, 0.085, 0.09, 0.09], [0, 1.755, -0.015, 0.125, 0.132, 0.132], [0, 1.69, -0.01, 0.122, 0.128, 0.13]], 12, (i, k) => ((i + k) % 3 ? b.kepala : gelap), kepala, [true, false])
    for (const [y, r, a, c] of [[1.685, 0.118, 0.2, b.kepala], [1.72, 0.122, -0.16, gelap], [1.755, 0.108, 0.12, b.kepala]] as const) j.tempel(new T.TorusGeometry(r, 0.036, 6, 14).rotateX(Math.PI / 2 - 0.1).rotateZ(a).scale(1, 1, 1.05).translate(0, y, -0.012), c, kepala)
    j.tempel(new T.BoxGeometry(0.07, 0.36, 0.02).rotateX(0.1).translate(0.02, 1.52, -0.16), gelap, (_, y) => { const t = halus(1.4, 1.62, y); return [[KEPALA, t], [BADAN, 1 - t]] })
  }
  if (gembala || jilbab) {
    // Kain yang menutup kepala. Bagian depannya terbuka, dan yang tampak di dalamnya wajah polos.
    const atas: Iris[] = [[0, 1.8, -0.02, 0.03, 0.035, 0.04], [0, 1.785, -0.02, 0.085, 0.088, 0.1], [0, 1.715, -0.015, 0.126, 0.126, 0.136], [0, 1.6, -0.01, 0.13, 0.124, 0.136], [0, 1.515, 0, 0.112, 0.118, 0.122]]
    const bawah: Iris[] = gembala
      ? [[0, 1.45, 0, 0.16, 0.12, 0.14], [0, 1.39, 0, 0.235, 0.15, 0.16], [0, 1.27, 0, 0.25, 0.172, 0.18]]
      : [[0, 1.45, 0, 0.15, 0.13, 0.14], [0, 1.38, 0, 0.245, 0.165, 0.165], [0, 1.18, 0, 0.3, 0.2, 0.19], [0, 0.98, 0, 0.315, 0.222, 0.21], ...((duduk ? [[0, 0.9, 0.02, 0.36, 0.32, 0.23]] : [[0, 0.8, 0, 0.318, 0.23, 0.22], [0, 0.6, 0, 0.322, 0.24, 0.235]]) as Iris[])]
    const gelap = gelapkan(b.kepala, 0.87)
    j.tabung([...atas, ...bawah], 16, (i, k) => (k >= 2 && k <= 5 && i >= 2 && i <= 3 ? null : (k * 3 + i) % 7 ? b.kepala : gelap), ikutKerudung, [true, false])
    // Tepi kainnya menempel di wajah, jadi tidak ada celah gelap di sekelilingnya.
    j.tabung([[0, 1.72, 0.012, 0.1, 0.108, 0.02], [0, 1.6, 0.016, 0.104, 0.1, 0.02], [0, 1.512, 0.012, 0.08, 0.1, 0.02]], 16, (_, k) => (k < 8 ? b.kulit : null), kaku(KEPALA))
    if (gembala) j.tempel(new T.TorusGeometry(0.125, 0.012, 5, 14).rotateX(Math.PI / 2 - 0.12).scale(1, 1, 1.04).translate(0, 1.735, -0.018), '#8a6a45', kaku(KEPALA))
  }
  return j
}

export type Orang = ReturnType<typeof buatOrang>
const { sin, cos, max, min, abs, atan2, hypot, PI } = Math
/** Sudut tiap sendi lengan: bahu ke depan, bahu ke samping, siku ke depan, siku ke dalam. */
type SikapLengan = [number, number, number, number]

export function buatOrang(b: Busana, benih: number, bahan: T.Material, { duduk = false, tongkat = false }: { duduk?: boolean; tongkat?: boolean } = {}) {
  const grup = new T.Group(), dalam = new T.Group(), tulang: T.Bone[] = [], r = pengacak(benih)
  grup.rotation.order = 'YXZ'
  for (const [induk, x, y, z] of SENDI) {
    const t = new T.Bone(), i = SENDI[induk]
    t.position.set(x - (i?.[1] ?? 0), y - (i?.[2] ?? 0), z - (i?.[3] ?? 0))
    ;(tulang[induk] ?? dalam).add(t)
    tulang.push(t)
  }
  dalam.updateMatrixWorld(true)
  const kulit = jahit(b, duduk).jadi(tulang, bahan)
  dalam.add(kulit)
  dalam.position.y = duduk ? -DUDUK : 0
  grup.add(dalam)
  if (tongkat) {
    const o = new T.Mesh(new T.CylinderGeometry(0.016, 0.02, 1.5, 6), new T.MeshStandardMaterial({ color: '#6a482d', flatShading: true, roughness: 1 }))
    o.position.set(-0.36, 0.75, 0.3)
    o.castShadow = true
    grup.add(o)
  }
  // Tinggi badannya sedikit berbeda-beda.
  const tinggi = 0.95 + r() * 0.1
  grup.scale.setScalar(tinggi)
  const [panggul, badan, kepala] = tulang, irama = 0.85 + r() * 0.4, mula = r() * 20
  let fase = r() * 6, angguk = 0, toleh = 0, langkah = 0
  const lengan: SikapLengan[] = [[0, 0, 0, 0], [0, 0, 0, 0]], v = new T.Vector3()
  return {
    grup, duduk,
    badan: kulit,
    gaya: 'diam' as Gaya,
    /** Kecepatan jalan dalam meter per detik. */
    laju: 0,
    /** Yang dipandangnya, dalam letak dunia. null = melihat-lihat sekitar. */
    lihat: null as T.Vector3 | null,
    /** Tinggi matanya dari tanah, untuk membingkai kamera. */
    mata: (duduk ? 1.62 - DUDUK : 1.62) * tinggi,
    gerak(dt: number, jam: number) {
      const t = jam * irama + mula, k = 1 - Math.exp(-dt * 6), { gaya } = this
      langkah += (min(1, this.laju / 0.9) - langkah) * k
      fase += (dt * this.laju * 4.6) / tinggi
      const ayun = sin(fase) * langkah

      // Lengan. Yang diam pun sedikit bergerak mengikuti napas.
      const napas = sin(t * 1.4) * 0.025, bicara = (n: number) => 0.5 + 0.5 * sin(t * 1.9 + n * 2.4 + sin(t * 0.7 + n))
      const santai: SikapLengan = duduk ? [-0.42, 0.16, -0.75, 0.25] : [0.05 + napas, 0.1, -0.18, 0]
      const mau: SikapLengan[] = [[...santai], [...santai]]
      if (gaya === 'bicara') mau.forEach((m, i) => { const g = bicara(i); m[0] = campur(-0.2, -0.72, g); m[1] = 0.12 + 0.12 * g; m[2] = -1.15 - 0.45 * g; m[3] = campur(0.35, -0.2, g) })
      else if (gaya === 'simak') mau.forEach((m, i) => { m[0] = -0.38; m[1] = 0.08; m[2] = -1.32 - i * 0.12; m[3] = 0.85 })
      else if (gaya === 'sapa') { mau[1] = [-0.5, 0.75, -2.05, -0.15 + 0.32 * sin(jam * 7)]; mau[0] = duduk ? santai : [-0.1, 0.1, -0.35, 0] }
      else if (gaya === 'tunjuk') { mau[1] = [-0.75, 0.55 + napas, -0.55, -0.15]; mau[0] = [-0.3, 0.08, -1.25, 0.8] }
      else if (gaya === 'kerja') mau.forEach((m, i) => { m[0] = -0.62 + 0.09 * sin(jam * 3.1 + i * PI); m[1] = 0.14; m[2] = -0.95 + 0.16 * sin(jam * 3.1 + i * 2.2); m[3] = 0.4 + 0.18 * sin(jam * 2.3 + i * PI) })
      if (tongkat && gaya !== 'sapa') mau[1] = [-0.42, 0.22, -0.78, -0.05]
      mau.forEach((m, i) => {
        const l = lengan[i], s = i ? -1 : 1, atas = tulang[LENGAN[i]], bawah = tulang[LENGAN[i] + 1]
        for (let n = 0; n < 4; n++) l[n] += (m[n] - l[n]) * k
        atas.rotation.set(l[0] + ayun * s * 0.42, 0, l[1] * s)
        bawah.rotation.set(l[2] - 0.2 * langkah, 0, -l[3] * s)
      })

      if (!duduk) for (const i of [0, 1]) {
        const s = i ? 1 : -1, f = fase + (i ? 0 : PI)
        tulang[KAKI[i]].rotation.x = ayun * s * 0.44
        tulang[KAKI[i] + 1].rotation.x = max(0, cos(f)) * 0.62 * langkah
      }
      panggul.position.y = SENDI[0][2] + abs(cos(fase)) * 0.022 * langkah
      panggul.rotation.y = ayun * 0.09
      badan.rotation.set((gaya === 'kerja' ? 0.24 : gaya === 'bicara' ? 0.04 : 0) + sin(t * 1.4) * 0.012 + 0.05 * langkah, -ayun * 0.14 + (duduk ? 0 : sin(t * 0.5) * 0.05 * (1 - langkah)), sin(t * 0.43) * 0.02)

      // Kepalanya menoleh ke yang dipandang, tetapi tidak lebih jauh dari leher sungguhan.
      let y = sin(t * 0.37) * 0.35 * (1 - langkah), x = sin(t * 0.29) * 0.06
      if (gaya === 'kerja' && !this.lihat) { y = sin(t * 0.3) * 0.12; x = 0.32 }
      if (this.lihat) {
        grup.worldToLocal(v.copy(this.lihat))
        y = jepit(atan2(v.x, v.z), -1.15, 1.15)
        x = jepit(-atan2(v.y - this.mata / tinggi, hypot(v.x, v.z)), -0.6, 0.5)
        if (gaya === 'simak') x += max(0, sin(t * 2.6)) * 0.13
        if (gaya === 'bicara') x += sin(t * 3.1) * 0.05
      }
      toleh += (y - toleh) * (1 - Math.exp(-dt * 4))
      angguk += (x - angguk) * (1 - Math.exp(-dt * 5))
      kepala.rotation.set(angguk - badan.rotation.x * 0.5, toleh - badan.rotation.y, 0)
    },
  }
}

/** Pakaian yang tersedia. Dipakai di dunia 3D, dan juga di gambar kecil pada kartu percakapannya. */
export const BUSANA = {
  gamisPutih: { jenis: 'gamis', kain: '#ddd3bf', lapis: '#ddd3bf', kepala: '#ebe4d4', kulit: '#a9744f' },
  gamisCokelat: { jenis: 'gamis', kain: '#a08a70', lapis: '#a08a70', kepala: '#ddd2bb', kulit: '#8f5f41' },
  gamisZaitun: { jenis: 'gamis', kain: '#8d8b72', lapis: '#8d8b72', kepala: '#d8ccb0', kulit: '#b07d57' },
  gamisNila: { jenis: 'gamis', kain: '#6f7a83', lapis: '#6f7a83', kepala: '#e2d9c6', kulit: '#6f4933' },
  ridaHijau: { jenis: 'rida', kain: '#d8ccb2', lapis: '#6c7b67', kepala: '#e2d8c2', kulit: '#a9744f' },
  ridaMerah: { jenis: 'rida', kain: '#cdbf9f', lapis: '#8f5f50', kepala: '#ddd1b8', kulit: '#8a5a3d' },
  gembala: { jenis: 'gembala', kain: '#c4b18d', lapis: '#735c49', kepala: '#d2c4a6', kulit: '#8f5f41' },
  gembalaTua: { jenis: 'gembala', kain: '#cbbb98', lapis: '#8b7a66', kepala: '#b59b78', kulit: '#a9744f' },
  jilbabNila: { jenis: 'jilbab', kain: '#555b66', lapis: '#555b66', kepala: '#666d78', kulit: '#b07d57' },
  jilbabTua: { jenis: 'jilbab', kain: '#4a4340', lapis: '#4a4340', kepala: '#5a524d', kulit: '#a9744f' },
  jilbabBata: { jenis: 'jilbab', kain: '#7a5a4e', lapis: '#7a5a4e', kepala: '#8d6b5d', kulit: '#bd8b63' },
} as const satisfies Record<string, Busana>
export type NamaBusana = keyof typeof BUSANA
