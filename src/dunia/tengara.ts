import * as T from 'three'
import { campur, halus, hash, jepit } from './acak'
import { gabung } from './benda'
import { matBatu, pahat } from './bentang'
import type { setempat } from './kampung'
import type { Bingkai } from './kegiatan'

type Tempat = ReturnType<typeof setempat>
/** Bangunan atau tempat yang dikenal di sebuah babak. Semuanya ilustrasi, dan selalu tanpa orang. */
export type Tengara = {
  grup: T.Group
  bingkai: () => Bingkai
  /** Untuk masjid: seberapa jauh bangunannya sudah jadi, 0 sampai 1. langsung = tanpa peralihan. */
  bangun?: (k: number, langsung?: boolean) => void
  gerak?: (dt: number) => void
}
const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })
/** Tinggi tanah yang paling tinggi di dalam lingkaran berjari-jari `r`, supaya lantainya tidak tertembus tanah. */
const tertinggi = ({ titik }: Tempat, r: number) => Math.max(...[0, 0.35, 0.7, 1].flatMap((k) => Array.from({ length: 12 }, (_, i) => titik(Math.cos(i * 0.524) * r * k, Math.sin(i * 0.524) * r * k).y)))
const arahPandang = ({ titik }: Tempat, x: number, y: number, z: number) => titik(x, z).sub(titik(0, 0)).setY(0).normalize().setY(y)

/**
 * Ka'bah dilihat dari jalan. Yang diketahui dari hadits: ditutupi kain (al-Bukhari 1592), pintunya tinggi dari tanah, dan sebagian tempatnya tidak ikut dibangun Quraisy (Muslim 1333).
 * Ukuran, warna kain, dan bentuk pagar rendahnya ilustrasi. Berhala yang dulu ada di sekitarnya sengaja tidak digambarkan.
 */
export function buatKabah(t: Tempat): Tengara {
  const diam = new T.Group(), P = 6.6, L = 5.8, H = 7.4, alas = tertinggi(t, 10) + 0.12
  const tambah = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, putar = 0) => { const o = new T.Mesh(geo, m); o.position.copy(t.titik(x, z)).setY(alas + y); o.rotation.y = t.putar + putar; diam.add(o) }
  // Pelataran tanah yang rata, lalu dinding batu yang terlihat di bagian bawah kainnya.
  tambah(new T.CylinderGeometry(9.6, 11.4, 2.4, 40), mat('#d3b48a'), 0, -1.2, 0)
  tambah(pahat(new T.BoxGeometry(P - 0.12, 1.9, L - 0.12, 7, 2, 7), 0.06, 71), matBatu('#8d7a6a'), 0, 0.9, 0)
  tambah(pahat(new T.BoxGeometry(P + 0.5, 0.36, L + 0.5, 7, 1, 7), 0.05, 72), matBatu('#a08c79'), 0, 0.26, 0)
  // Kainnya jatuh berlipat-lipat. Polos, karena hadits yang dipakai tidak menyebut warna atau tulisannya.
  const kain = new T.BoxGeometry(P, H - 0.9, L, 64, 4, 56), p = kain.attributes.position as T.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), bawah = halus(H / 2, -H / 2, y), s = Math.abs(Math.abs(x) - P / 2) < 0.01 ? z : x, lipat = (Math.sin(s * 8.3) + 0.6 * Math.sin(s * 13.7 + 1)) * 0.022 * (0.25 + bawah)
    if (Math.abs(Math.abs(x) - P / 2) < 0.01) p.setX(i, x + Math.sign(x) * (lipat + 0.06 * bawah + 0.05))
    if (Math.abs(Math.abs(z) - L / 2) < 0.01) p.setZ(i, z + Math.sign(z) * (lipat + 0.06 * bawah + 0.05))
  }
  kain.computeVertexNormals()
  tambah(kain, new T.MeshStandardMaterial({ color: '#3a3231', roughness: 1 }), 0, 0.9 + (H - 0.9) / 2, 0)
  tambah(new T.BoxGeometry(P - 0.3, 0.1, L - 0.3), mat('#a08c79'), 0, H + 0.02, 0)
  // Pintunya di dinding yang menghadap jalan, tinggi dari tanah, dan tanpa tangga.
  tambah(new T.BoxGeometry(1.9, 2.9, 0.16), mat('#6f5038'), 1.35, 3.45, L / 2 + 0.14)
  for (const s of [-1, 1]) tambah(new T.BoxGeometry(0.72, 2.45, 0.08), mat('#8d6846'), 1.35 + s * 0.39, 3.4, L / 2 + 0.26)
  // Pagar batu rendah berbentuk setengah lingkaran di salah satu sisinya.
  const n = 17
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI; tambah(pahat(new T.BoxGeometry(0.62, 0.95, 0.6, 2, 2, 2), 0.1, 120 + i), matBatu('#b39c83'), -P / 2 - 1.1 - Math.cos(a) * 2.5, 0.5, Math.sin(a) * 2.75, -Math.PI / 2 - a) }
  return {
    grup: gabung(diam),
    bingkai: () => ({ pusat: t.titik(-0.9, 0).setY(alas + 3.2), dari: arahPandang(t, -4.5, 0.24, 10), lebar: 21, tinggi: 17 }),
  }
}

/** Mulut gua yang rendah di kaki bukit batu. Bagian dalamnya gelap dan kosong. Bentuk dan letaknya ilustrasi. */
export function buatGuaBukit(t: Tempat): Tengara {
  const diam = new T.Group(), a = matBatu('#c4a893'), b = matBatu('#ad917d'), c = matBatu('#d6bba4'), alas = t.titik(0, 0).y
  const tambah = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, rot: number[] = [0, 0, 0]) => {
    const o = new T.Mesh(geo, m)
    o.position.copy(t.titik(x, z)).setY(alas + y)
    o.quaternion.setFromEuler(new T.Euler(0, t.putar, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(rot[0], rot[1], rot[2])))
    diam.add(o)
  }
  const papan = (x: number, y: number, z: number, benih: number) => pahat(new T.BoxGeometry(x, y, z, 3, 3, 3), 0.5, benih), bongkah = (s: number, benih: number) => pahat(new T.IcosahedronGeometry(s, 1), s * 0.38, benih)
  // Dua batu besar saling bersandar, dengan satu batu lebar di atasnya. Celah di bawahnya rendah, jadi orang harus menunduk untuk melihat ke dalam.
  tambah(papan(2.4, 4, 5, 221), a, -3.1, 0.8, -3.4, [0, 0.12, -0.34])
  tambah(papan(2.6, 3.8, 5.2, 222), b, 3.2, 0.7, -3.5, [0, -0.14, 0.38])
  tambah(papan(8, 1.8, 5.2, 223), c, 0.1, 3.15, -3.9, [0.1, 0.05, 0.07])
  tambah(new T.BoxGeometry(6, 4, 0.7), mat('#0f0c12'), 0, 0.9, -4.2)
  tambah(bongkah(2.7, 231), b, -5.9, 0.9, -4, [0.3, 0.4, 0])
  tambah(bongkah(3, 232), a, 6.2, 0.9, -4.6, [0, 1.2, 0.2])
  tambah(bongkah(3.3, 233), a, -2.4, 3.9, -7, [0.2, 0, 0.4])
  tambah(bongkah(3.6, 234), b, 2.9, 4, -7.4, [0.5, 0.8, 0])
  tambah(bongkah(2.9, 237), c, 0.3, 5.6, -8.4, [0.2, 0.5, 0.1])
  tambah(bongkah(0.8, 235), c, -3.4, 0.15, 0.1, [0, 0, 0.3])
  tambah(bongkah(0.6, 236), c, 3.3, 0.1, 0.2, [0.4, 0, 0])
  return { grup: gabung(diam), bingkai: () => ({ pusat: t.titik(0, -2.5).setY(alas + 2.7), dari: arahPandang(t, 1.5, 0.14, 10), lebar: 17, tinggi: 12.5 }) }
}

/** Ukuran masjid di permainan: panjang, lebar, dan tinggi dindingnya. */
const MASJID = { p: 15, l: 12.4, t: 2.3 }, LABIN = { p: 0.92, t: 0.34, l: 0.5 }
/**
 * Masjid Nabi ﷺ yang sedang dibangun. Menurut haditsnya dindingnya dari labin, atapnya pelepah kurma, tiangnya batang kurma (al-Bukhari 446), dan kedua sisi pintunya dari batu (al-Bukhari 428).
 * Ukuran, jumlah tiang, dan arah hadapnya ilustrasi. Kubah dan menara tidak digambarkan, karena tidak disebut di hadits itu.
 */
export function buatMasjid(t: Tempat): Tengara {
  const grup = new T.Group(), diam = new T.Group(), { p: P, l: L, t: H } = MASJID, o = new T.Object3D(), alas = tertinggi(t, 9.6) + 0.1
  const letak = (x: number, y: number, z: number, putar = 0) => { o.position.copy(t.titik(x, z)).setY(alas + y); o.rotation.set(0, t.putar + putar, 0); o.scale.setScalar(1); o.updateMatrix(); return o.matrix }
  const tambah = (g: T.Group, geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, putar = 0) => { const b = new T.Mesh(geo, m); b.applyMatrix4(letak(x, y, z, putar)); g.add(b) }
  tambah(diam, new T.BoxGeometry(P + 1.3, 3, L + 1.3), mat('#d8bc92'), 0, -1.5, 0)

  // Dindingnya disusun bata demi bata dari bawah ke atas. Celah di dinding depan adalah pintunya.
  const PINTU = 1.15, bata: T.Matrix4[] = [], baris = Math.round(H / LABIN.t)
  for (let b = 0; b < baris; b++) {
    const geser = (b % 2) * 0.5, y = b * LABIN.t
    for (const s of [-1, 1]) for (let i = 0, n = Math.round(P / LABIN.p); i < n + (b % 2); i++) {
      const x = -P / 2 + (i + 0.5 - geser) * (P / n)
      if (s > 0 && Math.abs(x) < PINTU + 0.35) continue
      bata.push(letak(jepit(x, -P / 2 + 0.2, P / 2 - 0.2), y, (s * L) / 2).clone())
    }
    for (const s of [-1, 1]) for (let i = 0, n = Math.round(L / LABIN.p) - 1; i < n; i++) bata.push(letak((s * P) / 2, y, -L / 2 + 0.55 + (i + 0.5 - geser * 0.6) * ((L - 1) / n), Math.PI / 2).clone())
  }
  const dinding = new T.InstancedMesh(pahat(new T.BoxGeometry(LABIN.p, LABIN.t * 0.96, LABIN.l, 2, 1, 1), 0.03, 301).translate(0, LABIN.t / 2, 0), mat('#ffffff'), bata.length), warna = new T.Color()
  bata.forEach((m, i) => { dinding.setMatrixAt(i, m); dinding.setColorAt(i, warna.set('#b98f63').multiplyScalar(0.88 + hash(i, 3) * 0.22)) })
  dinding.castShadow = dinding.receiveShadow = true
  dinding.computeBoundingSphere()
  grup.add(dinding)
  // Kedua sisi pintunya dari batu.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tambah(diam, pahat(new T.BoxGeometry(0.62, 0.62, 0.72, 2, 2, 2), 0.09, 320 + i + s), matBatu(['#a79786', '#8f8174'][i % 2]), s * PINTU, 0.3 + i * 0.6, L / 2)

  // Batang-batang kurma: dua baris tiang di sisi kiblat, dan beberapa batang yang masih rebah.
  const TIANG = [-6, -3, 0, 3, 6].flatMap((x) => [-L / 2 + 1.5, -L / 2 + 4.7].map((z) => [x, z] as const)), kulit = mat('#8a6a4a')
  const batang = (t: number) => pahat(new T.CylinderGeometry(0.17, 0.22, t, 8, 5), 0.05, 340)
  const tiang = TIANG.map(([x, z]) => { const m = new T.Mesh(batang(H + 0.5).translate(0, (H + 0.5) / 2, 0), kulit); m.position.copy(t.titik(x, z)).setY(alas); m.castShadow = m.receiveShadow = true; grup.add(m); return m })
  const rebah = new T.Group()
  for (const [x, y, z] of [[-3, 0.2, 2], [-3, 0.2, 2.5], [-3.1, 0.55, 2.25], [3.4, 0.2, 2.6]]) tambah(rebah, batang(3.4).rotateZ(Math.PI / 2), kulit, x, y, z, 0.12 * Math.sin(x + z * 5))
  // Bata yang menunggu dipasang.
  for (let i = 0; i < 14; i++) tambah(rebah, pahat(new T.BoxGeometry(LABIN.p, LABIN.t, LABIN.l), 0.03, 360 + i), mat('#b98f63'), 2.2 + (i % 4) * 0.98 + (i > 7 ? 0.4 : 0), 0.17 + Math.floor(i / 4) * LABIN.t, 0.1)
  const bahan = gabung(rebah)
  grup.add(bahan)

  // Atap pelepah kurma, hanya di atas tiang-tiangnya. Bagian depannya terbuka.
  const atap = new T.Group(), rangka = new T.Group(), daun = [mat('#8f9a4e', { side: T.DoubleSide }), mat('#a5a45a', { side: T.DoubleSide }), mat('#7d8a42', { side: T.DoubleSide })]
  for (const z of [-L / 2 + 1.5, -L / 2 + 4.7]) tambah(rangka, new T.CylinderGeometry(0.1, 0.1, P - 0.6, 6).rotateZ(Math.PI / 2), kulit, 0, H + 0.56, z)
  for (let i = 0; i < 46; i++) {
    // Tiap pelepah berupa bilah yang terlipat di tengah, dan ujungnya menjuntai melewati tiang depan.
    const x = -P / 2 + 0.5 + (i / 45) * (P - 1), l = 0.36, pos: number[] = [], idx: number[] = [], N = 5
    for (let k = 0; k <= N; k++) {
      const u = k / N, z = campur(-L / 2 - 0.5, -L / 2 + 5.9 + hash(i, 2) * 0.5, u), y = -0.34 * u * u, w = l * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2)))
      pos.push(-w, y - 0.1, z, 0, y + 0.03, z, w, y - 0.1, z)
      if (k < N) { const q = k * 3; idx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5) }
    }
    const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(idx)
    geo.computeVertexNormals()
    const m = new T.Mesh(geo, daun[i % 3])
    m.position.copy(t.titik(x, 0)).setY(alas + H + 0.74 + (i % 2) * 0.05)
    m.rotation.y = t.putar + (hash(i, 1) - 0.5) * 0.14
    rangka.add(m)
  }
  atap.add(gabung(rangka))
  grup.add(atap, gabung(diam))

  let kini = 0, mau = 0
  const terapkan = () => {
    // Urutannya: tiang ditegakkan, dinding naik, lalu atapnya dipasang.
    tiang.forEach((m, i) => { const k = halus(0.02 + i * 0.022, 0.12 + i * 0.022, kini); m.visible = k > 0.01; m.scale.y = Math.max(0.01, k) })
    dinding.count = Math.round(bata.length * jepit(campur(0.14, 1, (kini - 0.12) / 0.66), 0.14, 1))
    bahan.visible = kini < 0.8
    const a = halus(0.8, 1, kini)
    atap.visible = a > 0.01
    atap.position.y = (1 - a) * 2.6
  }
  terapkan()
  return {
    grup,
    bingkai: () => ({ pusat: t.titik(0, 0.6).setY(alas + 0.6), dari: arahPandang(t, 5, 0.56, 10), lebar: 24, tinggi: 18.5 }),
    bangun(k, langsung) { mau = k; if (langsung) { kini = k; terapkan() } },
    gerak(dt) { if (kini === mau) return; kini += Math.sign(mau - kini) * Math.min(Math.abs(mau - kini), dt * 0.16); terapkan() },
  }
}
