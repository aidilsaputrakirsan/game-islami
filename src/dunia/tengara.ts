import * as T from 'three'
import type { IdLihat } from '../data/lihat'
import { campur, halus, hash, jepit } from './acak'
import { benda, gabung } from './benda'
import { matBatu, pahat } from './bentang'
import { type setempat, sumur } from './kampung'
import type { Bingkai } from './kegiatan'
import { HIJR } from './medan'

type Tempat = ReturnType<typeof setempat>
/** Bangunan atau tempat yang dikenal di sebuah babak. Semuanya ilustrasi, dan selalu tanpa orang. */
export type Tengara = {
  grup: T.Group
  bingkai: () => Bingkai
  /** Untuk bangunan yang baru jadi di dalam kisahnya: seberapa jauh sudah jadi, 0 sampai 1. langsung = tanpa peralihan. */
  bangun?: (k: number, langsung?: boolean) => void
  /** Banyaknya pos di babaknya yang harus selesai sebelum bangunannya selalu tampak jadi. */
  jadi?: number
  /** Tidak dibangun bertahap: langsung tampak jadi di kalimatnya, dan belum ada di kalimat sebelumnya. */
  sekaligus?: true
  gerak?: (dt: number) => void
  /** Yang bisa dilihat dari dekat. Penjelasannya ada di data/lihat.ts. */
  lihat?: Partial<Record<IdLihat, Lihat>>
}
/** tempat = letak bendanya, bingkai = pandangan kamera saat pemain melihatnya. */
export type Lihat = { tempat: { x: number; z: number }; /** Sedekat apa untanya supaya bendanya bisa dilihat, dalam meter. */ jangkau: number; bingkai: Bingkai | ((unta: { x: number; y: number; z: number; hadap: number }, tegak: boolean) => Bingkai); /** Kosong = selalu ada. */ ada?: () => boolean; /** Unta pemainnya ikut dilihat, jadi tidak disembunyikan. */ unta?: true }
const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })
/** Tinggi tanah yang paling tinggi di dalam lingkaran berjari-jari `r`, supaya lantainya tidak tertembus tanah. */
const tertinggi = ({ titik }: Tempat, r: number) => Math.max(...[0, 0.35, 0.7, 1].flatMap((k) => Array.from({ length: 12 }, (_, i) => titik(Math.cos(i * 0.524) * r * k, Math.sin(i * 0.524) * r * k).y)))
const arahPandang = ({ titik }: Tempat, x: number, y: number, z: number) => titik(x, z).sub(titik(0, 0)).setY(0).normalize().setY(y)

/** Ukuran Ka'bah di permainan: panjang dinding pintunya, lebar, dan tinggi. Tingginya 18 hasta, menurut riwayat di Fathul Bari 3/441. */
const KABAH = { p: 11.7, l: 10.1, t: 8.6 }
/** Dinding yang mengikuti keempat sisi sebuah kotak, dengan lipatan kain. Atas dan bawahnya terbuka. */
function kainKeliling(p: number, l: number, t: number) {
  const sudut = [[-p / 2, l / 2], [p / 2, l / 2], [p / 2, -l / 2], [-p / 2, -l / 2]], pos: number[] = [], idx: number[] = [], BARIS = 5
  let n = 0
  for (let s = 0; s < 4; s++) {
    const [x0, z0] = sudut[s], [x1, z1] = sudut[(s + 1) % 4], d = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / d, nz = (x1 - x0) / d, N = Math.round(d * 5)
    for (let i = 0; i <= N; i++) for (let b = 0; b <= BARIS; b++) {
      const u = i / N, v = b / BARIS, k = u * d, tepi = Math.min(1, Math.min(k, d - k) * 2), lipat = ((Math.sin(k * 6.1 + s) + 0.6 * Math.sin(k * 10.7 + 1 + s * 2)) * 0.05 * (0.25 + v) + 0.1 * v) * tepi + 0.05
      pos.push(campur(x0, x1, u) - nx * lipat, t * (1 - v), campur(z0, z1, u) + nz * lipat)
      if (i < N && b < BARIS) { const q = n + i * (BARIS + 1) + b, r = q + BARIS + 1; idx.push(q, q + 1, r, r, q + 1, r + 1) }
    }
    n += (N + 1) * (BARIS + 1)
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)).setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
/**
 * Ka'bah di tengah pelatarannya, dan bisa dikelilingi. Yang diketahui dari hadits: ditutupi kain (al-Bukhari 1592), pintunya tinggi dari tanah (al-Bukhari 1584),
 * Hajar Aswad ada di salah satu sudutnya (al-Bukhari 1605), dan Hijr adalah bagian Ka'bah yang tidak ikut dibangun Quraisy (al-Bukhari 1584).
 * Kalau menghadap dinding pintunya, Hajar Aswad di sudut kiri, pintunya di dekat sudut itu, dan Hijr di sebelah kanan.
 * Warna kain, bentuk batunya, dan tinggi pagarnya ilustrasi. Berhala yang dulu ada di sekitarnya sengaja tidak digambarkan.
 */
export function buatKabah(t: Tempat): Tengara {
  const diam = new T.Group(), { p: P, l: L, t: H } = KABAH, alas = tertinggi(t, 7.8) + 0.04, BAWAH = 1.9
  const tambah = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, putar = 0) => { const o = new T.Mesh(geo, m); o.position.copy(t.titik(x, z)).setY(alas + y); o.rotation.y = t.putar + putar; diam.add(o) }
  // Dinding batunya terlihat di bawah kain. Kakinya masuk ke tanah, karena tanah pelatarannya tidak rata.
  tambah(new T.BoxGeometry(P - 0.3, BAWAH + 1.3, L - 0.3), matBatu('#75655a'), 0, (BAWAH - 0.7) / 2, 0)
  const BALOK = ['#8d7a6a', '#998675', '#84715f', '#a08c79'], TINGGI = 0.56
  for (let b = 0; b < 3; b++) for (let s = 0; s < 4; s++) {
    // Tiap sisi disusun dari balok batu yang panjangnya tidak sama, berselang-seling di tiap baris.
    const p = s % 2 ? L : P, tebal = 0.34, n = Math.round(p / 1.35) + (b % 2), a = (s * Math.PI) / 2
    for (let i = 0; i < n; i++) { const k = -p / 2 + ((i + 0.5) / n) * p, jauh = (s % 2 ? P : L) / 2 - tebal / 2 + 0.02 + hash(i, b * 7 + s) * 0.05; tambah(new T.BoxGeometry(p / n - 0.045, TINGGI - 0.045, tebal), matBatu(BALOK[Math.floor(hash(i, b * 5 + s + 11) * 4)]), Math.cos(a) * k + Math.sin(a) * jauh, 0.36 + (b + 0.5) * TINGGI, -Math.sin(a) * k + Math.cos(a) * jauh, a) }
  }
  tambah(pahat(new T.BoxGeometry(P + 0.6, 1.2, L + 0.6, 12, 1, 10), 0.07, 72), matBatu('#a08c79'), 0, -0.24, 0)
  // Kainnya jatuh berlipat-lipat. Polos, karena hadits yang dipakai tidak menyebut warna atau tulisannya.
  tambah(kainKeliling(P, L, H - BAWAH), new T.MeshStandardMaterial({ color: '#3a3231', roughness: 1, side: T.DoubleSide }), 0, BAWAH, 0)
  tambah(new T.BoxGeometry(P, 0.24, L), mat('#a08c79'), 0, H - 0.08, 0)
  // Pintunya tinggi dari tanah, dan tanpa tangga.
  const PINTU = -P / 2 + 3
  tambah(new T.BoxGeometry(2.1, 3.3, 0.3), mat('#6f5038'), PINTU, 3.75, L / 2 + 0.14)
  for (const s of [-1, 1]) tambah(new T.BoxGeometry(0.8, 2.8, 0.1), mat('#8d6846'), PINTU + s * 0.43, 3.7, L / 2 + 0.32)
  // Hajar Aswad tertanam di sudut kiri, setinggi dada, dengan batu yang lebih terang di sekelilingnya.
  tambah(pahat(new T.BoxGeometry(0.9, 0.86, 0.9, 2, 2, 2), 0.04, 89), matBatu('#c2ab90'), -P / 2 + 0.36, 1.25, L / 2 - 0.36)
  tambah(pahat(new T.IcosahedronGeometry(0.33, 2), 0.05, 90), new T.MeshStandardMaterial({ color: '#2a1d1e', roughness: 0.4 }), -P / 2 + 0.07, 1.25, L / 2 - 0.07)
  // Hijr: pagar batu rendah berbentuk setengah lingkaran, dengan celah di kedua ujungnya.
  const n = 25
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI; tambah(pahat(new T.BoxGeometry(0.66, 1.75, 0.72, 2, 3, 2), 0.09, 120 + i), matBatu(['#b39c83', '#a8927b', '#bda78d'][i % 3]), P / 2 + HIJR.maju + Math.cos(a) * HIJR.jari, 0.38, Math.sin(a) * HIJR.jari, Math.PI / 2 - a) }
  // Sumur Zamzam, tidak jauh dari sudut Hajar Aswad.
  const zamzam = sumur(), Z = [-11.5, 11.5] as const
  zamzam.position.copy(t.titik(...Z))
  zamzam.rotation.y = t.putar + 0.5
  zamzam.scale.setScalar(1.15)
  const grup = gabung(diam), lihat = (x: number, z: number, jangkau: number, naik: number, dari: [number, number, number], lebar: number, tinggi: number): Lihat => ({ tempat: t.titik(x, z), jangkau, bingkai: { pusat: t.titik(x, z).setY(alas + naik), dari: arahPandang(t, ...dari), lebar, tinggi } })
  grup.add(gabung(zamzam))
  return {
    grup,
    bingkai: () => ({ pusat: t.titik(3, 0).setY(alas + 3.6), dari: arahPandang(t, -3, 0.3, 10), lebar: 27, tinggi: 22 }),
    lihat: {
      hajar: lihat(-P / 2, L / 2, 9.5, 1.5, [-2.5, 0.12, 10], 5, 4.4),
      pintu: lihat(PINTU, L / 2, 9.5, 2.7, [1.5, 0.1, 10], 8, 7),
      hijr: lihat(P / 2 + 3.6, 0, 10, 1.4, [6, 0.42, 10], 13, 8.5),
      zamzam: lihat(...Z, 6, 1.1, [-3, 0.26, 10], 5.4, 4.6),
    },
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
const MASJID = { p: 20.5, l: 17, t: 2.7 }, LABIN = { p: 1.12, t: 0.385, l: 0.62 }
/**
 * Masjid Nabi ﷺ yang sedang dibangun. Menurut haditsnya dindingnya dari labin, atapnya pelepah kurma, tiangnya batang kurma (al-Bukhari 446), dan kedua sisi pintunya dari batu (al-Bukhari 428).
 * Ukuran, jumlah tiang, dan arah hadapnya ilustrasi. Kubah dan menara tidak digambarkan, karena tidak disebut di hadits itu.
 */
export function buatMasjid(t: Tempat): Tengara {
  const grup = new T.Group(), diam = new T.Group(), { p: P, l: L, t: H } = MASJID, o = new T.Object3D(), alas = tertinggi(t, 12.5) + 0.06
  const letak = (x: number, y: number, z: number, putar = 0) => { o.position.copy(t.titik(x, z)).setY(alas + y); o.rotation.set(0, t.putar + putar, 0); o.scale.setScalar(1); o.updateMatrix(); return o.matrix }
  const tambah = (g: T.Group, geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, putar = 0) => { const b = new T.Mesh(geo, m); b.applyMatrix4(letak(x, y, z, putar)); g.add(b) }
  tambah(diam, new T.BoxGeometry(P + 0.9, 2, L + 0.9), mat('#d3b68b'), 0, -1, 0)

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
  const tiangPintu = new T.Group()
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tambah(tiangPintu, pahat(new T.BoxGeometry(0.66, 0.66, 0.78, 2, 2, 2), 0.09, 320 + i + s), matBatu(['#a79786', '#8f8174'][i % 2]), s * PINTU, 0.32 + i * 0.64, L / 2)
  const pintu = gabung(tiangPintu)
  grup.add(pintu)

  // Batang-batang kurma: dua baris tiang di sisi kiblat, dan beberapa batang yang masih rebah.
  const BARIS = [-L / 2 + 1.7, -L / 2 + 6], TIANG = [-8.4, -5, -1.7, 1.7, 5, 8.4].flatMap((x) => BARIS.map((z) => [x, z] as const)), kulit = mat('#8a6a4a')
  const batang = (t: number) => pahat(new T.CylinderGeometry(0.17, 0.22, t, 8, 5), 0.05, 340)
  const tiang = TIANG.map(([x, z]) => { const m = new T.Mesh(batang(H + 0.5).translate(0, (H + 0.5) / 2, 0), kulit); m.position.copy(t.titik(x, z)).setY(alas); m.castShadow = m.receiveShadow = true; grup.add(m); return m })
  const rebah = new T.Group()
  for (const [x, y, z] of [[-4.4, 0.2, 2.8], [-4.4, 0.2, 3.3], [-4.5, 0.55, 3.05], [4.6, 0.2, 4.6]]) tambah(rebah, batang(3.4).rotateZ(Math.PI / 2), kulit, x, y, z, 0.12 * Math.sin(x + z * 5))
  // Bata yang menunggu dipasang.
  for (let i = 0; i < 14; i++) tambah(rebah, pahat(new T.BoxGeometry(LABIN.p, LABIN.t, LABIN.l), 0.03, 360 + i), mat('#b98f63'), 3 + (i % 4) * 1.18 + (i > 7 ? 0.5 : 0), 0.19 + Math.floor(i / 4) * LABIN.t, 1.4)
  const bahan = gabung(rebah)
  grup.add(bahan)

  // Atap pelepah kurma, hanya di atas tiang-tiangnya. Bagian depannya terbuka.
  const atap = new T.Group(), rangka = new T.Group(), daun = [mat('#8f9a4e', { side: T.DoubleSide }), mat('#a5a45a', { side: T.DoubleSide }), mat('#7d8a42', { side: T.DoubleSide })]
  for (const z of BARIS) tambah(rangka, new T.CylinderGeometry(0.1, 0.1, P - 0.6, 6).rotateZ(Math.PI / 2), kulit, 0, H + 0.56, z)
  for (let i = 0; i < 56; i++) {
    // Tiap pelepah berupa bilah yang terlipat di tengah, dan ujungnya menjuntai melewati tiang depan.
    const x = -P / 2 + 0.5 + (i / 55) * (P - 1), l = 0.4, pos: number[] = [], idx: number[] = [], N = 5
    for (let k = 0; k <= N; k++) {
      const u = k / N, z = campur(-L / 2 - 0.5, -L / 2 + 7.4 + hash(i, 2) * 0.6, u), y = -0.34 * u * u, w = l * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2)))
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

  // Sebelum masjidnya dibangun, tanahnya tempat menjemur kurma (al-Bukhari 3906). Dinding rendahnya yang tampak saat itu adalah batas tanahnya.
  const jemuran = new T.Group(), alasTikar = new T.Group(), KURMA = [[-6, -4, 0.1], [-1.4, -4.6, -0.05], [4, -3.8, 0.12], [-5, 0.6, -0.1], [0.6, 0.2, 0.06], [6.2, 1.2, -0.08]]
  KURMA.forEach(([x, z, a], i) => { const m = benda.tikar(3.6, 2.6, ['#a9793f', '#8d6a3a'][i % 2], '#e2c88f'); m.position.copy(t.titik(x, z)).setY(alas + 0.02); m.rotation.y = t.putar + a; alasTikar.add(m) })
  const butir = new T.InstancedMesh(new T.OctahedronGeometry(0.11, 0).scale(1.6, 0.8, 1), mat('#ffffff'), KURMA.length * 90)
  for (let i = 0; i < butir.count; i++) {
    const [x, z] = KURMA[Math.floor(i / 90)]
    butir.setMatrixAt(i, letak(x + (hash(i, 41) - 0.5) * 2.9, 0.1, z + (hash(i, 42) - 0.5) * 1.9, hash(i, 43) * 6))
    butir.setColorAt(i, warna.set(['#6b2f1c', '#8a4423', '#a85a2a'][i % 3]))
  }
  jemuran.add(alasTikar, butir)
  grup.add(jemuran)

  const dariDepan = { tempat: t.titik(0, 0), jangkau: 18, bingkai: { pusat: t.titik(0, 2).setY(alas + 0.4), dari: arahPandang(t, 3, 0.6, 10), lebar: 28, tinggi: 24 } }
  let kini = 0, mau = 0
  const terapkan = () => {
    // Urutannya: tiang ditegakkan, dinding naik, lalu atapnya dipasang.
    tiang.forEach((m, i) => { const k = halus(0.02 + i * 0.022, 0.12 + i * 0.022, kini); m.visible = k > 0.01; m.scale.y = Math.max(0.01, k) })
    dinding.count = Math.round(bata.length * jepit(campur(0.14, 1, (kini - 0.12) / 0.66), 0.14, 1))
    bahan.visible = kini > 0 && kini < 0.8
    jemuran.visible = kini === 0
    pintu.visible = kini > 0.12
    const a = halus(0.8, 1, kini)
    atap.visible = a > 0.01
    atap.position.y = (1 - a) * 2.6
  }
  terapkan()
  return {
    grup,
    bingkai: () => ({ pusat: t.titik(0.6, 2.4).setY(alas + 0.4), dari: arahPandang(t, 5, 0.56, 10), lebar: 33, tinggi: 27 }),
    lihat: { mirbad: { ...dariDepan, ada: () => kini === 0 }, masjid: { ...dariDepan, ada: () => kini === 1 } },
    jadi: 2,
    bangun(k, langsung) { mau = k; if (langsung) { kini = k; terapkan() } },
    gerak(dt) { if (kini === mau) return; kini += Math.sign(mau - kini) * Math.min(Math.abs(mau - kini), dt * 0.16); terapkan() },
  }
}
