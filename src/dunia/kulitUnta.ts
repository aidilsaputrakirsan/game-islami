import * as T from 'three'
import { campur, jepit, pengacak } from './acak'
import { arahnya, BADAN, type Iris, titik } from './irisUnta'
import { PAHATAN } from './pahatanUnta'

// Kulit unta yang sudah dipahat oleh scripts/pahat-unta.mjs: satu permukaan yang menyatu, dengan bayangan lekukannya.
// Yang disimpan hanya separuh badan kiri. Separuh kanannya dicerminkan di sini.

/** Satuan letaknya di berkas: 1/8000. */
const SATUAN = 1 / 8000
function baca() {
  const isi = Uint8Array.from(atob(PAHATAN), (c) => c.charCodeAt(0)), [titiknya, sudut, baris, kolom] = new Uint16Array(isi.buffer, 0, 4)
  let di = 8
  const ambil = <A>(Jenis: { new (b: ArrayBuffer, di: number, n: number): A; BYTES_PER_ELEMENT: number }, n: number) => { const a = new Jenis(isi.buffer, di, n); di += n * Jenis.BYTES_PER_ELEMENT; return a }
  return { titiknya, baris, kolom, letak: ambil(Int16Array, titiknya * 3), alas: ambil(Int16Array, (baris + 1) * (kolom + 1) * 3), muka: ambil(Uint16Array, sudut), arah: ambil(Int8Array, titiknya * 3), tulang: ambil(Uint8Array, titiknya * 2), rupa: ambil(Uint8Array, titiknya * 3) }
}
let berkas: ReturnType<typeof baca> | undefined

/** Tulang kaki kiri berpasangan dengan tulang kaki kanan yang dibuat tepat sebelumnya. */
const pasangannya = (tulang: number) => (tulang > 4 ? tulang - 2 : tulang)

/** Seluruh kulit dan bulu panjangnya menjadi satu mesh yang digerakkan tulang. */
export function buatKulit(warna: string, tulang: T.Bone[]) {
  const { titiknya, letak, muka, arah, tulang: ikut, rupa } = (berkas ??= baca())
  const terang = new T.Color(warna), gelap = terang.clone().multiplyScalar(0.72), surai = terang.clone().multiply(new T.Color(0.36, 0.3, 0.26)), c = new T.Color()
  const pos: number[] = [], normal: number[] = [], rona: number[] = [], nomor: number[] = [], bobot: number[] = [], segi: number[] = []
  /** g: 0 = warna badan, 1 = lebih gelap, 2 = warna surai. bayang = seberapa terang lekukannya. */
  const tambah = (p: number[], n: number[], a: number, b: number, bagi: number, g: number, bayang: number) => {
    pos.push(...p)
    normal.push(...n)
    c.copy(terang).lerp(gelap, jepit(g, 0, 1)).lerp(surai, jepit(g - 1, 0, 1)).multiplyScalar(bayang)
    rona.push(c.r, c.g, c.b)
    nomor.push(a, b, 0, 0)
    bobot.push(1 - bagi, bagi, 0, 0)
    return pos.length / 3 - 1
  }
  const sisi = [1, -1].map((s) => Array.from({ length: titiknya }, (_, i) => {
    const x = letak[i * 3]
    // Titik di garis tengah dipakai bersama, supaya kedua belahannya menyambung.
    if (s < 0 && !x) return i
    const [a, b] = [ikut[i * 2], ikut[i * 2 + 1]].map(s < 0 ? pasangannya : (t) => t)
    return tambah([x * s * SATUAN, letak[i * 3 + 1] * SATUAN, letak[i * 3 + 2] * SATUAN], [(arah[i * 3] * s) / 127, arah[i * 3 + 1] / 127, arah[i * 3 + 2] / 127], a, b, rupa[i * 3] / 255, (rupa[i * 3 + 1] / 255) * 2, (rupa[i * 3 + 2] / 255) * 1.25)
  }))
  for (let i = 0; i < muka.length; i += 3) for (const [k, s] of sisi.entries()) segi.push(s[muka[i]], s[muka[i + 1 + k]], s[muka[i + 2 - k]])

  /** Seikat bulu yang melengkung dan meruncing. luar = arah menjauh dari kulit, arus = arah juntaiannya sampai ke ujung. */
  const ikal = (p: T.Vector3, luar: T.Vector3, arus: T.Vector3, tebal: number, t: number, g: number, angkat = 0.3) => {
    const i = Math.min(Math.floor(t), 3), j = Math.min(i + 1, 3), n = arus.length(), samping = arus.clone().cross(luar).normalize()
    const cincin = [[0, 1, 0.62], [0.5, 0.8, 0.9]].map(([f, w, bayang]) => {
      const q = p.clone().addScaledVector(arus, f).addScaledVector(luar, n * angkat * Math.sin(f * Math.PI))
      return [-1, 0, 1].map((k) => tambah(q.clone().addScaledVector(samping, k * tebal * w).addScaledVector(luar, k ? -tebal * 0.25 : tebal * w * 0.6).toArray(), luar.clone().addScaledVector(samping, k * 0.7).normalize().toArray(), i, j, t - i, g, bayang))
    })
    const ujung = tambah(p.clone().add(arus).toArray(), luar.toArray(), i, j, t - i, g - 0.5, 1)
    const [a, b] = cincin
    for (const k of [0, 1]) segi.push(a[k], a[k + 1], b[k], a[k + 1], b[k + 1], b[k], b[k], b[k + 1], ujung)
  }
  pasangBulu(ikal)

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rona, 3))
  geo.setAttribute('skinIndex', new T.Uint8BufferAttribute(nomor, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(bobot, 4))
  geo.setIndex(segi)
  const bahan = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })
  bahan.userData.tekstur = 'bulu'
  const mesh = new T.SkinnedMesh(geo, bahan)
  mesh.bind(new T.Skeleton(tulang))
  // Batas yang cukup untuk semua gerakannya, supaya tidak dihitung ulang.
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1.5, 0.4), 2.7)
  return mesh
}

/** Bulu panjang unta Arab: lebat di sepanjang tenggorokan, pendek di tengkuk, dan berjambul di ubun-ubun. Tanpa ini leher dan kepalanya tampak polos seperti tabung. */
function pasangBulu(ikal: (p: T.Vector3, luar: T.Vector3, arus: T.Vector3, tebal: number, t: number, g: number, angkat?: number) => void) {
  const acak = pengacak(17), LEHER = BADAN.slice(10), LANGKAH = 13
  for (let i = 0; i + 1 < LEHER.length; i++) for (let m = 0; m < LANGKAH; m++) {
    const r = LEHER[i].map((v, k) => campur(v ?? 0, LEHER[i + 1][k] ?? 0, m / LANGKAH)) as unknown as Iris, [ty, tz] = arahnya(LEHER, i), kulit = [...r.slice(0, 9), 1] as unknown as Iris
    // Berselang-seling, supaya helainya bertumpuk seperti bulu yang disisir ke bawah.
    for (const geser of m % 2 ? [-0.7, -0.34, 0, 0.34, 0.7] : [-0.9, -0.52, -0.17, 0.17, 0.52, 0.9]) {
      const s = -Math.PI / 2 + geser + (acak() - 0.5) * 0.2, n = 0.25 * (0.6 + acak() * 0.8) * (1 - Math.abs(geser) * 0.45)
      const p = new T.Vector3(...titik(kulit, ty, tz, s, 0.055 * Math.max(0, 1 - geser * geser * 1.3) - 0.008)), luar = new T.Vector3(...titik(kulit, ty, tz, s, 0.5)).sub(p).normalize()
      ikal(p, luar, new T.Vector3((acak() - 0.5) * 0.05, -ty * n, -tz * n).addScaledVector(luar, n * 0.2), 0.0085, r[6], 1.7 + acak() * 0.4 - Math.abs(geser) * 1.35, 0.16)
    }
    // Tengkuknya hanya berbulu pendek dan rapat.
    for (const geser of [-0.3, -0.1, 0.1, 0.3]) {
      const s = Math.PI / 2 + geser + (acak() - 0.5) * 0.2, n = 0.09 * (0.8 + acak() * 0.4), p = new T.Vector3(...titik(kulit, ty, tz, s, -0.01)), luar = new T.Vector3(...titik(kulit, ty, tz, s, 0.5)).sub(p).normalize()
      ikal(p, luar, new T.Vector3((acak() - 0.5) * 0.03, -ty * n, -tz * n).addScaledVector(luar, n * 0.16), 0.009, r[6], 0.6 + acak() * 0.4, 0.15)
    }
  }
  // Jambul di ubun-ubun: helai pendek yang rebah ke segala arah.
  for (let i = 0; i < 80; i++) {
    const a = i * 2.4, l = 0.0112 * Math.sqrt(i), p = new T.Vector3(Math.cos(a) * l, 3.028 - l * l * 2.2, 1.85 + Math.sin(a) * l * 1.5)
    ikal(p, new T.Vector3(Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35).normalize(), new T.Vector3(Math.cos(a) * 0.06, 0.004 + acak() * 0.014 - l * 0.4, Math.sin(a) * 0.075 + 0.02), 0.012, 3, 1.5 + acak() * 0.4, 0.12)
  }
  // Janggut di bawah rahang.
  for (let i = 0; i < 26; i++) {
    const x = ((i % 5) - 2) * 0.025 + (acak() - 0.5) * 0.02, z = 1.86 + (i / 25) * 0.24, n = 0.13 * (0.7 + acak() * 0.5) * (1 - (i / 25) * 0.4)
    ikal(new T.Vector3(x, 2.725 - Math.abs(x) * 0.2, z), new T.Vector3(x * 5, -0.6, 0.5).normalize(), new T.Vector3(x * 0.4, -n, -0.05), 0.013, 3, 1.4 + acak() * 0.4, 0.15)
  }
}

/** Alas pelana yang mengikuti punggung dan punuk. */
export function alasPelana() {
  const { baris, kolom, alas } = (berkas ??= baca()), uv: number[] = [], segi: number[] = [], n = kolom + 1
  for (let i = 0; i <= baris; i++) for (let k = 0; k <= kolom; k++) {
    uv.push(k / kolom, i / baris)
    if (i && k) { const d = n * i + k, c = d - 1, b = d - n, a = b - 1; segi.push(a, b, c, b, d, c) }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(Array.from(alas, (v) => v * SATUAN), 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(segi)
  geo.computeVertexNormals()
  return geo
}
