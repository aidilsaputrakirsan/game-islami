import * as T from 'three'
import { jepit } from './acak'
import { pahat } from './bentang'
import { kain } from './benda'

const mat = (warna: string) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1 })

/** Batang di antara dua titik, dipakai untuk leher dan kaki. */
function ruas(a: number[], b: number[], r1: number, r2: number, m: T.Material) {
  const p = new T.Vector3().fromArray(a), q = new T.Vector3().fromArray(b), arah = q.clone().sub(p)
  const o = new T.Mesh(new T.CylinderGeometry(r2, r1, arah.length(), 7), m)
  o.position.copy(p).addScaledVector(arah, 0.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arah.normalize())
  return o
}
const gumpal = (r: number, skala: [number, number, number], p: [number, number, number], m: T.Material, benih: number) => {
  const o = new T.Mesh(pahat(new T.IcosahedronGeometry(r, 1), r * 0.1, benih), m)
  o.scale.set(...skala)
  o.position.set(...p)
  return o
}

/**
 * Irisan tabung: [x, y, z, lebar, tinggi atas, tinggi bawah, tulang, gelap, punuk].
 * Angka tulang boleh pecahan: 1.5 berarti kulitnya ikut tulang ke-1 dan ke-2 sama kuat, sehingga sendinya melengkung.
 */
type Iris = [x: number, y: number, z: number, w: number, a: number, b: number, t: number, g?: number, h?: number]

/** Titik di permukaan irisan. Punuk hanya mengangkat bagian atasnya. */
function titik([x, y, z, w, a, b, , , h = 0]: Iris, ty: number, tz: number, sudut: number, tebal = 0) {
  const s = Math.sin(sudut), n = s * ((s > 0 ? a : b) + tebal) + h * Math.max(0, s) ** 3
  return [x + Math.cos(sudut) * (w + tebal), y + tz * n, z - ty * n] as const
}
/** Arah tabung di irisan ke-i, dilihat dari irisan tetangganya. */
function arahnya(iris: Iris[], i: number) {
  const p = iris[Math.max(0, i - 1)], q = iris[Math.min(iris.length - 1, i + 1)], n = Math.hypot(q[1] - p[1], q[2] - p[2]) || 1
  return [(q[1] - p[1]) / n, (q[2] - p[2]) / n] as const
}

/** Menyusun kulit hewan dari beberapa tabung menjadi satu mesh. */
class Kulit {
  private pos: number[] = []
  private warna: number[] = []
  private tulang: number[] = []
  private bobot: number[] = []
  private muka: number[] = []
  constructor(private terang: T.Color, private gelap: T.Color) {}
  private titik(p: readonly number[], rantai: number[], t: number, g: number) {
    const i = Math.min(Math.floor(t), rantai.length - 1), j = Math.min(i + 1, rantai.length - 1), c = this.terang.clone().lerp(this.gelap, jepit(g, 0, 1))
    this.pos.push(...p)
    this.warna.push(c.r, c.g, c.b)
    this.tulang.push(rantai[i], rantai[j], 0, 0)
    this.bobot.push(1 - (t - i), t - i, 0, 0)
    return this.pos.length / 3 - 1
  }
  tabung(rantai: number[], keliling: number, iris: Iris[]) {
    const cincin = iris.map((r, i) => {
      const [ty, tz] = arahnya(iris, i)
      return Array.from({ length: keliling }, (_, k) => {
        const s = (k / keliling) * Math.PI * 2
        return this.titik(titik(r, ty, tz, s), rantai, r[6], (r[7] ?? 0) + (r[8] ?? 0) * Math.max(0, Math.sin(s)) ** 3)
      })
    })
    for (let i = 0; i + 1 < cincin.length; i++) for (let k = 0; k < keliling; k++) {
      const a = cincin[i][k], b = cincin[i][(k + 1) % keliling], c = cincin[i + 1][k], d = cincin[i + 1][(k + 1) % keliling]
      this.muka.push(...((i + k) % 2 ? [a, b, c, b, d, c] : [a, b, d, a, d, c]))
    }
    for (const [i, arah] of [[0, -1], [iris.length - 1, 1]]) {
      const r = iris[i], [ty, tz] = arahnya(iris, i), maju = arah * Math.min(r[3], r[4]) * 0.4
      const ujung = this.titik([r[0], r[1] + ty * maju, r[2] + tz * maju], rantai, r[6], r[7] ?? 0)
      for (let k = 0; k < keliling; k++) {
        const a = cincin[i][k], b = cincin[i][(k + 1) % keliling]
        this.muka.push(...(arah > 0 ? [a, b, ujung] : [b, a, ujung]))
      }
    }
  }
  jadi(tulang: T.Bone[]) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.warna, 3))
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.tulang, 4))
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(this.bobot, 4))
    geo.setIndex(this.muka)
    geo.computeVertexNormals()
    const mesh = new T.SkinnedMesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }))
    mesh.bind(new T.Skeleton(tulang))
    // Batas yang cukup untuk semua gerakannya, supaya tidak dihitung ulang.
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1.5, 0.4), 2.7)
    return mesh
  }
}

const BADAN: Iris[] = [
  [0, 1.8, -1.12, 0.12, 0.12, 0.18, 0],
  [0, 1.74, -1.02, 0.27, 0.28, 0.32, 0],
  [0, 1.7, -0.8, 0.4, 0.42, 0.4, 0],
  [0, 1.68, -0.5, 0.46, 0.46, 0.42, 0, 0, 0.1],
  [0, 1.67, -0.26, 0.49, 0.49, 0.46, 0, 0, 0.4],
  [0, 1.66, -0.04, 0.5, 0.5, 0.5, 0, 0, 0.5],
  [0, 1.65, 0.18, 0.5, 0.5, 0.54, 0, 0, 0.36],
  [0, 1.63, 0.42, 0.48, 0.49, 0.56, 0, 0, 0.1],
  [0, 1.62, 0.7, 0.41, 0.45, 0.53, 0],
  [0, 1.61, 0.94, 0.31, 0.36, 0.4, 0.35],
  [0, 1.61, 1.16, 0.22, 0.25, 0.28, 1],
  [0, 1.67, 1.38, 0.175, 0.19, 0.22, 1.4],
  [0, 1.81, 1.57, 0.155, 0.16, 0.185, 1.8],
  [0, 2.03, 1.7, 0.14, 0.145, 0.165, 2],
  [0, 2.3, 1.77, 0.128, 0.13, 0.15, 2.3],
  [0, 2.56, 1.81, 0.118, 0.125, 0.14, 2.65],
  [0, 2.8, 1.86, 0.11, 0.11, 0.12, 3],
]
const KEPALA: Iris[] = [
  [0, 2.85, 1.7, 0.07, 0.06, 0.08, 3],
  [0, 2.87, 1.79, 0.125, 0.105, 0.14, 3],
  [0, 2.87, 1.94, 0.135, 0.115, 0.165, 3],
  [0, 2.83, 2.09, 0.112, 0.092, 0.135, 3, 0.05],
  [0, 2.78, 2.23, 0.09, 0.075, 0.105, 3, 0.2],
  [0, 2.735, 2.35, 0.095, 0.08, 0.1, 3, 0.4],
  [0, 2.7, 2.44, 0.07, 0.055, 0.075, 3, 0.55],
]
const EKOR: Iris[] = [
  [0, 1.95, -1.06, 0.06, 0.06, 0.06, 0.3],
  [0, 1.75, -1.17, 0.045, 0.045, 0.045, 1],
  [0, 1.25, -1.2, 0.03, 0.03, 0.03, 1, 0.3],
  [0, 1.1, -1.2, 0.065, 0.065, 0.065, 1, 1],
  [0, 0.92, -1.2, 0.075, 0.075, 0.075, 1, 1],
  [0, 0.74, -1.19, 0.02, 0.02, 0.02, 1, 1],
]
/** Kaki kiri dari bahu ke telapak. Kaki belakang bersendi ke belakang, seperti unta sungguhan. */
const KAKI: Record<'depan' | 'belakang', Iris[]> = {
  depan: [
    [0.2, 1.76, 0.6, 0.08, 0.13, 0.13, 0],
    [0.27, 1.55, 0.62, 0.15, 0.2, 0.22, 0.5],
    [0.3, 1.32, 0.64, 0.14, 0.18, 0.2, 1],
    [0.29, 1.06, 0.65, 0.105, 0.125, 0.135, 1],
    [0.28, 0.88, 0.66, 0.085, 0.095, 0.095, 1.15],
    [0.28, 0.76, 0.66, 0.1, 0.115, 0.1, 1.5, 0.45],
    [0.28, 0.63, 0.66, 0.074, 0.08, 0.08, 1.9, 0.1],
    [0.28, 0.38, 0.66, 0.06, 0.064, 0.064, 2],
    [0.28, 0.18, 0.67, 0.07, 0.078, 0.072, 2, 0.15],
    [0.28, 0.09, 0.69, 0.11, 0.14, 0.12, 2, 0.6],
    [0.28, 0.02, 0.7, 0.135, 0.18, 0.14, 2, 0.8],
  ],
  belakang: [
    [0.18, 1.84, -0.64, 0.08, 0.15, 0.13, 0],
    [0.26, 1.66, -0.66, 0.17, 0.27, 0.24, 0.4],
    [0.29, 1.4, -0.67, 0.165, 0.27, 0.25, 1],
    [0.29, 1.16, -0.7, 0.125, 0.19, 0.18, 1],
    [0.28, 0.95, -0.77, 0.09, 0.12, 0.12, 1.1],
    [0.28, 0.78, -0.83, 0.085, 0.09, 0.115, 1.5, 0.35],
    [0.28, 0.63, -0.81, 0.07, 0.075, 0.08, 1.9, 0.1],
    [0.28, 0.38, -0.76, 0.06, 0.064, 0.064, 2],
    [0.28, 0.18, -0.72, 0.07, 0.078, 0.072, 2, 0.15],
    [0.28, 0.09, -0.69, 0.11, 0.14, 0.12, 2, 0.6],
    [0.28, 0.02, -0.68, 0.135, 0.18, 0.14, 2, 0.8],
  ],
}
/** Alas pelana mengikuti lekuk punggung dan punuk. */
function alasPelana() {
  const iris = BADAN.slice(3, 8), n = 14, pos: number[] = [], uv: number[] = [], muka: number[] = []
  iris.forEach((r, i) => {
    for (let k = 0; k <= n; k++) {
      pos.push(...titik(r, 0, 1, -0.2 + (k / n) * (Math.PI + 0.4), 0.035))
      uv.push(k / n, i / (iris.length - 1))
      if (i && k) { const d = (n + 1) * i + k, c = d - 1, b = d - n - 1, a = b - 1; muka.push(a, b, c, b, d, c) }
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(muka)
  geo.computeVertexNormals()
  return geo
}

/** Kantong kulit yang menggembung, tanpa sudut tajam. */
function karung(lebar: number, tinggi: number, panjang: number) {
  const g = new T.SphereGeometry(1, 10, 8), p = g.attributes.position
  const bulat = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55
  for (let i = 0; i < p.count; i++) p.setXYZ(i, (bulat(p.getX(i)) * lebar) / 2, (bulat(p.getY(i)) * tinggi) / 2, (bulat(p.getZ(i)) * panjang) / 2)
  g.computeVertexNormals()
  return g
}

export type Unta = ReturnType<typeof buatUnta>
/** Unta menghadap ke +z. Kulitnya satu mesh utuh yang digerakkan tulang. Wajahnya sengaja tidak dirinci. */
export function buatUnta({ skala = 1, warna = '#c89b62', pelana = true }: { skala?: number; warna?: string; pelana?: boolean } = {}) {
  const grup = new T.Group(), tulang: T.Bone[] = []
  const sendi = (induk: T.Object3D, x: number, y: number, z: number) => {
    const t = new T.Bone(), asal = induk.getWorldPosition(new T.Vector3())
    t.position.set(x, y, z).sub(asal)
    induk.add(t)
    tulang.push(t)
    return t
  }
  const badan = sendi(grup, 0, 0, 0), leher = sendi(badan, 0, 1.62, 1), tengkuk = sendi(leher, 0, 1.8, 1.55), kepala = sendi(tengkuk, 0, 2.8, 1.86), ekor = sendi(badan, 0, 1.92, -1.08)
  const kulit = new Kulit(new T.Color(warna), new T.Color(warna).multiplyScalar(0.72)), rantaiLeher = [0, 1, 2, 3]
  kulit.tabung(rantaiLeher, 12, BADAN)
  kulit.tabung(rantaiLeher, 8, KEPALA)
  kulit.tabung([0, 4], 5, EKOR)
  for (const s of [-1, 1]) kulit.tabung(rantaiLeher, 5, [[0.09 * s, 2.93, 1.81, 0.04, 0.03, 0.03, 3], [0.13 * s, 2.99, 1.78, 0.04, 0.025, 0.025, 3, 0.3], [0.165 * s, 3.05, 1.75, 0.012, 0.01, 0.01, 3, 0.6]])
  // Unta melangkah dengan dua kaki di sisi yang sama secara bersamaan.
  const kaki = ([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([s, d]) => {
    const paha = sendi(grup, 0.28 * s, 1.5, 0.66 * d), betis = sendi(paha, 0.28 * s, 0.77, d > 0 ? 0.66 : -0.82), n = tulang.length
    kulit.tabung([0, n - 2, n - 1], 8, KAKI[d > 0 ? 'depan' : 'belakang'].map(([x, ...r]) => [x * s, ...r] as Iris))
    return { paha, betis, s, d }
  })
  grup.updateMatrixWorld(true)
  grup.add(kulit.jadi(tulang))
  grup.scale.setScalar(skala)

  /** Tas di sisi kiri unta (x positif), tempat bekal masuk. */
  const tas = new T.Group()
  if (pelana) {
    badan.add(new T.Mesh(alasPelana(), kain('#a8402f', '#e7c487')))
    for (const s of [-1, 1]) {
      const kantong = new T.Mesh(karung(0.3, 0.62, 0.84), mat('#7c4f2e')), tutup = new T.Mesh(karung(0.32, 0.17, 0.76), mat('#a8402f'))
      kantong.position.set(0.64 * s, 1.6, -0.04)
      tutup.position.set(0.63 * s, 1.88, -0.04)
      ;(s > 0 ? tas : badan).add(kantong, tutup)
    }
    badan.add(tas)
  }
  grup.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })

  let fase = 0, tunduk = 0
  return {
    grup, tas,
    /** 0 = tegak, 1 = menunduk lelah. */
    lelah: 0,
    gerak(dt: number, laju: number, jam: number) {
      const k = Math.min(1, laju / 2.2)
      fase += (dt * laju * 1.55) / skala
      for (const { paha, betis, s, d } of kaki) {
        const f = fase + (s > 0 ? Math.PI : 0) + (d > 0 ? 0 : 0.5)
        paha.rotation.x = -Math.sin(f) * 0.46 * k
        betis.rotation.x = Math.max(0, Math.cos(f)) * (d > 0 ? 0.75 : 0.6) * k
      }
      badan.position.y = Math.abs(Math.sin(fase)) * 0.05 * k + Math.sin(jam * 1.5) * 0.012
      badan.rotation.z = Math.sin(fase) * 0.035 * k
      tunduk += (this.lelah - tunduk) * (1 - Math.exp(-dt * 2.5))
      // Lekukan dibagi ke dua tulang supaya lehernya melengkung, tidak patah di pangkal.
      const angguk = Math.sin(fase * 2) * 0.05 * k + Math.sin(jam * 0.7) * 0.035
      leher.rotation.x = tunduk * 0.5 + angguk * 0.5
      tengkuk.rotation.x = tunduk * 0.6 + angguk * 0.5
      kepala.rotation.x = -tunduk * 0.45 + Math.sin(jam * 0.9 + 1) * 0.06
      ekor.rotation.z = Math.sin(jam * 2.1) * 0.22
    },
  }
}

/** Kambing kecil yang merumput di lembah. */
export function buatKambing(warna: string, benih: number) {
  const grup = new T.Group(), b = mat(warna), g = mat('#4b3a30')
  grup.add(gumpal(0.42, [0.72, 0.75, 1.15], [0, 0.66, 0], b, benih))
  const kaki = [-1, 1].flatMap((s) => [-1, 1].map((d) => {
    const k = new T.Group().add(ruas([0, 0, 0], [0, -0.5, 0], 0.055, 0.04, g))
    k.position.set(0.15 * s, 0.5, 0.28 * d)
    grup.add(k)
    return { k, beda: s * d > 0 ? 0 : Math.PI }
  }))
  const leher = new T.Group()
  leher.position.set(0, 0.78, 0.36)
  leher.add(ruas([0, -0.05, -0.05], [0, 0.2, 0.24], 0.13, 0.09, b), gumpal(0.15, [0.75, 0.8, 1.3], [0, 0.25, 0.34], b, benih + 1))
  for (const s of [-1, 1]) leher.add(ruas([0.05 * s, 0.33, 0.28], [0.1 * s, 0.52, 0.14], 0.03, 0.012, g))
  grup.add(leher)
  grup.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })
  let tunduk = 0.55
  return {
    grup,
    /** santai = merumput, tunggu = mendongak menunggu makanan, makan = menunduk ke mangkuk. */
    sikap: 'santai' as 'santai' | 'tunggu' | 'makan',
    /** Kecepatan jalan dalam meter per detik. */
    laju: 0,
    gerak(jam: number) {
      const ayun = Math.min(1, this.laju / 2) * 0.55
      for (const { k, beda } of kaki) k.rotation.x = Math.sin(jam * 13 + benih + beda) * ayun
      const santai = 0.55 + 0.6 * Math.sin(jam * 0.5 + benih * 1.7) + 0.05 * Math.sin(jam * 5 + benih)
      const mau = this.sikap === 'tunggu' ? -0.12 + 0.12 * Math.sin(jam * 2.2 + benih) : this.sikap === 'makan' ? 1.12 + 0.07 * Math.sin(jam * 6 + benih) : santai
      leher.rotation.x = tunduk += (mau - tunduk) * 0.12
    },
  }
}
