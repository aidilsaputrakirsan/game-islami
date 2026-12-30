import * as T from 'three'
import type { GambarHalaman } from '../data/skema'
import { lukisHalaman } from './halaman'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { campur, derau, fbm, halus, hash, jepit, pengacak } from './acak'
import { banyakPohon, batuan, cabang, diJalur, diLapang, hijau, hitam, lautan, luar, tinggi, tinggiDanJalur, tumbuh } from './medan'

const batuTua = new T.Color('#5c4b43'), batuMuda = new T.Color('#a3856c'), batuKelabu = new T.Color('#85786f')
/** Batu hitam di kedua sisi Madinah. */
const batuHitam = new T.Color('#4a4344')
const pasir = new T.Color('#c9a67c'), tapak = new T.Color('#e0c49c'), padang = new T.Color('#a3a45c')

/** Jarak dari tengah dunia ke pinggir tanahnya. */
const TEPI_TANAH = 165
/**
 * luas = panjang sisinya, dalam meter. Peta Bab 3 difoto dengan tanah yang lebih luas, supaya tepinya tidak kelihatan.
 * Titiknya dipakai bersama oleh segitiga di sekitarnya, jadi warna dan lekuknya mengalir, dan HP menghitung jauh lebih sedikit titik.
 */
export function buatTanah(ruas: number, luas = TEPI_TANAH * 2) {
  const geo = new T.PlaneGeometry(luas, luas, ruas, ruas).rotateX(-Math.PI / 2), p = geo.attributes.position as T.BufferAttribute, n = p.count, sela = ruas + 1
  /** Seberapa berbatu dan seberapa hijau tanahnya, untuk memilih teksturnya. */
  const lapis = new Float32Array(n * 2), tapaknya = new Float32Array(n), w = new Float32Array(n * 3), c = new T.Color()
  for (let i = 0; i < n; i++) {
    // Titik digeser supaya pola segitiganya tidak seperti kisi, dan di luar jalur dibuat kasar.
    const x = p.getX(i) + (hash(i, 5) - 0.5) * 0.9, z = p.getZ(i) + (hash(i, 6) - 0.5) * 0.9
    const { y, d, lebar, kasar } = tinggiDanJalur(x, z), gunung = batuan(x, z)
    p.setXYZ(i, x, y + (hash(i, 8) - 0.5) * (0.35 + 1.15 * gunung) * halus(lebar + 0.4, lebar + 3, d), z)
    lapis.set([gunung, hijau(x, z)], i * 2)
    // Pelataran tidak punya jalan yang rata. Tanahnya belang, bekas pijakan yang tidak beraturan.
    tapaknya[i] = (1 - halus(lebar * 0.55, lebar + 0.9, d)) * campur(0.85, 0.12 + 0.6 * halus(-0.25, 0.45, fbm(x * 0.09 + 31, z * 0.09)), kasar)
    w[i * 3] = campur(0.86, 0.82, kasar)
  }
  geo.setAttribute('lapis', new T.BufferAttribute(lapis, 2))
  geo.computeVertexNormals()
  const arah = geo.attributes.normal as T.BufferAttribute, petak = luas / ruas
  /** Tinggi rata-rata di sekitarnya dikurangi tinggi di titik itu. Positif = di celah atau di kaki tebing. */
  const cekung = (i: number, j: number) => {
    const kol = i % sela, bar = (i / sela) | 0, y = (a: number, b: number) => p.getY(jepit(bar + b, 0, ruas) * sela + jepit(kol + a, 0, ruas))
    return ((y(j, 0) + y(-j, 0) + y(0, j) + y(0, -j)) / 4 - p.getY(i)) / (petak * j)
  }
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), z = p.getZ(i), ny = arah.getY(i), gunung = lapis[i * 2], curam = (Math.sqrt(Math.max(0, 1 - ny * ny)) / Math.max(0.1, ny)) * 1.8
    c.copy(pasir).lerp(padang, lapis[i * 2 + 1] * 0.75).lerp(batuMuda, gunung)
    c.lerp(batuKelabu, gunung * halus(-0.1, 0.6, derau(x * 0.07 + 20, z * 0.07)) * 0.8)
    c.lerp(batuTua, gunung * halus(0.7, 2.6, curam) * 0.8)
    c.lerp(batuHitam, hitam(x, z) * 0.85)
    c.lerp(tapak, tapaknya[i])
    // Celah dan kaki tebing lebih gelap, dan punggungnya lebih terang, seperti batu yang terkena cahaya langit.
    c.multiplyScalar((w[i * 3] + hash(i, 7) * 0.22) * (1 - gunung * jepit(cekung(i, 1) * 0.3 + cekung(i, 3) * 0.45, -0.16, 0.5)))
    c.toArray(w, i * 3)
  }
  geo.setAttribute('color', new T.BufferAttribute(w, 3))
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, userData: { tekstur: 'tanah' } }))
  m.receiveShadow = m.castShadow = true
  m.name = 'tanah'
  return m
}

/** Barisan gunung di kejauhan. */
export function buatCakrawala() {
  const n = 170, baris = [150, 164, 180, 198, 218, 240, 264, 290, 320, 360, 420], pos: number[] = [], idx: number[] = [], w: number[] = [], c = new T.Color()
  for (let j = 0; j < baris.length; j++) for (let i = 0; i <= n; i++) {
    const a = ((i % n) / n) * Math.PI * 2, r = baris[j] + 9 * derau((i % n) * 0.7, j * 5)
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    const y = [-5, 4, 11, 19, 27, 38, 47, 55, 58, 40, -10][j] * (0.5 + 0.95 * (0.5 + 0.5 * fbm(x * 0.017, z * 0.017))) + (j ? 11 * derau(x * 0.045, z * 0.045) + 5 * derau(x * 0.13, z * 0.13) : 0)
    // Di arah laut tidak ada gunung, jadi cakrawalanya terbuka. Gunungnya melandai ke laut, tidak terpotong tegak.
    const laut = [-48, -24, 0, 24, 48].reduce((n, d) => n + lautan(x + d, z), 0) / 5
    // Titiknya jarang. Kalau satu titik menyembul dari tanah, bentuknya seperti limas, jadi yang masih di atas tanah disembunyikan di bawahnya.
    const terpendam = Math.max(Math.abs(x), Math.abs(z)) < TEPI_TANAH + 4 ? tinggi(jepit(x, -TEPI_TANAH, TEPI_TANAH), jepit(z, -TEPI_TANAH, TEPI_TANAH)) - 3 : Infinity
    pos.push(x, Math.min(campur(y, -22, laut), terpendam), z)
    c.copy(batuMuda).lerp(batuTua, 0.35 + 0.5 * hash(i, j + 40)).toArray(w, w.length)
  }
  for (let j = 0; j < baris.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + n + 1
    idx.push(a, a + 1, b, b, a + 1, b + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(w, 3)).setIndex(idx)
  geo.computeVertexNormals()
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, userData: { tekstur: 'gunung' } }))
  m.name = 'cakrawala'
  return m
}

/** Mengubah bentuk dasar jadi batu. Titik yang berimpit digeser sama, jadi permukaannya tidak robek. */
export function pahat<G extends T.BufferGeometry>(geo: G, kuat: number, benih: number): G {
  const p = geo.attributes.position as T.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const kx = Math.round(x * 50) + benih * 131, ky = Math.round(y * 50) * 7 + Math.round(z * 50) * 977
    p.setXYZ(i, x + (hash(kx, ky) - 0.5) * kuat, y + (hash(kx, ky + 1) - 0.5) * kuat, z + (hash(kx, ky + 2) - 0.5) * kuat)
  }
  geo.computeVertexNormals()
  return geo
}
/** Menumpulkan sudut: arah permukaan di tiap titik dibaurkan dengan bidang di sebelahnya. kadar: 0 = tegas, 1 = bulat. Jumlah segitiganya tetap. */
export function tumpulkan<G extends T.BufferGeometry>(geo: G, kadar = 0.6): G {
  const p = geo.attributes.position as T.BufferAttribute, n = geo.attributes.normal as T.BufferAttribute, jumlah = new Map<string, T.Vector3>(), v = new T.Vector3()
  const kunci = Array.from({ length: p.count }, (_, i) => `${Math.round(p.getX(i) * 1e3)},${Math.round(p.getY(i) * 1e3)},${Math.round(p.getZ(i) * 1e3)}`)
  kunci.forEach((k, i) => { v.fromBufferAttribute(n, i); const a = jumlah.get(k); if (a) a.add(v); else jumlah.set(k, v.clone()) })
  for (const a of jumlah.values()) a.normalize()
  kunci.forEach((k, i) => { v.fromBufferAttribute(n, i).lerp(jumlah.get(k)!, kadar).normalize(); n.setXYZ(i, v.x, v.y, v.z) })
  return geo
}
/** Batu yang bisa dipindahkan pemain memakai `matPejal`, karena tekstur ini menempel di tempat dan tidak ikut bergerak. */
export const matBatu = (warna = '#957a66', polos = false) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, userData: polos ? {} : { tekstur: 'batu' } })

/** Batu alam yang sudutnya sudah aus. Dipakai bersama `tumpulkan`. */
export const matAus = (warna = '#ffffff') => { const m = matBatu(warna); m.flatShading = false; return m }
/** Batu yang teksturnya ikut bergerak bersama bendanya. Dipakai bersama `tumpulkan`. */
export const matPejal = (warna: string) => new T.MeshStandardMaterial({ color: warna, roughness: 0.96, userData: { tekstur: 'pejal' } })
/** Kayu. Seratnya searah sumbu y bentuknya, jadi kayu yang rebah dibuat tegak dulu lalu diputar. */
export const matKayu = (warna = '#7a5436') => new T.MeshStandardMaterial({ color: warna, roughness: 0.9, userData: { tekstur: 'kayu' } })
/** Batu pahatan: balok yang sisinya tidak rata dan tepinya sudah aus. rinci = 1 untuk yang jauh, 2 untuk yang dilihat dari dekat. */
export const balok = (l: number, t: number, d: number, benih: number, rinci = 2, aus = 0.075) => tumpulkan(pahat(new RoundedBoxGeometry(l, t, d, rinci, aus), aus * 0.55, benih), 0.85)

function sebar(geo: T.BufferGeometry, mat: T.Material, jumlah: number, benih: number, taruh: (r: () => number, m: T.Object3D, w: T.Color) => boolean) {
  const mesh = new T.InstancedMesh(geo, mat, jumlah), r = pengacak(benih), o = new T.Object3D(), w = new T.Color()
  let n = 0
  for (let coba = 0; coba < jumlah * 6 && n < jumlah; coba++) {
    if (!taruh(r, o, w)) continue
    o.updateMatrix()
    mesh.setMatrixAt(n, o.matrix)
    mesh.setColorAt(n++, w)
  }
  mesh.count = n
  mesh.castShadow = mesh.receiveShadow = true
  mesh.computeBoundingSphere()
  return mesh
}

/** Batu di dekat jalan dibagi menjadi empat wilayah, jadi yang di belakang kamera tidak ikut digambar. Batu yang jauh di gunung cukup 20 segitiga, bukan 80. */
const WILAYAH = 4, JAUH = 20
/** kosong = tempat yang tidak boleh ditumpuki batu, selain jalur dan tempat lapang. */
export function buatBatu(banyak: number, kosong: (u: number) => boolean = () => false) {
  const grup = new T.Group(), isi: { m: T.Matrix4; w: T.Color }[][] = Array.from({ length: WILAYAH + 2 }, () => []), o = new T.Object3D()
  for (let v = 0; v < 3; v++) {
    const r = pengacak(90 + v)
    for (let coba = 0, n = 0; coba < banyak * 6 && n < banyak; coba++) {
      const a = r() * Math.PI * 2, j = 8 + Math.pow(r(), 0.7) * 128, x = Math.cos(a) * j, z = Math.sin(a) * j
      const besar = 0.35 + Math.pow(r(), 3) * (batuan(x, z) > 0.1 ? 2.9 : 1.2)
      const t = tinggiDanJalur(x, z)
      if (t.d < t.lebar + besar * 1.3 + 0.3 || kosong(t.u) || diLapang(x, z, besar)) continue
      o.position.set(x, t.y + besar * 0.12, z)
      o.scale.set(besar * (0.8 + r() * 0.6), besar * (0.6 + r() * 0.5), besar * (0.8 + r() * 0.6))
      o.rotation.set(r() * 0.5, r() * 6.3, r() * 0.5)
      o.updateMatrix()
      isi[luar(x, z) > JAUH ? WILAYAH + (n % 2) : Math.floor((a / (Math.PI * 2)) * WILAYAH) % WILAYAH].push({ m: o.matrix.clone(), w: new T.Color().copy(batuKelabu).lerp(batuMuda, r()).lerp(batuHitam, hitam(x, z) * 0.85) })
      n++
    }
  }
  const bentuk = isi.map((_, k) => tumpulkan(pahat(new T.IcosahedronGeometry(1, k < WILAYAH ? 1 : 0), 0.42, k + 1))), bahan = matAus()
  isi.forEach((daftar, k) => {
    if (!daftar.length) return
    const mesh = new T.InstancedMesh(bentuk[k], bahan, daftar.length)
    daftar.forEach(({ m, w }, i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, w) })
    mesh.castShadow = mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    grup.add(mesh)
  })
  return grup
}

/** Batu kecil di kedua tepi jalur sebagai penuntun, dan kerikil di atasnya. */
export function buatTepiJalur() {
  const grup = new T.Group(), n = 330, tepi = cabang.flatMap((c) => c.titik.slice(1).flatMap((q, i) => { const p = c.titik[i], d = Math.hypot(q.x - p.x, q.z - p.z); return [0, 0.5].map((t) => ({ x: campur(p.x, q.x, t), z: campur(p.z, q.z, t), ax: (q.x - p.x) / d, az: (q.z - p.z) / d, lebar: c.lebar })) }))
  let i = 0
  grup.add(sebar(tumpulkan(pahat(new T.DodecahedronGeometry(1, 0), 0.35, 4)), matAus(), n + tepi.length * 2, 61, (r, o, w) => {
    const k = i++, m = k - n
    if (m >= tepi.length * 2) return false
    const p = m < 0 ? diJalur((k + r() * 0.8) / n * 0.965) : tepi[m >> 1], sisi = (k % 2 ? 1 : -1) * (p.lebar + 0.55 + r() * 0.5), s = 0.13 + r() * r() * 0.34
    const x = p.x - p.az * sisi, z = p.z + p.ax * sisi, t = tinggiDanJalur(x, z)
    // Di pertigaan dan di pelataran tidak ada batu tepi, supaya jalannya terlihat terbuka.
    if (t.d < t.lebar + 0.2) return false
    o.position.set(x, tinggi(x, z) + s * 0.3, z)
    o.scale.set(s * (1 + r() * 0.5), s * (0.7 + r() * 0.4), s)
    o.rotation.set(0, r() * 6.3, 0)
    w.set('#b59a80').multiplyScalar(0.75 + r() * 0.35)
    return true
  }))
  grup.add(sebar(new T.TetrahedronGeometry(1, 0), matBatu('#ffffff'), 520, 62, (r, o, w) => {
    const p = diJalur(r()), sisi = (r() * 2 - 1) * p.lebar, s = 0.025 + r() * 0.06, x = p.x - p.az * sisi, z = p.z + p.ax * sisi
    o.position.set(x, tinggi(x, z) + 0.01, z)
    o.scale.setScalar(s)
    o.rotation.set(r() * 6, r() * 6, 0)
    w.set('#a58c74').multiplyScalar(0.7 + r() * 0.5)
    return true
  }))
  return grup
}

/** Batang yang bercabang seperti payung, sampai masuk ke dalam tajuknya. */
const batangDuri = () => {
  const ranting = ([[-0.5, 0.1, 2.75, 0.4], [0.75, 0.25, 2.85, -0.5], [0.1, -0.85, 2.8, 0.1], [1.25, -0.1, 2.5, 0]] as const).map(([x, z, y, geser]) => {
    const dari = new T.Vector3(geser * 0.08, 1.75, 0), arah = new T.Vector3(x, y, z).sub(dari), c = new T.CylinderGeometry(0.035, 0.085, arah.length(), 4, 1, true)
    return c.translate(0, arah.length() / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), arah.normalize())).translate(dari.x, dari.y, dari.z).toNonIndexed()
  })
  return mergeGeometries([pahat(new T.CylinderGeometry(0.1, 0.22, 2.3, 6, 3).translate(0, 1.15, 0), 0.14, 8), ...ranting].map((g) => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h }))
}
let petaDaun: T.CanvasTexture | undefined
/** Satu ranting penuh daun kecil di atas latar tembus pandang. Pojok kiri bawahnya putih penuh, dipakai oleh bagian yang tidak berlubang. */
function rantingDaun() {
  if (petaDaun) return petaDaun
  const k = document.createElement('canvas'), c = k.getContext('2d')!, r = pengacak(58)
  k.width = k.height = 128
  c.lineCap = 'round'
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.4, p = i % 2 ? 80 : 104, x = 64 + Math.cos(a) * p * 0.62, y = 120 + Math.sin(a) * p
    c.strokeStyle = '#8f8578'
    c.lineWidth = 2.5
    c.beginPath(); c.moveTo(64, 124); c.lineTo(x, y); c.stroke()
    for (let j = 2; j < 10; j++) for (const s of [-1, 1]) {
      const t = j / 9, g = 190 + Math.round(r() * 65)
      c.fillStyle = `rgb(${g}, ${g}, ${g})`
      c.beginPath(); c.ellipse(campur(64, x, t) + s * 5.5 * Math.sin(-a), campur(124, y, t) + s * 5.5 * Math.cos(a), 7, 2.9, a + s * 0.8, 0, 7); c.fill()
    }
  }
  // Tambalan polos untuk gumpal di tengah tajuk. Ranting tidak memakai bagian ini, lihat tepiRanting.
  c.fillStyle = '#fff'
  c.fillRect(0, 124, 4, 4)
  petaDaun = new T.CanvasTexture(k)
  petaDaun.colorSpace = T.SRGBColorSpace
  return petaDaun
}
/** Letak mendatar di gambar ranting, m = -1 di kiri dan 1 di kanan. Pojoknya dilewati, karena tambalan polosnya akan tampak seperti kotak kecil. */
const tepiRanting = (m: number) => 0.5 + m * 0.46
/**
 * Dedaunan dari ranting-ranting di sekeliling gumpal yang gelap, jadi tepinya tampak berdaun dan bukan seperti batu.
 * jari = separuh lebar, tinggi, dan panjangnya. Alasnya hampir rata. pangkal = tempat ranting-rantingnya mulai, 0 = di tengah dan 1 = di permukaan.
 */
function dedaunan(banyak: number, [jx, jy, jz]: [number, number, number], besar: number, benih: number, inti: number, pangkal: number) {
  const r = pengacak(benih), pos: number[] = [], nor: number[] = [], uv: number[] = [], warna: number[] = [], n = new T.Vector3(), p = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3()
  const gumpal = pahat(new T.IcosahedronGeometry(1, inti), 0.3, benih).getAttribute('position')
  for (let i = 0; i < gumpal.count; i++) {
    n.fromBufferAttribute(gumpal, i)
    pos.push(n.x * jx * pangkal, n.y * jy * pangkal, n.z * jz * pangkal)
    n.set(n.x / jx, n.y / jy, n.z / jz).normalize()
    nor.push(n.x, n.y, n.z)
    uv.push(0.016, 0.016)
    const t = 0.5 + Math.max(0, n.y) * 0.2
    warna.push(t, t, t)
  }
  for (let i = 0; i < banyak; i++) {
    const s = i * 2.4 + r(), y = campur(-0.35, 0.95, (i + r()) / banyak), d = Math.sqrt(1 - y * y) * (pangkal - 0.12 + r() * 0.24), u = besar * (0.75 + r() * 0.5), t = 0.78 + r() * 0.22
    p.set(Math.cos(s) * d * jx, y * jy * pangkal, Math.sin(s) * d * jz)
    // Rantingnya mengarah ke luar dan agak ke atas. Cahayanya mengikuti bulatnya tajuk, jadi tidak berkelap-kelip.
    n.set(p.x / jx ** 2, p.y / jy ** 2 + 0.25 / jy, p.z / jz ** 2).normalize()
    a.set(Math.cos(s) + (r() - 0.5) * 0.9, 0.25 + r() * 0.8 + Math.max(0, y) * 0.6, Math.sin(s) + (r() - 0.5) * 0.9).normalize()
    b.crossVectors(a, n).addScaledVector(n, (r() - 0.5) * 0.9).normalize()
    for (const [m, k] of [[-1, 0], [1, 0], [1, 2], [-1, 0], [1, 2], [-1, 2]]) {
      pos.push(p.x + (b.x * m + a.x * k) * u, p.y + (b.y * m + a.y * k) * u, p.z + (b.z * m + a.z * k) * u)
      nor.push(n.x, n.y, n.z)
      uv.push(tepiRanting(m), k / 2)
      warna.push(t, t, t * 0.95)
    }
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setAttribute('color', new T.Float32BufferAttribute(warna, 3))
}
/** Kedua sisi daun mendapat cahaya yang sama, supaya sisi belakangnya tidak menghitam. */
function matDaun(warna: string) {
  const m = new T.MeshStandardMaterial({ color: warna, vertexColors: true, roughness: 1, side: T.DoubleSide, map: rantingDaun(), alphaTest: 0.4 })
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;') }
  m.customProgramCacheKey = () => 'daun'
  return m
}
const tajukDuri = () => dedaunan(58, [2.3, 0.62, 2.3], 0.46, 9, 1, 0.7)
const HIJAU_GERSANG = '#8a8a52'
/** Satu pohon berduri yang berdiri sendiri. Alasnya di titik nol. */
export function pohonBerduri() {
  const g = new T.Group(), hijau = matDaun(HIJAU_GERSANG)
  g.add(new T.Mesh(batangDuri(), matBatu('#5d4634')), new T.Mesh(tajukDuri().translate(0.2, 3.05, 0), hijau), new T.Mesh(tajukDuri().scale(0.6, 0.6, 0.6).translate(1.3, 2.6, 0), hijau))
  g.children.forEach((m) => { m.castShadow = m.receiveShadow = true })
  return g
}
/**
 * Pohon siwak (Salvadora persica): pendek dan lebar, batangnya bengkok dan bercabang dari bawah, dan dahannya menjuntai hampir sampai tanah.
 * Buahnya bulat kecil dalam tandan. Yang muda kehijauan, lalu merah muda, dan yang matang hitam. Di game ukurannya dibesarkan supaya terlihat di layar HP.
 * Sisi yang dilihat pemain adalah +z.
 */
export function pohonSiwak() {
  const g = new T.Group(), r = pengacak(545), v = (x: number, y: number, z: number) => new T.Vector3(x, y, z), kayu: T.BufferGeometry[] = []
  const dahan = (a: T.Vector3, b: T.Vector3, c: T.Vector3, jari: number) => {
    const geo = new T.TubeGeometry(new T.QuadraticBezierCurve3(a, b, c), 7, jari, 6), p = geo.getAttribute('position'), n = 7
    // Makin ke ujung makin kecil. Tiap cincinnya 7 titik.
    for (let i = 0; i < p.count; i++) { const k = Math.floor(i / n) / 7, q = new T.QuadraticBezierCurve3(a, b, c).getPoint(k), s = 1 - 0.6 * k; p.setXYZ(i, q.x + (p.getX(i) - q.x) * s, q.y + (p.getY(i) - q.y) * s, q.z + (p.getZ(i) - q.z) * s) }
    kayu.push(pahat(geo.toNonIndexed(), 0.03, 31))
  }
  dahan(v(0, -0.25, 0), v(-0.42, 0.7, 0.1), v(-0.75, 1.95, 0), 0.19)
  dahan(v(0.12, -0.25, -0.05), v(0.55, 0.6, -0.1), v(0.85, 1.9, 0.1), 0.17)
  dahan(v(0.02, -0.2, -0.15), v(0.05, 0.8, -0.45), v(-0.1, 2.1, -0.75), 0.15)
  dahan(v(-0.3, 0.75, 0.1), v(-0.9, 1.15, 0.45), v(-1.35, 1.75, 0.55), 0.09)
  dahan(v(0.42, 0.7, 0), v(0.75, 1.2, 0.6), v(0.55, 1.95, 1.05), 0.09)
  const batang = mergeGeometries(kayu)
  batang.deleteAttribute('uv')
  g.add(new T.Mesh(batang, matKayu('#8a7560')))
  const hijau = matDaun('#8c9a58'), tajuk = [[0, 2.2, -0.05, 1], [-1, 1.95, 0.3, 0.62], [1.02, 1.95, 0.25, 0.66]].map(([x, y, z, k], i) => dedaunan(i ? 34 : 60, [1.75, 0.72, 1.45], i ? 0.62 : 0.5, 71 + i, 1, 0.72).scale(k, k, k).translate(x, y, z))
  // Juntaian: ranting yang pangkalnya di tepi tajuk dan ujungnya mengarah ke bawah.
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], warna: number[] = []
  for (let i = 0; i < 62; i++) {
    const a = i * 2.4 + r() * 0.3, jauh = 0.86 + r() * 0.24, x = Math.cos(a) * 1.9 * jauh, z = Math.sin(a) * 1.55 * jauh, atas = 2.15 - (jauh - 0.86) * 1.6 + r() * 0.2, panjang = 0.85 + r() * 0.7, l = 0.34 + r() * 0.12, ax = -Math.sin(a), az = Math.cos(a), keluar = 0.1 + r() * 0.16, t = 0.74 + r() * 0.24
    for (const [m, k] of [[-1, 0], [1, 1], [1, 0], [-1, 0], [-1, 1], [1, 1]]) {
      pos.push(x + ax * m * l + Math.cos(a) * keluar * k, atas - panjang * k, z + az * m * l + Math.sin(a) * keluar * k)
      nor.push(Math.cos(a) * 0.85, 0.52, Math.sin(a) * 0.85)
      uv.push(tepiRanting(m), k)
      warna.push(t, t, t * 0.95)
    }
  }
  const juntai = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setAttribute('color', new T.Float32BufferAttribute(warna, 3))
  g.add(new T.Mesh(mergeGeometries([...tajuk, juntai]), hijau))
  // Tandan buahnya di sisi depan, setinggi mata.
  const butir = new T.IcosahedronGeometry(1, 1), w = new T.Color(), buah: T.BufferGeometry[] = [], tambah = (x: number, y: number, z: number, jari: number, c: string) => {
    const o = butir.clone().scale(jari, jari, jari), n = o.getAttribute('position').count
    o.setAttribute('normal', new T.BufferAttribute(new Float32Array((butir.getAttribute('position') as T.BufferAttribute).array), 3))
    w.set(c)
    buah.push(o.translate(x, y, z).setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).map((_, i) => [w.r, w.g, w.b][i % 3]), 3)))
  }
  for (const [n, [x, y, z]] of ([[-1.15, 1.62, 1.35], [-0.62, 1.32, 1.68], [-0.1, 1.72, 1.72], [0.42, 1.36, 1.72], [0.95, 1.66, 1.5], [1.42, 1.3, 1.12], [-1.62, 1.25, 0.95]] as const).entries()) {
    for (let i = 0; i < 13; i++) {
      const k = i / 12, a = i * 2.4 + n, d = 0.105 * (1 - k * 0.55), matang = (i * 5 + n * 3) % 13
      tambah(x + Math.cos(a) * d, y - k * 0.42, z + Math.sin(a) * d, 0.05 + 0.012 * (matang > 5 ? 1 : 0), matang > 5 ? ['#241a2b', '#33203a'][i % 2] : matang > 2 ? ['#d8697f', '#c04a68'][i % 2] : '#dfe0b4')
    }
    const tangkai = new T.CylinderGeometry(0.012, 0.016, 0.6, 5).translate(x, y - 0.14, z).toNonIndexed(), m = tangkai.getAttribute('position').count
    w.set('#93905a')
    buah.push(tangkai.setAttribute('color', new T.BufferAttribute(new Float32Array(m * 3).map((_, i) => [w.r, w.g, w.b][i % 3]), 3)))
  }
  g.add(new T.Mesh(mergeGeometries(buah), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })))
  g.children.forEach((m) => { m.castShadow = m.receiveShadow = true })
  return g
}
/** Pohon berduri, semak, dan rumput di lembah. */
export function buatTumbuhan() {
  const grup = new T.Group()
  const batang = batangDuri(), tajuk = tajukDuri()
  const letak: { x: number; y: number; z: number; s: number; a: number }[] = []
  const r = pengacak(77)
  // Di daerah Makkah pohonnya jarang dan kecil. Yang disebut haditsnya tumbuhan berduri (al-Bukhari 1834) dan rumput idzkhir (al-Bukhari 1889).
  const banyak = banyakPohon(), gersang = banyak < 20
  for (let i = 0; i < 160 && letak.length < banyak; i++) {
    const { x, z } = tumbuh(r, false), t = tinggiDanJalur(x, z)
    if (t.d > t.lebar + 3 && !diLapang(x, z, 3) && letak.every((l) => Math.hypot(l.x - x, l.z - z) > 9)) letak.push({ x, z, y: t.y, s: (0.8 + r() * 0.7) * (gersang ? 0.72 : 1), a: r() * 6 })
  }
  const pasang = (geo: T.BufferGeometry, mat: T.Material, dy: number, dx: number, k: number) => {
    let i = 0
    return sebar(geo, mat, letak.length, 5, (acak, o, w) => {
      const l = letak[i++]
      if (!l) return false
      o.position.set(l.x + Math.cos(l.a) * dx * l.s, l.y + dy * l.s, l.z + Math.sin(l.a) * dx * l.s)
      o.scale.setScalar(l.s * k)
      o.rotation.set(0, l.a, 0)
      w.setHSL(0, 0, 0.85 + acak() * 0.15)
      return true
    })
  }
  const hijau = matDaun(gersang ? HIJAU_GERSANG : '#7d8a4c')
  grup.add(pasang(batang, matBatu('#5d4634'), -0.1, 0, 1), pasang(tajuk, hijau, 3.05, 0.2, 1), pasang(tajuk, hijau, 2.6, 1.3, 0.6))
  const semak = dedaunan(20, [0.5, 0.42, 0.5], 0.27, 12, 0, 0.42)
  grup.add(sebar(semak, matDaun(gersang ? '#a59a6c' : '#98995c'), gersang ? 60 : 150, 33, (acak, o, w) => {
    const { x, z } = tumbuh(acak, true), t = tinggiDanJalur(x, z)
    if (t.d < t.lebar * 0.8 + 0.8 || diLapang(x, z)) return false
    o.position.set(x, t.y + 0.1, z)
    o.scale.set(0.6 + acak(), 0.5 + acak() * 0.5, 0.6 + acak())
    o.rotation.y = acak() * 6
    w.setHSL(0, 0, 0.75 + acak() * 0.25)
    return true
  }))
  if (gersang) {
    const idzkhir = sebar(rumpun(1.5), new T.MeshStandardMaterial({ color: '#b3a468', flatShading: true, roughness: 1 }), 110, 35, (acak, o, w) => {
      const { x, z } = tumbuh(acak, true), t = tinggiDanJalur(x, z)
      if (t.d < t.lebar + 0.3 || diLapang(x, z, -1)) return false
      o.position.set(x, t.y - 0.03, z)
      o.scale.setScalar(0.8 + acak() * 0.8)
      o.rotation.set(0, acak() * 6, 0)
      w.setHSL(0.13, 0.2, 0.75 + acak() * 0.25)
      return true
    })
    idzkhir.castShadow = false
    grup.add(idzkhir)
  }
  return grup
}
/** Serumpun rumput. mekar = seberapa lebar helainya merebah. */
const rumpun = (mekar = 1) => mergeGeometries(Array.from({ length: 7 }, (_, i) => {
  const a = i * 2.4, r = 0.05 * Math.sqrt(i)
  return new T.ConeGeometry(0.045, 0.42 + (i % 3) * 0.12, 3).translate(0, 0.24, 0).rotateX(Math.sin(a) * r * 3.4 * mekar).rotateZ(-Math.cos(a) * r * 3.4 * mekar).translate(Math.cos(a) * r, 0, Math.sin(a) * r)
}))

/** Rumpun rumput di padang. Di bentang yang tandus tidak ada yang tumbuh. */
export function buatRumput(banyak: number, warna = '#8f9c4a') {
  const mesh = sebar(rumpun(), new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1 }), banyak, 71, (r, o, w) => {
    const { x, z } = tumbuh(r, true), t = tinggiDanJalur(x, z)
    if (t.d < t.lebar + 0.4 || hijau(x, z) < 0.25 + r() * 0.5 || diLapang(x, z, -1.2)) return false
    o.position.set(x, t.y - 0.02, z)
    o.scale.setScalar(0.6 + r() * 0.6)
    o.rotation.y = r() * 6
    w.setHSL(0.17 + r() * 0.06, 0.35, 0.72 + r() * 0.2)
    return true
  })
  // Bayangan rumput terlalu kecil untuk terlihat, tetapi berat untuk HP.
  mesh.castShadow = false
  return mesh
}

/** Gua dari bongkah batu yang saling bersandar. Bagian dalamnya sengaja kosong. */
export function buatGua() {
  const g = diJalur(1), r = Math.hypot(g.x, g.z), grup = new T.Group()
  const kx = -g.x / r, kz = -g.z / r
  grup.position.set(g.x + kx * 7.4, g.y, g.z + kz * 7.4)
  grup.rotation.y = Math.atan2(-kx, -kz)
  const taruh = (geo: T.BufferGeometry, mat: T.Material, p: number[], rot: number[]) => {
    const m = new T.Mesh(geo, mat)
    m.position.fromArray(p)
    m.rotation.set(rot[0], rot[1], rot[2])
    m.castShadow = m.receiveShadow = true
    grup.add(m)
  }
  const a = matBatu('#9c806a'), b = matBatu('#8a6f5c'), c = matBatu('#ab8e76')
  const papan = (x: number, y: number, z: number, benih: number) => pahat(new T.BoxGeometry(x, y, z, 3, 3, 3), 0.55, benih)
  taruh(papan(2.6, 6, 6.6, 21), a, [-2.75, 2, -0.6], [0.04, 0.12, -0.3])
  taruh(papan(2.9, 5.6, 6.8, 22), b, [2.9, 1.8, -0.8], [-0.03, -0.14, 0.34])
  taruh(papan(7.6, 1.9, 7.2, 23), c, [0.25, 4.75, -1], [0.07, 0.08, 0.13])
  taruh(papan(5.4, 5, 1.6, 24), new T.MeshStandardMaterial({ color: '#2a2226', flatShading: true, roughness: 1 }), [0, 1.8, -3.4], [0, 0, 0])
  const bongkah = (s: number, benih: number) => pahat(new T.IcosahedronGeometry(s, 1), s * 0.4, benih)
  taruh(bongkah(2.9, 31), b, [-5.6, 1, -0.4], [0.3, 0.4, 0])
  taruh(bongkah(3.3, 32), a, [6, 1.1, -1.2], [0, 1.2, 0.2])
  taruh(bongkah(2.6, 33), a, [-2.6, 6.2, -2.8], [0.2, 0, 0.4])
  taruh(bongkah(3, 34), b, [2.8, 6.2, -3.4], [0.5, 0.8, 0])
  taruh(bongkah(1, 35), c, [-3.1, 0.2, 3.3], [0, 0, 0.3])
  taruh(bongkah(0.8, 36), c, [3.5, 0.15, 3.5], [0.4, 0, 0])
  return grup
}

/** Halaman kitab: kosong, dengan bingkai tipis berwarna emas. Tulisannya sengaja tidak ditiru. */
let halaman: T.CanvasTexture | undefined
function gambarHalaman() {
  if (halaman) return halaman
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = 256
  k.height = 144
  c.fillStyle = '#f3e8ce'
  c.fillRect(0, 0, 256, 144)
  c.strokeStyle = '#c0914a'
  c.lineWidth = 4
  c.strokeRect(15, 14, 226, 116)
  c.lineWidth = 1.5
  c.strokeRect(22, 21, 212, 102)
  c.fillStyle = '#c0914a'
  for (const x of [15, 241]) for (const y of [14, 130]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill() }
  halaman = new T.CanvasTexture(k)
  halaman.colorSpace = T.SRGBColorSpace
  halaman.anisotropy = 4
  return halaman
}

/** Penanda pos: rehal (penyangga kitab) di atas batu datar, dengan lingkaran di tanah untuk pos yang aktif. */
export function buatPenanda(x: number, z: number, hadap: number) {
  const grup = new T.Group()
  grup.position.set(x, tinggi(x, z), z)
  // Kitab terbuka ke kiri dan kanan pembaca yang datang dari jalur.
  grup.rotation.y = hadap + Math.PI / 2
  const kayu = new T.MeshStandardMaterial({ color: '#6b4428', flatShading: true, roughness: 0.8 })
  const kertas = new T.MeshStandardMaterial({ map: gambarHalaman(), emissive: '#f1c98a', emissiveIntensity: 0.25, flatShading: true, roughness: 0.9 })
  const tambah = (geo: T.BufferGeometry, mat: T.Material, y: number, zz: number, rx: number) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(0, y, zz)
    m.rotation.x = rx
    m.castShadow = true
    m.receiveShadow = true
    grup.add(m)
  }
  tambah(pahat(new T.CylinderGeometry(0.72, 0.85, 0.7, 7, 1), 0.14, 51), matBatu('#a58a73'), 0.3, 0, 0)
  tambah(new T.BoxGeometry(0.74, 0.62, 0.05), kayu, 0.9, 0, 0.62)
  tambah(new T.BoxGeometry(0.74, 0.62, 0.05), kayu, 0.9, 0, -0.62)
  tambah(new T.BoxGeometry(0.64, 0.05, 0.36), kertas, 1.15, 0.17, 0.42 - 0.95)
  tambah(new T.BoxGeometry(0.64, 0.05, 0.36), kertas, 1.15, -0.17, 0.95 - 0.42)
  /** Satu gambar yang terbentang di kedua halaman. Dibuat hanya kalau kisahnya punya gambar. */
  let lembar: T.Group | undefined
  const bahan = new T.MeshStandardMaterial({ emissive: '#ffffff', emissiveIntensity: 0.5, roughness: 0.9 })
  const siapkanLembar = () => {
    const g = new T.Group()
    // Pembaca datang dari arah -x, jadi atas halamannya ke +x dan kanannya ke +z.
    for (const s of [-1, 1]) {
      const geo = new T.PlaneGeometry(0.36, 0.64).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (s > 0 ? 1 : 0)) / 2)
      const o = new T.Mesh(geo.translate(0, 0.0275, 0), bahan)
      o.position.set(0, 1.15, s * 0.17)
      o.rotation.x = s * (0.42 - 0.95)
      o.receiveShadow = true
      g.add(o)
    }
    grup.add(g)
    return g
  }
  const cincin = new T.Mesh(
    new T.RingGeometry(1.25, 1.42, 40).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
  )
  cincin.position.y = 0.09
  grup.add(cincin)
  return {
    grup, cincin,
    /** Gambar yang tampil di halamannya. null = halamannya kosong. */
    gambar(apa: GambarHalaman | null) {
      if (apa) { lembar ??= siapkanLembar(); bahan.map = bahan.emissiveMap = lukisHalaman(apa); bahan.needsUpdate = true }
      if (lembar) lembar.visible = !!apa
    },
  }
}
