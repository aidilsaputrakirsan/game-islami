import * as T from 'three'
import { campur, halus, jepit } from './acak'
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

/** Seberapa jauh badan unta turun saat duduk, sebelum diskalakan. */
export const TURUN = 1
const PANGKAL = 1.5, DEPAN = 0.66
/** Kaki dilihat dari samping, [y, z]: lutut dan telapak saat berdiri. Lutut depan menekuk ke depan, lutut belakang ke belakang. */
const SAMPING = { depan: { z: DEPAN, lutut: [0.77, 0.66], telapak: [0, 0.66], arah: 1 }, belakang: { z: -DEPAN, lutut: [0.77, -0.82], telapak: [0, -0.68], arah: -1 } }
/** Sudut sebuah ruas kaki terhadap kaki yang lurus ke bawah. */
const sudutRuas = (y: number, z: number) => Math.atan2(-z, -y)

/**
 * Bentuk badan saat unta duduk. t = 0 berdiri, 1 duduk.
 * Seperti unta sungguhan, kaki depan menekuk lebih dulu, baru kaki belakang. Saat berdiri urutannya terbalik, jadi pantatnya naik lebih dulu.
 */
export function sikapDuduk(t: number) {
  const depan = TURUN * (0.62 * halus(0, 0.45, t) + 0.38 * halus(0.5, 1, t)), belakang = TURUN * halus(0.3, 0.86, t)
  const condong = Math.asin((depan - belakang) / (2 * DEPAN)), turun = (depan + belakang) / 2
  const kaki = ([['depan', depan], ['belakang', belakang]] as const).map(([nama, h]) => {
    const k = SAMPING[nama], f = h / TURUN, L1 = Math.hypot(PANGKAL - k.lutut[0], k.z - k.lutut[1]), L2 = Math.hypot(...k.lutut.map((v, i) => v - k.telapak[i]) as [number, number])
    const y = PANGKAL - turun - k.z * Math.sin(condong), z = k.z * Math.cos(condong)
    // Telapaknya bergeser sedikit ke bawah badan selama badannya turun.
    const ty = k.telapak[0] + 0.09 * f, tz = k.telapak[1] - k.arah * (0.17 * f + 0.2 * Math.sin(Math.PI * f))
    const jauh = Math.hypot(ty - y, tz - z), d = Math.min(jauh, L1 + L2), uy = (ty - y) / jauh, uz = (tz - z) / jauh
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h1 = Math.sqrt(Math.max(0, L1 * L1 - a * a)) * k.arah
    const lutut = { y: y + a * uy + h1 * uz, z: z + a * uz - h1 * uy }
    const paha = sudutRuas(lutut.y - y, lutut.z - z) - sudutRuas(k.lutut[0] - PANGKAL, k.lutut[1] - k.z)
    const betis = sudutRuas(y + d * uy - lutut.y, z + d * uz - lutut.z) - sudutRuas(k.telapak[0] - k.lutut[0], k.telapak[1] - k.lutut[1]) - paha
    return { y, z, paha, betis, lutut, telapak: { y: y + d * uy, z: z + d * uz } }
  })
  return { condong, y: PANGKAL * (1 - Math.cos(condong)) - turun, z: -PANGKAL * Math.sin(condong), depan: kaki[0], belakang: kaki[1] }
}

/** Rangka kayu pelana unta (rahl): tiang silang di depan dan belakang punuk, dihubungkan bilah di kedua sisinya. */
function rangkaPelana() {
  const g = new T.Group(), kayu = mat('#6e4628'), bulat = new T.SphereGeometry(0.062, 8, 6)
  for (const [z, atas] of [[0.5, 2.88], [-0.62, 2.8]]) {
    for (const s of [-1, 1]) g.add(ruas([0.47 * s, 1.9, z], [-0.07 * s, atas, z], 0.046, 0.036, kayu))
    const knop = new T.Mesh(bulat, kayu)
    knop.position.set(0, atas - 0.02, z)
    g.add(knop)
  }
  for (const s of [-1, 1]) g.add(ruas([0.43 * s, 2.02, 0.56], [0.43 * s, 2.02, -0.68], 0.042, 0.042, kayu))
  return g
}

/** Tali yang melengkung di antara dua titik. Bentuknya dihitung ulang setiap kali kepala unta bergerak. */
function buatTali(tebal: number, warna: string) {
  const N = 12, S = 5, pos = new T.Float32BufferAttribute(new Float32Array((N + 1) * S * 3), 3), geo = new T.BufferGeometry(), muka: number[] = []
  for (let i = 0; i < N; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + ((k + 1) % S); muka.push(a, b, a + S, b, b + S, a + S) }
  geo.setAttribute('position', pos)
  geo.setIndex(muka)
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, side: T.DoubleSide }))
  mesh.frustumCulled = false
  const p = new T.Vector3(), q = new T.Vector3(), sisi = new T.Vector3(), tegak = new T.Vector3()
  /** kendur = seberapa jauh tengahnya melorot. samping = tengahnya menjauh dari leher. */
  const rentang = (a: T.Vector3, b: T.Vector3, kendur: number, samping: number) => {
    const di = (t: number, o: T.Vector3) => { const l = 4 * t * (1 - t); o.lerpVectors(a, b, t); o.y -= l * kendur; o.x += l * samping; return o }
    for (let i = 0; i <= N; i++) {
      di(i / N, p)
      di(Math.min(1, i / N + 0.02), q).sub(di(Math.max(0, i / N - 0.02), tegak)).normalize()
      sisi.set(1, 0, 0).cross(q).normalize()
      tegak.copy(q).cross(sisi)
      for (let k = 0; k < S; k++) { const s = (k / S) * Math.PI * 2, c = Math.cos(s) * tebal, d = Math.sin(s) * tebal; pos.setXYZ(i * S + k, p.x + sisi.x * c + tegak.x * d, p.y + sisi.y * c + tegak.y * d, p.z + sisi.z * c + tegak.z * d) }
    }
    pos.needsUpdate = true
  }
  return { mesh, rentang }
}

/** Tempat duduk penunggang dan tinggi matanya dari sana, sebelum diskalakan. */
const DUDUK = new T.Vector3(0, 2.7, -0.5), MATA = 0.88
export type Unta = ReturnType<typeof buatUnta>
/** Unta menghadap ke +z. Kulitnya satu mesh utuh yang digerakkan tulang. Wajahnya sengaja tidak dirinci. */
export function buatUnta({ skala = 1, warna = '#c89b62', pelana = true }: { skala?: number; warna?: string; pelana?: boolean } = {}) {
  const grup = new T.Group(), tulang: T.Bone[] = []
  grup.rotation.order = 'YXZ'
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
    badan.add(tas, rangkaPelana())
  }
  /** Tali kekang dari moncong ke tiang pelana. */
  const kekang = pelana ? buatTali(0.024, '#e0c38c') : null, moncong = new T.Vector3(0.1, 2.76, 2.25).sub(new T.Vector3(0, 2.8, 1.86)), ikat = new T.Vector3(0.05, 2.82, 0.52), ujung = new T.Vector3()
  if (kekang) {
    badan.add(kekang.mesh)
    const tali = mat('#a8402f')
    // Halter: satu lingkar di moncong, satu di belakang telinga, dan penghubungnya di kedua pipi.
    for (const [y, z, r, x, m] of [[2.775, 2.24, 0.098, 1, 0.24], [2.87, 1.8, 0.132, 1.02, 0.1]]) {
      const l = new T.Mesh(new T.TorusGeometry(r, 0.016, 5, 14), tali)
      l.scale.set(x, 1.05, 1)
      l.position.set(0, y - 2.8, z - 1.86)
      l.rotation.x = m
      kepala.add(l)
    }
    // Jambul di ubun-ubunnya, supaya dari belakang pun jelas bahwa itu kepala unta.
    kepala.add(gumpal(0.1, [0.95, 0.5, 1.25], [0, 0.165, 0], mat('#8a6238'), 5))
    for (const s of [-1, 1]) kepala.add(ruas([0.1 * s, -0.03, 0.38], [0.135 * s, 0.05, -0.05], 0.014, 0.014, tali))
  }
  grup.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })

  let sikap = sikapDuduk(0)
  const m = new T.Matrix4(), putar = new T.Quaternion(), miringnya = new T.Euler(), satu = new T.Vector3(1, 1, 1), geser = new T.Vector3()
  let fase = 0, tunduk = 0, turun = 0, cepat = 0, merumput = 0, menoleh = 0, sisaMakan = 0, sisaElus = 0, arahElus = 1
  return {
    grup, tas,
    /** Yang diminta: duduk atau berdiri. Gerakannya mengikuti pelan-pelan. */
    duduk: false,
    /** 0 = berdiri, 1 = duduk. */
    get turun() { return turun },
    /** Seberapa jauh kepalanya menunduk ke rumput (0–1) dan menoleh ke pemain (-1 sampai 1). */
    get merumput() { return merumput },
    get menoleh() { return menoleh },
    /** Letak kepalanya di dunia. */
    letakKepala: (ke: T.Vector3) => kepala.localToWorld(ke.set(0, 0.05, 0.15)),
    /**
     * Letak mata orang yang menunggang unta ini, di dunia. goyang = 0 tanpa ayunan langkah, 1 dengan ayunannya.
     * Punggung penunggang tetap tegak walaupun untanya condong, jadi hanya tempat duduknya yang ikut miring penuh.
     */
    mata(ke: T.Vector3, goyang: number) {
      geser.set(0, campur(sikap.y, badan.position.y, goyang), sikap.z)
      m.compose(geser, putar.setFromEuler(miringnya.set(sikap.condong, 0, badan.rotation.z * goyang)), satu)
      ke.copy(DUDUK).applyMatrix4(m)
      // Selama untanya makan, penunggangnya melongok ke samping. Lurus ke depan kepalanya tertutup leher.
      ke.x += 0.85 * merumput
      ke.y += MATA * Math.cos(sikap.condong * 0.3)
      ke.z += MATA * Math.sin(sikap.condong * 0.3)
      return grup.localToWorld(ke)
    },
    /** Kemiringan badannya: condong ke depan saat duduk dan berdiri, dan oleng ke samping saat melangkah. */
    get condong() { return sikap.condong },
    get oleng() { return badan.rotation.z },
    /** Sedang melakukan sesuatu selain berdiri atau berjalan. */
    get sibuk() { return this.duduk || turun > 0 || sisaMakan > 0 || sisaElus > 0 },
    /** Berdiri tegak tanpa peralihan, misalnya saat untanya dipindahkan ke tempat lain. */
    tegakkan() { this.duduk = false; turun = cepat = sisaMakan = sisaElus = 0 },
    /** Menunduk dan merumput sebentar. */
    rumput() { sisaMakan = sisaMakan > 0 ? 0 : 4.2; sisaElus = 0 },
    /** Menoleh ke pemain dan mengangguk karena dielus. arah = 1 ke kiri unta, -1 ke kanannya. */
    elus(arah: number) { if (sisaElus <= 0.8) arahElus = arah; sisaElus = 2.6; sisaMakan = 0 },
    henti() { sisaMakan = 0 },
    /** 0 = tegak, 1 = menunduk lelah. */
    lelah: 0,
    /** tergesa = pengali kecepatan duduk dan berdiri. miring = kemiringan tanah ke arah hadapnya, dalam radian. */
    gerak(dt: number, laju: number, jam: number, tergesa = 1, miring = 0) {
      const k = Math.min(1, laju / 2.2), lari = jepit((laju - 7.5) / 4, 0, 1)
      // Kecepatannya sendiri ikut dihaluskan, supaya tidak menyentak kalau pemain berubah pikiran di tengah jalan.
      cepat += ((this.duduk ? 1 / 2.3 : -1 / 1.8) * tergesa - cepat) * (1 - Math.exp(-dt * 9 * tergesa))
      turun = jepit(turun + cepat * dt, 0, 1)
      if (turun === (cepat > 0 ? 1 : 0)) cepat = 0
      sikap = sikapDuduk(turun)
      fase += (dt * laju * 1.55) / skala / (1 + lari * 0.45)
      for (const { paha, betis, s, d } of kaki) {
        const f = fase + (s > 0 ? Math.PI : 0) + (d > 0 ? 0 : 0.5), p = d > 0 ? sikap.depan : sikap.belakang
        paha.position.y = p.y
        paha.position.z = p.z
        paha.rotation.x = p.paha - Math.sin(f) * (0.46 + 0.12 * lari) * k
        betis.rotation.x = p.betis + Math.max(0, Math.cos(f)) * (d > 0 ? 0.75 : 0.6) * (1 + 0.25 * lari) * k
      }
      badan.position.y = sikap.y + Math.abs(Math.sin(fase)) * (0.05 + 0.05 * lari) * k + Math.sin(jam * 1.5) * 0.012
      badan.position.z = sikap.z
      badan.rotation.x = sikap.condong
      badan.rotation.z = Math.sin(fase) * 0.035 * k
      // Di lereng, badan yang duduk ikut miring supaya dadanya tidak menembus tanah.
      grup.rotation.x = -miring * turun
      tunduk += (this.lelah - tunduk) * (1 - Math.exp(-dt * 2.5))
      // Lekukan dibagi ke dua tulang supaya lehernya melengkung, tidak patah di pangkal.
      const angguk = Math.sin(fase * 2) * 0.05 * k + Math.sin(jam * 0.7) * 0.035
      sisaMakan = Math.max(0, sisaMakan - dt)
      sisaElus = Math.max(0, sisaElus - dt)
      merumput += ((sisaMakan > 0.9 ? 1 : 0) - merumput) * (1 - Math.exp(-dt * 3.4))
      menoleh += ((sisaElus > 0.8 ? arahElus : 0) - menoleh) * (1 - Math.exp(-dt * 4.2))
      const kunyah = Math.sin(jam * 7) * 0.07 * merumput, manggut = Math.sin(jam * 6) * 0.12 * Math.abs(menoleh)
      // Saat duduk kepalanya sudah lebih dekat ke tanah, jadi lehernya menunduk lebih sedikit. Selama badannya condong, kepalanya tetap terangkat.
      leher.rotation.x = tunduk * 0.5 + angguk * 0.5 + merumput * campur(0.9, 0.35, turun) - sikap.condong * 0.8
      tengkuk.rotation.x = tunduk * 0.6 + angguk * 0.5 + merumput * campur(1.05, 0.9, turun) - Math.abs(menoleh) * 0.1
      kepala.rotation.x = -tunduk * 0.45 + Math.sin(jam * 0.9 + 1) * 0.06 - merumput * campur(0.75, 0.15, turun) + kunyah + manggut
      leher.rotation.y = menoleh * 0.75
      tengkuk.rotation.y = menoleh * 0.75
      kepala.rotation.y = menoleh * 0.6 + Math.sin(jam * 0.43) * 0.12 * turun
      ekor.rotation.z = Math.sin(jam * 2.1) * 0.22 * (1 - turun * 0.6)
      ekor.rotation.x = turun * 1.05
      if (!kekang) return
      kepala.updateWorldMatrix(true, false)
      badan.worldToLocal(kepala.localToWorld(ujung.copy(moncong)))
      const rentang = jepit((ujung.distanceTo(ikat) - 1.9) / 1.1, 0, 1)
      kekang.rentang(ujung, ikat, campur(0.3, 0.02, rentang), campur(0.2, 0.05, rentang))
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
