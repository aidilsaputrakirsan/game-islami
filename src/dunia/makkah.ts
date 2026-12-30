import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { campur, derau, halus, pengacak } from './acak'
import { benda, gabung, isiMangkuk, kain, tenda } from './benda'
import { matAus, matBatu, matKayu, pahat, pohonBerduri, tumpulkan } from './bentang'
import { buatBurung } from './burung'
import { buatKambing } from './hewan'
import { tempatWaktu } from './jamMatahari'
import { bahanJendela, permukiman, redupkan, setempat, sumur } from './kampung'
import { buatKebun, kurmaMuda, pohonKurma } from './kebun'
import { diJalur, lapang, letakRumah } from './medan'
import { KARANG, PELAMPUNG } from './pelayaran'
import type { IdLihat } from '../data/lihat'
import { buatKabah, type Lihat } from './tengara'
import { tempatTenda } from './tendaMalam'

export type Makkah = ReturnType<typeof buatMakkah>
const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })
/** Air di kolam dan mangkuk. riak = rapatnya riak: makin kecil wadahnya, makin rapat riaknya. */
const matAir = (riak: string, lain: T.MeshStandardMaterialParameters = {}) => { const m = new T.MeshStandardMaterial({ color: '#4b97a6', roughness: 0.32, userData: { tekstur: 'air' }, ...lain }); m.defines = { ...m.defines, RIAK: riak }; return m }
/** Jari-jari permukaan kolam. */
const KOLAM = 4.45
/** Letak empat mangkuk di halaman, dan banyaknya takaran yang membuat mangkuk penuh. */
export const MANGKUK = [-1.8, -0.6, 0.6, 1.8]
export const PENUH = 3
/** Dua lubang tanam di kebun. */
export const LUBANG = [-1.15, 1.15]

/** Perahu mainan dengan satu layar. Haluannya menghadap +z. */
export function buatPerahu() {
  const g = new T.Group(), kayu = mat('#8d5f38', { side: T.DoubleSide }), tua = mat('#5f3f26'), N = 8, L = 0.72, pos: number[] = [], idx: number[] = []
  for (let i = 0; i <= N; i++) {
    const s = (i / N) * 2 - 1, w = 0.27 * Math.pow(1 - Math.pow(Math.abs(s), 2.4), 0.6), bibir = 0.24 + 0.17 * s * s, z = s * L
    pos.push(-w, bibir, z, -w * 0.72, 0.03, z * 0.94, 0, -0.07 + 0.14 * s * s, z * 0.9, w * 0.72, 0.03, z * 0.94, w, bibir, z)
    if (i < N) for (let k = 0; k < 4; k++) { const a = i * 5 + k; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6) }
  }
  const badan = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(idx)
  badan.computeVertexNormals()
  const tambah = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; g.add(o) }
  tambah(badan, kayu, 0, 0, 0)
  tambah(new T.BoxGeometry(0.42, 0.03, 0.14), tua, 0, 0.2, -0.3)
  tambah(new T.BoxGeometry(0.44, 0.03, 0.14), tua, 0, 0.2, 0.2)
  tambah(new T.CylinderGeometry(0.022, 0.03, 1.25, 6), tua, 0, 0.68, 0.05)
  tambah(new T.CylinderGeometry(0.016, 0.016, 1.15, 5), tua, 0.02, 0.84, -0.06, 0.95)
  // Layar segitiga yang sedikit menggembung.
  const layar = new T.PlaneGeometry(1, 1, 6, 6), p = layar.attributes.position as T.BufferAttribute
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = (p.getY(i) + 0.5) * (1 - u); p.setXYZ(i, 0.02 + 0.34 * Math.sin(Math.PI * Math.min(1, v + u * 0.35)) * (1 - u * 0.6), 0.32 + v * 1.02 + u * 0.1, 0.5 - u * 1.12 - v * 0.2) }
  layar.computeVertexNormals()
  tambah(layar, kain('#fbf3e2', '#c96f3b', 2), 0, 0, 0)
  const o = gabung(g)
  o.scale.setScalar(1.12)
  return o
}

/** Batu kali yang sudah membulat karena air. rinci = 1 untuk yang kecil, 2 untuk yang besar. */
function batuKali(jari: number, rinci: number, benih: number) {
  const g = new T.IcosahedronGeometry(1, rinci), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = (Math.abs(x) ** 2.7 + Math.abs(y) ** 2.7 + Math.abs(z) ** 2.7) ** (1 / 2.7), k = (jari / n) * (0.9 + 0.24 * derau(x * 1.7 + benih, y * 1.7 + z * 1.3 + benih))
    p.setXYZ(i, x * k, y * k, z * k)
  }
  g.computeVertexNormals()
  return tumpulkan(g, 0.92)
}
/** Kolam berbibir batu, dengan batu karang dan dermaga kecil di seberang. */
function buatKolam(titik: ReturnType<typeof setempat>['titik'], muka: number, r: () => number) {
  // Batu tepinya batu kali: bulat, pipih, dan besarnya beragam. Yang besar berjajar rapat, dan yang kecil mengisi sela di luarnya.
  const grup = new T.Group(), diam = new T.Group(), BESAR = 46, n = BESAR + 30, bibir = new T.InstancedMesh(batuKali(0.44, 1, 83), matAus('#ffffff'), n), o = new T.Object3D(), warna = new T.Color()
  for (let i = 0; i < n; i++) {
    const kecil = i >= BESAR, a = ((kecil ? (i - BESAR + r()) / (n - BESAR) : (i + r() * 0.35) / BESAR)) * Math.PI * 2, j = KOLAM + (kecil ? 0.62 + r() * 0.5 : 0.1 + r() * 0.2), v = titik(Math.sin(a) * j, Math.cos(a) * j), s = kecil ? 0.34 + r() * 0.3 : 0.92 + r() * 0.42
    o.position.set(v.x, kecil ? v.y + 0.04 : Math.min(muka - 0.02, v.y + 0.2), v.z)
    o.rotation.set((r() - 0.5) * 0.4, a + (r() - 0.5) * 0.9, (r() - 0.5) * 0.4)
    o.scale.set(s * 1.12, s * (0.62 + r() * 0.3), s * (0.82 + r() * 0.25))
    o.updateMatrix()
    bibir.setMatrixAt(i, o.matrix)
    bibir.setColorAt(i, warna.set(['#a98f77', '#98806b', '#b89d82', '#8f7a69'][Math.floor(r() * 4)]))
  }
  bibir.castShadow = bibir.receiveShadow = true
  // Di tepi dan di sekitar batunya dangkal, jadi warnanya lebih muda.
  const cakram = new T.RingGeometry(0.01, KOLAM + 0.25, 44, 11).rotateX(-Math.PI / 2), pc = cakram.attributes.position, wc = new Float32Array(pc.count * 3), putar = titik(1, 0).sub(titik(0, 0)), arah = Math.atan2(-putar.z, putar.x)
  cakram.rotateY(arah)
  const batu = KARANG.map((k) => ({ p: titik(k.x, k.z).sub(titik(0, 0)), r: k.r }))
  for (let i = 0; i < pc.count; i++) {
    const x = pc.getX(i), z = pc.getZ(i), dalam = Math.min(halus(KOLAM, KOLAM - 2.3, Math.hypot(x, z)), ...batu.map((b) => halus(b.r * 0.8, b.r + 1, Math.hypot(x - b.p.x, z - b.p.z)))) * (0.88 + 0.12 * derau(x * 0.9 + 5, z * 0.9))
    warna.set('#a3cdb9').lerp(new T.Color('#2f7d93'), dalam).toArray(wc, i * 3)
  }
  cakram.setAttribute('color', new T.BufferAttribute(wc, 3))
  const air = new T.Mesh(cakram, matAir('2.1', { color: '#ffffff', vertexColors: true }))
  air.position.copy(titik(0, 0)).setY(muka)
  air.receiveShadow = true
  KARANG.forEach((k, i) => {
    const b = new T.Mesh(batuKali(1, 2, 91 + i), matAus('#94806f'))
    b.position.copy(titik(k.x, k.z)).setY(muka + 0.02)
    b.scale.set(k.r * 1.04, k.r * 0.84, k.r * 0.98)
    b.rotation.y = i * 1.7
    diam.add(b)
  })
  const ujung = PELAMPUNG[PELAMPUNG.length - 1], jauh = Math.hypot(ujung.x, ujung.z), kayu = matKayu('#8a6240'), dermaga = new T.Group()
  // Papannya tidak sama panjang, dan sedikit miring.
  for (let i = 0; i < 6; i++) { const p = new T.Mesh(new T.CapsuleGeometry(0.105, 0.78 + r() * 0.12, 2, 8).scale(1, 1, 0.42).rotateZ(Math.PI / 2), kayu); p.position.set((r() - 0.5) * 0.05, 0.2, i * 0.26); p.rotation.y = (r() - 0.5) * 0.08; dermaga.add(p) }
  for (const [x, z] of [[-0.42, 0], [0.42, 0], [-0.42, 1.3], [0.42, 1.3]]) { const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.065, 0.75, 9), kayu); p.position.set(x, 0.05, z); dermaga.add(p) }
  const bendera = benda.tiang()
  bendera.position.set(0.42, 0.2, 1.2)
  dermaga.add(bendera)
  const awal = titik((ujung.x / jauh) * (jauh + 0.55), (ujung.z / jauh) * (jauh + 0.55)), tepi = titik((ujung.x / jauh) * 6, (ujung.z / jauh) * 6)
  dermaga.position.copy(awal).setY(muka)
  dermaga.rotation.y = Math.atan2(tepi.x - awal.x, tepi.z - awal.z)
  diam.add(dermaga)
  grup.add(bibir, air, gabung(diam))
  return grup
}

/** Mangkuk yang isinya bisa naik sedikit demi sedikit. */
function mangkukAir() {
  const g = benda.mangkuk(), { o, isi, muka } = isiMangkuk(matAir('9.0'))
  g.add(o)
  g.scale.setScalar(1.05)
  /** k = 0 kosong, 1 penuh. */
  return { grup: g, isi, muka: () => muka() * g.scale.y }
}

/** Bidang di sebuah tempat lapang yang bernama. */
const bidang = (nama: string) => setempat(lapang.find((l) => l.nama === nama)!)
/** Tempat sebuah bagian dunia menitipkan bendanya. diam = benda yang tidak bergerak, digabung supaya ringan. */
type Wadah = { grup: T.Group; diam: T.Group; r: () => number }

/** Lembah kecil di balik bukit. Pohonnya berduri, bukan kurma, karena Makkah gersang. Yang bisa ditemukan di sana diberi bendera, dan benderanya baru terlihat setelah ditemukan. */
function tempatLembah({ grup, diam }: Wadah) {
  const tempat = bidang('lembah'), letak: [string, number, number, number][] = [['Kambing', 2.5, 1.9, 1.5], ['Tenda', -2.9, -2.9, 1.9], ['Sumur', 2.9, -3.1, 1.5], ['Tempayan', -2.5, 2.1, 1.3], ['Pohon berduri', 0, -5.6, 1.9]]
  const t = tenda(3, 2.6, 2.1, '#a8402f', '#f0d9a4'), s = sumur(), pohon = pohonBerduri(), isi: T.Object3D[] = [t, s, pohon]
  for (const [i, x, z] of [[0, 0, 0], [1, 0.95, 0.35], [2, 0.3, 0.95]]) { const o = benda.tempayan(); o.scale.setScalar(i ? 0.85 : 1.1); o.position.copy(tempat.titik(letak[3][1] + x - 0.4, letak[3][2] + z - 0.4)); diam.add(o) }
  isi.forEach((o, i) => { const [, x, z] = letak[[1, 2, 4][i]]; o.position.copy(tempat.titik(x, z)); o.rotation.y = tempat.putar + [0.35, 0, 0][i]; diam.add(o) })
  const kambing = [[0, 0, 0.6], [1.15, 0.65, -1.9], [-0.95, 0.85, 2.5]].map(([x, z, a], i) => {
    const k = buatKambing(['#efe6d6', '#8a6a50', '#d9c7a6'][i], i * 6 + 91)
    k.grup.position.copy(tempat.titik(letak[0][1] + x, letak[0][2] + z))
    k.grup.rotation.y = tempat.putar + a
    k.grup.scale.setScalar(i ? 0.95 : 1.15)
    grup.add(k.grup)
    return k
  })
  const temuan = letak.map(([nama, x, z, jari]) => {
    const bendera = benda.tiang()
    bendera.scale.setScalar(1.5)
    bendera.position.copy(tempat.titik(x + (x < 0 ? -1 : x > 1 ? 1.2 : 0.8), z + 1.7))
    bendera.rotation.y = tempat.putar
    grup.add(bendera)
    return { nama, tempat: tempat.titik(x, z, 0.5), jari, bendera }
  })
  return { tempat, temuan, setel(jadi: boolean) { temuan.forEach((x) => { x.bendera.visible = jadi }) }, gerak(jam: number) { kambing.forEach((k) => k.gerak(jam)) } }
}

function tempatKolam({ grup, r }: Wadah) {
  const tempat = bidang('kolam')
  // Permukaan airnya sedikit di atas tanah yang paling tinggi, supaya tidak ada tanah yang menyembul.
  const muka = Math.max(...Array.from({ length: 33 }, (_, i) => (i ? tempat.titik(Math.sin(i) * KOLAM * (i % 2 ? 1 : 0.6), Math.cos(i) * KOLAM * (i % 2 ? 1 : 0.6)).y : tempat.titik(0, 0).y))) + 0.24
  grup.add(buatKolam(tempat.titik, muka, r))
  const perahu = buatPerahu(), diAir = (p: { x: number; z: number }) => tempat.titik(p.x, p.z).setY(muka)
  grup.add(perahu)
  const labuh = (i: number) => {
    const p = PELAMPUNG[i], ke = i ? { x: p.x * 2, z: p.z * 2 } : PELAMPUNG[2], a = diAir(p), b = diAir(ke)
    perahu.position.copy(a)
    perahu.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
  }
  return {
    tempat, perahu, muka, diAir, labuh,
    setel(jadi: boolean) { labuh(jadi ? PELAMPUNG.length - 1 : 0) },
    // Perahunya mengangguk pelan di atas air.
    gerak(jam: number) { perahu.position.y = muka + Math.sin(jam * 1.7) * 0.025; perahu.rotation.z = Math.sin(jam * 1.3) * 0.045 },
  }
}

/** Halaman tempat membagi air: tikar, meja batu untuk kendi, dan empat mangkuk. */
function tempatHalaman({ grup, diam }: Wadah) {
  const tempat = bidang('halaman'), rata = Math.max(...[-2, 0, 2].flatMap((x) => [-0.6, 1].map((z) => tempat.titik(x, z).y))) + 0.13
  const tikar = benda.tikar(5.1, 1.5, '#3f6f86', '#f0e2c0'), meja = new T.Mesh(pahat(new T.CylinderGeometry(0.6, 0.72, 0.62, 9), 0.1, 52), matBatu('#b39878'))
  tikar.position.copy(tempat.titik(0, 0.45)).setY(rata)
  tikar.rotation.y = tempat.putar
  meja.position.copy(tempat.titik(0, -1.15)).setY(rata + 0.26)
  meja.castShadow = meja.receiveShadow = true
  grup.add(tikar)
  diam.add(meja)
  const kendi = benda.kendi(), rumahKendi = tempat.titik(0, -1.15).setY(rata + 0.56)
  kendi.scale.setScalar(1.15)
  grup.add(kendi)
  const mangkuk = MANGKUK.map((x) => {
    const m = mangkukAir()
    m.grup.position.copy(tempat.titik(x, 0.45)).setY(rata + 0.03)
    grup.add(m.grup)
    return m
  })
  /** Takaran tiap mangkuk saat terakhir dibagi. Tanpa pemain, isinya sama rata. */
  let takar = [2, 2, 2, 2]
  const letakKendi = () => { kendi.position.copy(rumahKendi); kendi.rotation.set(0, tempat.putar, 0) }
  return {
    tempat, mangkuk, kendi, rumahKendi, letakKendi,
    /** Mengingat hasil pembagian pemain, supaya isi mangkuknya tidak berubah selama kisahnya diceritakan. */
    ingatTakar(t: number[]) { takar = t },
    setel(jadi: boolean) { mangkuk.forEach((m, i) => m.isi(jadi ? takar[i] / PENUH : 0)); letakKendi() },
  }
}

/** Lubang yang baru digali: cekungan tanah lembap, dengan tanah gembur menumpuk di sekelilingnya dan beberapa gumpal yang tercecer. */
function lubangTanam(benih: number) {
  const S = 34, R: [number, number, string][] = [[0, 0.05, '#4b3322'], [0.2, 0.05, '#4b3322'], [0.34, 0.08, '#5b402b'], [0.42, 0.17, '#77563a'], [0.5, 0.24, '#8c6846'], [0.6, 0.2, '#96714c'], [0.74, 0.07, '#a07b54'], [0.86, -0.08, '#a8845c']]
  const pos: number[] = [], warna: number[] = [], idx: number[] = [], w = new T.Color()
  R.forEach(([jari, naik, c], k) => {
    for (let s = 0; s <= S; s++) {
      const a = (s / S) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), d = derau(x * 2.2 + benih * 9 + 4, z * 2.2 + 4) - 0.5, j = jari * (1 + d * 0.16 * halus(1, 5, k)), y = naik + (k > 2 && k < 7 ? d * 0.09 + (derau(x * 4 + benih, z * 4) - 0.5) * 0.035 : 0)
      pos.push(x * j, y, z * j)
      w.set(c).multiplyScalar(0.92 + derau(x * 9 + k, z * 9 + benih) * 0.16).toArray(warna, warna.length)
      if (k && s < S) { const q = (k - 1) * (S + 1) + s; idx.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1) }
    }
  })
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(warna, 3)).setIndex(idx)
  geo.computeVertexNormals()
  const semua = [geo.toNonIndexed()], r = pengacak(benih + 60)
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, j = campur(0.55, 0.98, r()), b = 0.03 + r() * 0.045, o = tumpulkan(pahat(new T.IcosahedronGeometry(b, 1), b * 0.5, i + 7), 0.7).translate(Math.cos(a) * j, campur(0.2, 0, halus(0.55, 0.95, j)), Math.sin(a) * j)
    w.set('#8f6b48').multiplyScalar(0.85 + r() * 0.3)
    o.deleteAttribute('uv').setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: o.attributes.position.count }, () => [w.r, w.g, w.b]).flat(), 3))
    semua.push(o)
  }
  return mergeGeometries(semua)
}

/**
 * Kebun kurma. Dua pohon mudanya ditanam sendiri oleh pemain. umur = sudah berapa hari sejak ia pertama kali menanam.
 * Pohon dari hari itu tetap ada di sisi lubang yang baru, dan makin tinggi setiap hari.
 */
function tempatKebun({ grup, diam }: Wadah, umur: number) {
  const tempat = bidang('kebun'), hinggap: T.Vector3[] = []
  for (const [x, z, h, b] of [[-3.7, -2.6, 4.6, 11], [3.5, -3, 5.2, 12], [0.2, -4.2, 4.1, 13], [-1.9, -5.2, 5, 14]]) { const o = pohonKurma(h, b); o.position.copy(tempat.titik(x, z)); diam.add(o); hinggap.push(...(o.userData.hinggap as T.Vector3[]).map((v) => v.clone().add(o.position))) }
  const lama = umur > 0 ? [[-5.1, -0.6, 41], [5, -0.9, 42]].map(([x, z, b]) => { const t = Math.min(4.6, 1.5 + umur * 0.4), k = Math.min(1, 0.52 + t * 0.105), o = pohonKurma(t / k, b, t > 3.4); o.scale.setScalar(k); o.position.copy(tempat.titik(x, z)); diam.add(o); return { tinggi: t } }) : []
  const lubang = LUBANG.map((x) => tempat.titik(x, 0))
  // Alas barang dibuat rata di atas tanah yang paling tinggi, supaya tikarnya tidak tertembus.
  const alas = Math.max(...[-3, -1.5, 0, 1.5, 3].flatMap((x) => [1.2, 2, 2.9].map((z) => tempat.titik(x, z).y))) + 0.14
  const gali = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, userData: { tekstur: 'batu' } })
  lubang.forEach((v, i) => { const o = new T.Mesh(lubangTanam(i), gali); o.position.copy(v); diam.add(o) })
  const tanaman = lubang.map((v, i) => {
    const o = kurmaMuda(21 + i)
    o.grup.position.copy(v).y += 0.08
    o.grup.rotation.y = i * 1.9
    grup.add(o.grup)
    return o
  })
  // Burungnya hinggap di sisi pohon yang menghadap pemain, dua di tiap pohon yang paling dekat.
  const depan = tempat.titik(0, 1).sub(tempat.titik(0, 0)).setY(0).normalize(), burung = buatBurung([0, 1, 2].flatMap((i) => hinggap.slice(i * 5, i * 5 + 5).sort((a, b) => b.dot(depan) - a.dot(depan)).slice(0, 2)), depan)
  grup.add(burung.grup)
  /** Baru saja ditanam, jadi burungnya terlihat datang. */
  let baru = false
  return {
    tempat, lubang, alas, tanaman, burung, lama,
    mulaiMenanam() { baru = true; burung.pergi(); tanaman.forEach((o) => o.tumbuh(0)) },
    setel(jadi: boolean) {
      tanaman.forEach((o) => o.tumbuh(jadi ? 1 : 0))
      if (jadi) burung.datang(!baru)
      else burung.pergi()
      baru = false
    },
  }
}

/** Pohon kurma di tepi jalan, dan bintang di langit malam, yang bisa dilihat dari dekat. */
function lihatKurma({ diam }: Wadah): Lihat {
  const { titik } = bidang('kurma'), T0 = 5, p = titik(0, 0), pohon = pohonKurma(T0, 51), q = diJalur(0.31)
  pohon.position.copy(p)
  diam.add(pohon)
  return { tempat: p, jangkau: 10.5, bingkai: { pusat: p.clone().setY(p.y + T0 * 0.72), dari: new T.Vector3(q.x - p.x, 0, q.z - p.z).normalize().setY(-0.12), lebar: 5, tinggi: 5.6 } }
}
function lihatBintang(): Lihat {
  const { x, z } = diJalur(0.12)
  // Kameranya di dekat tanah dan mendongak, jadi untanya di bawah dan bintangnya di atas.
  return { tempat: { x, z }, jangkau: 9, unta: true, bingkai: (u, tegak) => ({ pusat: new T.Vector3(u.x, u.y + 5.4, u.z), dari: new T.Vector3(-0.7, -0.55, 0.7), lebar: tegak ? 6 : 9, tinggi: 9.4 }) }
}

/**
 * Isi kelima babak dakwah di Makkah: sekitar Ka'bah, perkampungan, kebun di luar Makkah, lembah di malam hari, dan tenda pemain. Semuanya ilustrasi.
 * Ka'bah digambarkan tanpa orang. Bukit Shafa dan Aqabah tidak digambarkan.
 */
export function buatMakkah(babak: number, umurPohon = 0) {
  const grup = new T.Group(), diam = new T.Group(), r = pengacak(71 + babak), wadah = { grup, diam, r }, cahaya = bahanJendela()
  const lembah = babak === 0 ? tempatLembah(wadah) : undefined, tengara = babak === 0 ? buatKabah(bidang('tengara')) : undefined
  const kolam = babak === 1 ? tempatKolam(wadah) : undefined, halaman = babak === 1 ? tempatHalaman(wadah) : undefined, kebun = babak === 2 ? tempatKebun(wadah, umurPohon) : undefined
  const jam = babak === 3 ? tempatWaktu(bidang('waktu'), diam) : undefined, tenda = babak === 4 ? tempatTenda(bidang('tenda'), grup, diam) : undefined
  const lihat: Partial<Record<IdLihat, Lihat>> = babak === 2 ? { kurma: lihatKurma(wadah) } : babak === 3 ? { bintang: lihatBintang() } : {}
  grup.add(permukiman(letakRumah(), cahaya, r))
  if (kebun) grup.add(buatKebun(r))
  if (tengara) grup.add(tengara.grup)
  if (diam.children.length) grup.add(gabung(diam))
  return {
    grup, lembah, tengara, kolam, halaman, kebun, jam, tenda, lihat,
    /** Menyesuaikan dunia dengan jumlah bacaan yang sudah selesai di babak ini. */
    setel(selesai: number) {
      lembah?.setel(selesai > 0)
      kolam?.setel(selesai > 0)
      halaman?.setel(selesai > 1)
      kebun?.setel(selesai > 0)
      tenda?.setel(selesai > 0)
    },
    gerak(t: number, waktu: number) {
      lembah?.gerak(t)
      kolam?.gerak(t)
      kebun?.burung.gerak(t)
      tenda?.gerak(t)
      redupkan(cahaya, waktu)
    },
  }
}
