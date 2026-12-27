import * as T from 'three'
import { campur, pengacak } from './acak'
import { benda, butirKurma, gabung, kain, tenda } from './benda'
import { matBatu, pahat } from './bentang'
import { buatKambing } from './hewan'
import { bahanJendela, permukiman, redupkan, setempat } from './kampung'
import { lapang } from './medan'
import { sumur } from './padang'
import { KARANG, PELAMPUNG } from './pelayaran'

export type Makkah = ReturnType<typeof buatMakkah>
const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })
const AIR = { color: '#3d8ba0', roughness: 0.5, metalness: 0 }
/** Jari-jari permukaan kolam. */
const KOLAM = 4.45
/** Letak empat mangkuk di halaman, dan banyaknya takaran yang membuat mangkuk penuh. */
export const MANGKUK = [-1.8, -0.6, 0.6, 1.8]
export const PENUH = 3
/** Dua lubang tanam di kebun. */
export const LUBANG = [-1.15, 1.15]

/** Pohon kurma. Alasnya di titik nol, dan tingginya sekitar `t` meter. */
export function pohonKurma(t: number, benih: number, berbuah = true) {
  const g = new T.Group(), r = pengacak(benih), batang = mat('#8a6a4a'), daun = mat('#6f8f3d', { side: T.DoubleSide }), muda = mat('#86a64a', { side: T.DoubleSide }), tangkai = mat('#e2b04a')
  const condong = (r() - 0.5) * 0.5, RUAS = 7, di = (k: number) => new T.Vector3(condong * k * k * t * 0.32, k * t, 0)
  for (let i = 0; i < RUAS; i++) {
    const a = di(i / RUAS), b = di((i + 1) / RUAS), o = new T.Mesh(new T.CylinderGeometry(0.15 * campur(1.1, 0.8, i / RUAS), 0.12 * campur(1.1, 0.8, i / RUAS), a.distanceTo(b) * 1.04, 7), batang)
    o.position.copy(a).lerp(b, 0.5)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    g.add(o)
  }
  const puncak = di(1), banyak = 13
  for (let i = 0; i < banyak; i++) {
    // Pelepah: bilah yang melengkung turun, dengan lipatan di tengahnya supaya tampak seperti atap.
    const atas = i % 3 === 0, p = (atas ? 1.35 : 1.75) * (0.9 + r() * 0.25), naik = atas ? 0.95 : 0.42, pos: number[] = [], idx: number[] = [], N = 6
    for (let k = 0; k <= N; k++) {
      const u = k / N, x = p * u, y = p * (naik * u - (atas ? 0.85 : 0.95) * u * u), l = 0.24 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12))
      pos.push(x, y - l * 0.45, -l, x, y, 0, x, y - l * 0.45, l)
      if (k < N) { const q = k * 3; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4) }
    }
    const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(idx)
    geo.computeVertexNormals()
    const o = new T.Mesh(geo, atas ? muda : daun)
    o.position.copy(puncak)
    o.rotation.y = (i / banyak) * Math.PI * 2 + r() * 0.3
    g.add(o)
  }
  // Tandannya berupa butir-butir di ujung tangkai kuning, sama dengan kurma di keranjang.
  if (berbuah) for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + r(), luar = new T.Vector3(Math.cos(a), 0, Math.sin(a)), ujung = puncak.clone().addScaledVector(luar, 0.42).setY(puncak.y - 0.42), pangkal = puncak.clone().addScaledVector(luar, 0.08)
    const o = new T.Mesh(new T.CylinderGeometry(0.02, 0.025, pangkal.distanceTo(ujung), 5), tangkai)
    o.position.copy(pangkal).lerp(ujung, 0.5)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pangkal.sub(ujung).normalize())
    g.add(o)
    for (let k = 0; k < 9; k++) {
      const s = k * 2.4, l = 0.05 * Math.sqrt(k)
      g.add(butirKurma(k + i, ujung.clone().add(new T.Vector3(Math.cos(s) * l, 0.09 - k * 0.032, Math.sin(s) * l)), new T.Vector3(-Math.cos(s) * 0.5, 1, -Math.sin(s) * 0.5), 0.95))
    }
  }
  return gabung(g)
}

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

/** Kolam berbibir batu, dengan batu karang dan dermaga kecil di seberang. */
function buatKolam(titik: ReturnType<typeof setempat>['titik'], muka: number, r: () => number) {
  const grup = new T.Group(), diam = new T.Group(), n = 62, bibir = new T.InstancedMesh(pahat(new T.IcosahedronGeometry(0.42, 1), 0.2, 83), matBatu('#a68c74'), n), o = new T.Object3D()
  for (let i = 0; i < n; i++) {
    const a = ((i + r() * 0.4) / n) * Math.PI * 2, j = KOLAM + 0.12 + r() * 0.3, v = titik(Math.sin(a) * j, Math.cos(a) * j)
    o.position.set(v.x, Math.min(muka + 0.02, v.y + 0.3), v.z)
    o.rotation.set(r() * 3, r() * 6, r() * 3)
    o.scale.set(1 + r() * 0.4, 0.8 + r() * 0.4, 1 + r() * 0.4)
    o.updateMatrix()
    bibir.setMatrixAt(i, o.matrix)
  }
  bibir.castShadow = bibir.receiveShadow = true
  const air = new T.Mesh(new T.CircleGeometry(KOLAM + 0.25, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial(AIR))
  air.position.copy(titik(0, 0)).setY(muka)
  air.receiveShadow = true
  KARANG.forEach((k, i) => {
    const b = new T.Mesh(pahat(new T.IcosahedronGeometry(1, 1), 0.36, 91 + i), matBatu('#8d7a6c'))
    b.position.copy(titik(k.x, k.z)).setY(muka + 0.06)
    b.scale.set(k.r, k.r * 0.85, k.r)
    b.rotation.y = i * 1.7
    diam.add(b)
  })
  const ujung = PELAMPUNG[PELAMPUNG.length - 1], jauh = Math.hypot(ujung.x, ujung.z), kayu = mat('#7a5534'), dermaga = new T.Group()
  for (let i = 0; i < 6; i++) { const p = new T.Mesh(new T.BoxGeometry(0.95, 0.07, 0.23), kayu); p.position.set(0, 0.2, i * 0.26); dermaga.add(p) }
  for (const [x, z] of [[-0.42, 0], [0.42, 0], [-0.42, 1.3], [0.42, 1.3]]) { const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.75, 6), kayu); p.position.set(x, 0.05, z); dermaga.add(p) }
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
  const g = benda.mangkuk(), air = new T.Mesh(new T.CircleGeometry(1, 18).rotateX(-Math.PI / 2), new T.MeshStandardMaterial(AIR))
  g.add(air)
  g.scale.setScalar(1.05)
  return {
    grup: g,
    /** k = 0 kosong, 1 penuh. */
    isi(k: number) { air.visible = k > 0.01; air.position.y = campur(0.09, 0.3, k); air.scale.setScalar(campur(0.24, 0.5, Math.sqrt(k))) },
  }
}

/**
 * Bukit-bukit di sekitar Makkah: lembah kecil di balik bukit, kolam, halaman, kebun, dan rumah-rumah. Semuanya ilustrasi.
 * Ka'bah, Bukit Shafa, dan Aqabah tidak digambarkan.
 */
export function buatMakkah() {
  const [tLembah, tKolam, tHalaman, tKebun, ...desa] = lapang, grup = new T.Group(), cahaya = bahanJendela(), r = pengacak(71), diam = new T.Group()
  const lembah = setempat(tLembah), kolam = setempat(tKolam), halaman = setempat(tHalaman), kebun = setempat(tKebun)
  grup.add(permukiman(desa, cahaya, r))

  // Yang bisa ditemukan di balik bukit. Benderanya baru terlihat setelah ditemukan.
  const letak: [string, number, number, number][] = [['Kambing', 2.5, 1.9, 1.5], ['Tenda', -2.9, -2.9, 1.9], ['Sumur', 2.9, -3.1, 1.5], ['Tempayan', -2.5, 2.1, 1.3], ['Pohon kurma', 0, -5.6, 1.9]]
  const t = tenda(3, 2.6, 2.1, '#a8402f', '#f0d9a4'), s = sumur(), pohon = pohonKurma(3, 5), isi: T.Object3D[] = [t, s, pohon]
  for (const [i, x, z] of [[0, 0, 0], [1, 0.95, 0.35], [2, 0.3, 0.95]]) { const o = benda.tempayan(); o.scale.setScalar(i ? 0.85 : 1.1); o.position.copy(lembah.titik(letak[3][1] + x - 0.4, letak[3][2] + z - 0.4)); diam.add(o) }
  isi.forEach((o, i) => { const [, x, z] = letak[[1, 2, 4][i]]; o.position.copy(lembah.titik(x, z)); o.rotation.y = lembah.putar + [0.35, 0, 0][i]; diam.add(o) })
  const kambing = [[0, 0, 0.6], [1.15, 0.65, -1.9], [-0.95, 0.85, 2.5]].map(([x, z, a], i) => {
    const k = buatKambing(['#efe6d6', '#8a6a50', '#d9c7a6'][i], i * 6 + 91)
    k.grup.position.copy(lembah.titik(letak[0][1] + x, letak[0][2] + z))
    k.grup.rotation.y = lembah.putar + a
    k.grup.scale.setScalar(i ? 0.95 : 1.15)
    grup.add(k.grup)
    return k
  })
  const temuan = letak.map(([nama, x, z, jari]) => {
    const bendera = benda.tiang()
    bendera.scale.setScalar(1.5)
    bendera.position.copy(lembah.titik(x + (x < 0 ? -1 : x > 1 ? 1.2 : 0.8), z + 1.7))
    bendera.rotation.y = lembah.putar
    grup.add(bendera)
    return { nama, tempat: lembah.titik(x, z, 0.5), jari, bendera }
  })

  // Permukaan airnya sedikit di atas tanah yang paling tinggi, supaya tidak ada tanah yang menyembul.
  const muka = Math.max(...Array.from({ length: 33 }, (_, i) => (i ? kolam.titik(Math.sin(i) * KOLAM * (i % 2 ? 1 : 0.6), Math.cos(i) * KOLAM * (i % 2 ? 1 : 0.6)).y : kolam.titik(0, 0).y))) + 0.24
  grup.add(buatKolam(kolam.titik, muka, r))
  const perahu = buatPerahu(), diAir = (p: { x: number; z: number }) => kolam.titik(p.x, p.z).setY(muka)
  grup.add(perahu)
  const labuh = (i: number) => {
    const p = PELAMPUNG[i], ke = i ? { x: p.x * 2, z: p.z * 2 } : PELAMPUNG[2], a = diAir(p), b = diAir(ke)
    perahu.position.copy(a)
    perahu.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
  }

  // Halaman tempat membagi air: tikar, meja batu untuk kendi, dan empat mangkuk.
  const rata = Math.max(...[-2, 0, 2].flatMap((x) => [-0.6, 1].map((z) => halaman.titik(x, z).y))) + 0.13
  const tikar = benda.tikar(5.1, 1.5, '#3f6f86', '#f0e2c0'), meja = new T.Mesh(pahat(new T.CylinderGeometry(0.6, 0.72, 0.62, 9), 0.1, 52), matBatu('#b39878'))
  tikar.position.copy(halaman.titik(0, 0.45)).setY(rata)
  tikar.rotation.y = halaman.putar
  meja.position.copy(halaman.titik(0, -1.15)).setY(rata + 0.26)
  meja.castShadow = meja.receiveShadow = true
  grup.add(tikar)
  diam.add(meja)
  const kendi = benda.kendi(), rumahKendi = halaman.titik(0, -1.15).setY(rata + 0.56)
  kendi.scale.setScalar(1.15)
  grup.add(kendi)
  const mangkuk = MANGKUK.map((x) => {
    const m = mangkukAir()
    m.grup.position.copy(halaman.titik(x, 0.45)).setY(rata + 0.03)
    grup.add(m.grup)
    return m
  })

  // Kebun kurma. Dua pohon mudanya ditanam sendiri oleh pemain.
  for (const [x, z, h, b] of [[-3.7, -2.6, 4.6, 11], [3.5, -3, 5.2, 12], [0.2, -4.2, 4.1, 13], [-1.9, -5.2, 5, 14]]) { const o = pohonKurma(h, b); o.position.copy(kebun.titik(x, z)); diam.add(o) }
  const lubang = LUBANG.map((x) => kebun.titik(x, 0))
  // Alas barang dibuat rata di atas tanah yang paling tinggi, supaya tikarnya tidak tertembus.
  const alasKebun = Math.max(...[-3, -1.5, 0, 1.5, 3].flatMap((x) => [1.2, 2, 2.9].map((z) => kebun.titik(x, z).y))) + 0.14
  for (const v of lubang) {
    const tepi = new T.Mesh(pahat(new T.TorusGeometry(0.44, 0.15, 6, 14).rotateX(Math.PI / 2), 0.07, 97), mat('#8f6a45')), dalam = new T.Mesh(new T.CircleGeometry(0.4, 14).rotateX(-Math.PI / 2), mat('#4a3322'))
    tepi.position.copy(v).y += 0.05
    dalam.position.copy(v).y += 0.07
    diam.add(tepi, dalam)
  }
  const tanaman = lubang.map((v, i) => {
    const o = pohonKurma(1.9, 21 + i, false)
    o.position.copy(v).y += 0.08
    grup.add(o)
    return o
  })
  grup.add(gabung(diam))

  /** Takaran tiap mangkuk saat terakhir dibagi. Tanpa pemain, isinya sama rata. */
  let takar = [2, 2, 2, 2]
  const letakKendi = () => { kendi.position.copy(rumahKendi); kendi.rotation.set(0, halaman.putar, 0) }
  return {
    grup, lembah, kolam, halaman, kebun, temuan, kambing, perahu, muka, diAir, labuh, mangkuk, kendi, rumahKendi, letakKendi, lubang, alasKebun, tanaman,
    /** Mengingat hasil pembagian pemain, supaya isi mangkuknya tidak berubah selama kisahnya diceritakan. */
    ingatTakar(t: number[]) { takar = t },
    /** Menyesuaikan dunia dengan jumlah bacaan yang sudah selesai. */
    setel(selesai: number) {
      temuan.forEach((x) => { x.bendera.visible = selesai > 0 })
      labuh(selesai > 2 ? PELAMPUNG.length - 1 : 0)
      mangkuk.forEach((m, i) => m.isi(selesai > 3 ? takar[i] / PENUH : 0))
      letakKendi()
      tanaman.forEach((o) => { o.visible = selesai > 5; o.scale.setScalar(1) })
    },
    gerak(jam: number, waktu: number) {
      kambing.forEach((k) => k.gerak(jam))
      // Perahunya mengangguk pelan di atas air.
      perahu.position.y = muka + Math.sin(jam * 1.7) * 0.025
      perahu.rotation.z = Math.sin(jam * 1.3) * 0.045
      redupkan(cahaya, waktu)
    },
  }
}
