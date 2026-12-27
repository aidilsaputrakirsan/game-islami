import * as T from 'three'
import { campur, halus, hash, pengacak } from './acak'
import { benda, butirKurma, gabung, kain } from './benda'
import { matBatu, pahat } from './bentang'
import { bahanJendela, permukiman, redupkan, setempat } from './kampung'
import { buatPerahu, pohonKurma } from './makkah'
import { diLapang, hijau, lapang, lautan, letakPos, letakRumah, terdekat, tinggi } from './medan'

export type Hijrah = ReturnType<typeof buatHijrah>
type Tempat = ReturnType<typeof setempat>
const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })
const bayang = <O extends T.Object3D>(o: O) => { o.traverse((m) => { if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true }); return o }
/** Tinggi alas yang rata di atas tanah yang paling tinggi, supaya tikar dan barangnya tidak tertembus. */
const alasRata = ({ titik }: Tempat, x: number, z: number) => Math.max(...[-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, -0.5, 0, 0.5, 1].map((b) => titik(a * x, b * z).y))) + 0.14

/** Muka laut. Semua tanah lebih tinggi dari ini, dan semua dasar lautnya lebih rendah. */
export const MUKA_LAUT = -0.55
/** Laut yang melebar sampai cakrawala, dengan buih di tepinya. */
function buatLaut() {
  const grup = new T.Group(), N = 26, M = 44, pos: number[] = [], warna: number[] = [], idx: number[] = [], c = new T.Color(), dangkal = new T.Color('#86c9bd'), dalam = new T.Color('#2f7f9f')
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    // Kisinya rapat di dekat pantai, dan renggang di kejauhan.
    const d = 640 * Math.pow(i / N, 2.2), x = 6 - d, z = campur(-46 - d * 0.55, 72 + d * 0.8, j / M), goyah = i > 1 ? 0.16 : 0
    const tepi = Math.abs(x) < 160 && Math.abs(z) < 160 ? MUKA_LAUT - tinggi(x, z) : 5
    pos.push(x + (hash(i, j) - 0.5) * goyah * 8, MUKA_LAUT + (hash(i, j + 900) - 0.5) * goyah, z)
    c.copy(dangkal).lerp(dalam, halus(0.2, 3.4, tepi)).multiplyScalar(0.95 + hash(j, i) * 0.1).toArray(warna, warna.length)
    if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(warna, 3)).setIndex(idx)
  geo.computeVertexNormals()
  const air = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.42, side: T.DoubleSide }))
  air.receiveShadow = true

  const tepi: number[] = [], sisi: number[] = []
  let n = 0
  for (let z = 58; z > -44; z -= 1.4) {
    const x0 = terdekat(0, z).x
    let x = x0 - 8
    while (x > x0 - 60 && tinggi(x, z) > MUKA_LAUT) x -= 0.25
    if (x <= x0 - 60) { n = 0; continue }
    const l = 0.5 + 0.35 * hash(n, 7) + 0.25 * Math.sin(z * 0.9)
    tepi.push(x - l, 0, z, x + l * 0.8, 0, z)
    if (n++) { const a = tepi.length / 3 - 4; sisi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  }
  const buih = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tepi, 3)).setIndex(sisi), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }))
  buih.position.y = MUKA_LAUT + 0.1
  grup.add(air, buih)
  return {
    grup,
    gerak(jam: number, waktu: number) {
      const a = Math.sin(jam * 0.75)
      air.position.y = a * 0.035
      buih.position.set(-0.3 + a * 0.45, MUKA_LAUT + 0.1 + a * 0.035, 0)
      // Buihnya ikut redup di malam hari, karena bahannya tidak terkena cahaya.
      buih.material.opacity = (0.34 + 0.2 * a) * campur(0.25, 1, halus(0.2, 0.9, waktu))
    },
  }
}

/** Benar kalau titik ini menutupi pandangan dari jalan ke rumah. */
const menutupiRumah = (x: number, z: number) => letakRumah().some((l) => {
  const q = terdekat(l.x, l.z), dx = q.x - l.x, dz = q.z - l.z, t = Math.max(0, Math.min(1, ((x - l.x) * dx + (z - l.z) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(x - l.x - dx * t, z - l.z - dz * t) < 7.5
})
/** Pohon-pohon kurma di ujung jalan. Tiga bentuk dipakai berulang-ulang, dan hanya sebagian kecil yang berbuah, supaya ringan. */
function buatKebun(r: () => number) {
  const grup = new T.Group(), letak: { x: number; z: number }[] = []
  for (let i = 0; i < 900 && letak.length < 36; i++) {
    const x = campur(-62, 52, r()), z = campur(-126, -24, r()), t = terdekat(x, z)
    if (t.d < t.lebar + 3 || hijau(x, z) < 0.3 || lautan(x, z) > 0.05 || diLapang(x, z, 1.4) || menutupiRumah(x, z)) continue
    if (letakPos.some((p) => Math.hypot(p.x - x, p.z - z) < 7) || letak.some((l) => Math.hypot(l.x - x, l.z - z) < 5.5)) continue
    letak.push({ x, z })
  }
  const o = new T.Object3D()
  for (let v = 0; v < 3; v++) {
    const milik = letak.filter((_, i) => (i % 9 ? 1 + (i % 2) : 0) === v)
    for (const m of pohonKurma([5.2, 4.5, 5.8][v], 31 + v, v === 0).children as T.Mesh[]) {
      const banyak = new T.InstancedMesh(m.geometry, m.material, milik.length)
      milik.forEach((l, i) => { o.position.set(l.x, tinggi(l.x, l.z) - 0.1, l.z); o.rotation.y = i * 2.4; o.scale.setScalar(0.88 + hash(i, v) * 0.3); o.updateMatrix(); banyak.setMatrixAt(i, o.matrix) })
      banyak.castShadow = banyak.receiveShadow = true
      banyak.computeBoundingSphere()
      grup.add(banyak)
    }
  }
  return grup
}

/** Setengah lebar kain bekal, dan letak keempat ujungnya. */
const KAIN = 1.15
export const UJUNG = [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const
/** Bekal di atas kain persegi. Keempat ujung kainnya bisa dilipat ke tengah, lalu diikat menjadi bungkusan. */
function buatBekal() {
  const grup = new T.Group(), N = 16, n = N + 1, idx: number[] = [], uv: number[] = [], pos = new T.Float32BufferAttribute(new Float32Array(n * n * 3), 3)
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    uv.push(i / N, j / N)
    if (i === N || j === N) continue
    // Garis segitiganya searah dengan lipatan di tiap ujung, supaya lipatannya rapi.
    const a = i * n + j, b = a + 1, c = a + n, d = c + 1
    if ((i < N / 2) === (j < N / 2)) idx.push(a, b, c, b, d, c)
    else idx.push(a, b, d, a, d, c)
  }
  const geo = new T.BufferGeometry().setAttribute('position', pos).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(idx), lembar = bayang(new T.Mesh(geo, kain('#a8402f', '#f0d9a4', 4)))
  const isi = new T.Group(), roti = benda.roti()
  roti.scale.setScalar(0.85)
  roti.position.set(-0.14, 0.02, -0.06)
  isi.add(roti)
  for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.3, r = 0.42 + (i % 2) * 0.1; isi.add(butirKurma(i, new T.Vector3(Math.cos(a) * r - 0.05, 0.08, Math.sin(a) * r), new T.Vector3(Math.sin(i), 0.2, Math.cos(i * 2)), 1.15)) }
  bayang(isi)
  const tali = mat('#d9b877'), gulung = new T.Group(), simpul = new T.Group()
  for (let i = 0; i < 4; i++) { const o = new T.Mesh(new T.TorusGeometry(0.25 - (i % 2) * 0.03, 0.05, 6, 18).rotateX(Math.PI / 2), tali); o.position.set(i * 0.012, 0.05 + i * 0.075, 0); gulung.add(o) }
  const ekor = new T.Mesh(new T.CylinderGeometry(0.045, 0.035, 0.42, 6).rotateZ(Math.PI / 2), tali)
  ekor.position.set(0.38, 0.05, 0.12)
  gulung.add(ekor)
  simpul.add(new T.Mesh(new T.TorusGeometry(0.15, 0.05, 6, 16).rotateX(Math.PI / 2), tali), new T.Mesh(new T.SphereGeometry(0.085, 8, 6).translate(0, 0.02, 0.17), tali))
  for (const s of [-1, 1]) {
    const pita = new T.Mesh(new T.TorusGeometry(0.12, 0.032, 5, 12).scale(1.5, 0.8, 1), tali), juntai = new T.Mesh(new T.CylinderGeometry(0.03, 0.036, 0.34, 5), tali)
    pita.position.set(s * 0.19, 0.03, 0.2)
    pita.rotation.z = s * 0.35
    juntai.position.set(s * 0.1, -0.15, 0.25)
    juntai.rotation.set(-0.35, 0, s * 0.4)
    simpul.add(pita, juntai)
  }
  bayang(gulung); bayang(simpul)
  grup.add(lembar, isi, gulung, simpul)
  const DIAM = new T.Vector3(1.62, 0.02, 0.62), LEHER = 0.72
  return {
    grup, gulung,
    /** Letak setempat gulungan talinya sebelum dipakai. */
    tali: DIAM,
    /** lipat = tiap ujung dari 0 (terbuka) sampai 1 (di tengah). ikat = 0 sampai 1. */
    atur(lipat: readonly number[], ikat: number) {
      const w = halus(0, 1, ikat), garis = KAIN / Math.SQRT2
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x0 = (i / N * 2 - 1) * KAIN, z0 = (j / N * 2 - 1) * KAIN, sx = Math.sign(x0) || 1, sz = Math.sign(z0) || 1, s = (Math.abs(x0) + Math.abs(z0) - KAIN) / Math.SQRT2
        let x = x0, y = 0.015, z = z0, q = 0
        if (s > 1e-6) {
          const u = UJUNG.findIndex(([a, b]) => a === sx && b === sz), k = lipat[u], putar = k * Math.PI, maju = s * (Math.cos(putar) - 1)
          q = s / garis
          x += (sx / Math.SQRT2) * maju
          z += (sz / Math.SQRT2) * maju
          // Ujung yang sudah terlipat bersandar di atas makanannya.
          y = Math.max(0.015 + s * Math.sin(putar), halus(0.45, 1, k) * (0.5 * (1 - Math.pow(1 - q, 2.4)) + 0.02 + u * 0.012))
        }
        if (w) {
          const j0 = Math.hypot(x, z), m = j0 ? Math.min(1, (Math.abs(x) + Math.abs(z)) / KAIN) : 0, e = halus(0.78, 1, q)
          let jauh = s > 1e-6 ? 0.62 * Math.pow(m, 0.72) : 0.62 * Math.pow(m, 0.9), naik = s > 1e-6 ? 0.2 + 0.52 * (1 - m * m) : 0.02 + 0.18 * m ** 3, ax = j0 ? x / j0 : 0, az = j0 ? z / j0 : 0
          // Keempat ujungnya mencuat di atas ikatan.
          if (e) { ax = sx / Math.SQRT2; az = sz / Math.SQRT2; jauh = campur(jauh, 0.36, e); naik = campur(naik, 0.98, e) }
          x = campur(x, ax * jauh, w); y = campur(y, naik, w); z = campur(z, az * jauh, w)
        }
        pos.setXYZ(i * n + j, x, y, z)
      }
      pos.needsUpdate = true
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      isi.visible = w < 0.6
      gulung.visible = w < 0.55
      gulung.position.set(DIAM.x * (1 - w), DIAM.y + LEHER * w + Math.sin(Math.min(1, ikat) * Math.PI) * 0.7, DIAM.z * (1 - w))
      simpul.visible = w > 0.5
      simpul.position.y = LEHER
      simpul.scale.setScalar(Math.max(0.01, halus(0.5, 1, w)))
    },
  }
}

/** Batu pipih penyusun penanda jalan, dari yang paling besar. t = tebalnya. Warnanya terang, supaya tidak tertukar dengan batu biasa di tepi jalan. */
export const PIPIH = [{ r: 0.86, t: 0.4 }, { r: 0.66, t: 0.36 }, { r: 0.47, t: 0.32 }, { r: 0.3, t: 0.28 }]
export const batuPipih = (i: number) => bayang(new T.Mesh(pahat(new T.CylinderGeometry(PIPIH[i].r * 0.84, PIPIH[i].r, PIPIH[i].t, 10, 2), 0.1, 63 + i).translate(0, PIPIH[i].t / 2, 0), matBatu(['#e0ccaa', '#ead8b8', '#d6c09a', '#f0e1c4'][i])))
/** Tinggi alas batu ke-`i` di dalam susunannya. */
export const susunan = (i: number) => PIPIH.slice(0, i).reduce((n, p) => n + p.t * 0.94, 0)
/** Letak batunya saat roboh. Ukurannya sengaja tidak berurutan. */
export const ROBOH = [[0.72, 1.55], [-1.85, 1.5], [2.05, 1.6], [-0.6, 1.75]] as const

/** Lebar dan letak tiga lembar kain peneduh. Digulung di palang belakang, dan ditarik sampai palang depan. */
export const LEMBAR = [-1.52, 0, 1.52]
export const PALANG = { belakang: { z: -1.45, y: 2.75 }, depan: { z: 1.35, y: 2.2 } }
function buatPeneduh() {
  const grup = new T.Group(), diam = new T.Group(), kayu = mat('#6a482d'), { belakang: b, depan: d } = PALANG
  const batang = (r: number, p: number, x: number, y: number, z: number, rebah = false) => { const o = new T.Mesh(new T.CylinderGeometry(r * 0.85, r, p, 7), kayu); o.position.set(x, y, z); if (rebah) o.rotation.z = Math.PI / 2; diam.add(o) }
  for (const x of [-2.4, 2.4]) { batang(0.08, b.y + 0.6, x, b.y / 2 - 0.2, b.z); batang(0.08, d.y + 0.6, x, d.y / 2 - 0.2, d.z) }
  batang(0.06, 5.1, 0, b.y, b.z, true)
  batang(0.06, 5.1, 0, d.y, d.z, true)
  const alas = benda.tikar(4.3, 2, '#3f6f86', '#f0e2c0'), kendi = benda.kendi()
  alas.position.set(0, 0.02, -0.1)
  kendi.position.set(-1.7, 0.04, -0.6)
  diam.add(kendi)
  for (const x of [-1.05, -0.45]) { const m = benda.mangkuk(); m.scale.setScalar(0.55); m.position.set(x, 0.05, -0.5); diam.add(m) }
  grup.add(gabung(diam), alas)
  const bahan = [kain('#f3e4c6', '#a8402f', 3), kain('#f3e4c6', '#3f6f86', 3), kain('#f3e4c6', '#a8402f', 3)], RUAS = 10
  const lembar = LEMBAR.map((x, i) => {
    const o = bayang(new T.Mesh(new T.PlaneGeometry(1.46, 1, 1, RUAS), bahan[i])), gulung = bayang(new T.Mesh(new T.CylinderGeometry(1, 1, 1.46, 12).rotateZ(Math.PI / 2), bahan[i]))
    grup.add(o, gulung)
    return { o, gulung, x }
  })
  return {
    grup, lembar,
    /** k = 0 tergulung di belakang, 1 terbentang sampai ke depan. */
    atur(i: number, k: number) {
      const { o, gulung, x } = lembar[i], p = o.geometry.attributes.position as T.BufferAttribute, z1 = campur(b.z, d.z, k), y1 = campur(b.y, d.y, k), r = campur(0.24, 0.075, k)
      for (let j = 0; j <= RUAS; j++) for (let s = 0; s < 2; s++) { const v = j / RUAS; p.setXYZ(j * 2 + s, x + (s - 0.5) * 1.46, campur(b.y, y1, v) + 0.07 - Math.sin(v * Math.PI) * 0.2 * k * k, campur(b.z, z1, v)) }
      p.needsUpdate = true
      o.geometry.computeVertexNormals()
      o.geometry.computeBoundingSphere()
      o.visible = k > 0.02
      gulung.position.set(x, y1 + 0.02 - r * 0.4 * (1 - k), z1 + r * 0.5)
      gulung.scale.set(1, r, r)
      gulung.rotation.x = k * 9
    },
    ujung: (i: number) => lembar[i].gulung.position,
  }
}

/** Ukuran bata, dan letak tiga bata yang dicetak pemain. */
export const BATA = { p: 0.86, t: 0.32, l: 0.52 }
export const CETAK = [-1.25, 0, 1.25]
const LIAT = '#8f6545', KERING = '#c0966a'
export const buatBata = (benih: number, warna = LIAT) => bayang(new T.Mesh(pahat(new T.BoxGeometry(BATA.p, BATA.t, BATA.l, 2, 1, 2), 0.035, benih).translate(0, BATA.t / 2, 0), mat(warna)))
/** Segumpal tanah liat. */
export const tanahLiat = (benih: number) => bayang(new T.Mesh(pahat(new T.IcosahedronGeometry(0.36, 1).scale(1.1, 0.8, 1), 0.1, benih).translate(0, 0.27, 0), mat(LIAT)))
/** Cetakan bata: bingkai kayu tanpa alas dan tutup, dengan dua pegangan. */
export function cetakan() {
  const g = new T.Group(), kayu = mat('#a9793f'), { p, t, l } = BATA, tambah = (x: number, y: number, z: number, a: number, b: number, c: number) => { const o = new T.Mesh(new T.BoxGeometry(a, b, c), kayu); o.position.set(x, y, z); g.add(o) }
  for (const s of [-1, 1]) { tambah(0, t / 2 + 0.03, s * (l / 2 + 0.05), p + 0.34, t + 0.08, 0.07); tambah(s * (p / 2 + 0.05), t / 2 + 0.03, 0, 0.07, t + 0.08, l + 0.06); tambah(s * (p / 2 + 0.2), t + 0.02, 0, 0.09, 0.09, l + 0.17) }
  const isi = new T.Mesh(new T.BoxGeometry(p + 0.03, 1, l + 0.03).translate(0, 0.5, 0), mat(LIAT))
  g.add(isi)
  return { grup: bayang(g), /** k = 0 kosong, 1 penuh. */ isi(k: number) { isi.visible = k > 0.02; isi.scale.y = Math.max(0.02, k * (t + 0.02)) } }
}

/** Dua nampan yang akan diisi sama rata. */
export const NAMPAN = [-1.22, 1.22]
export const MAKANAN = ['roti', 'kurma', 'keju'] as const
/** Letak tiap jenis makanan di dalam nampannya. */
export const DI_NAMPAN = [[-0.38, -0.22], [0.38, -0.22], [0, 0.38]] as const
export const makanan = (j: (typeof MAKANAN)[number]) => { const o = benda[j](); o.scale.setScalar({ roti: 0.9, kurma: 0.82, keju: 0.95 }[j]); return o }
const nampanKosong = (tepi: string) => bayang(new T.Group().add(
  new T.Mesh(new T.CylinderGeometry(1.02, 0.94, 0.07, 26).translate(0, 0.045, 0), mat('#dcb877')),
  new T.Mesh(new T.TorusGeometry(1.0, 0.055, 6, 30).rotateX(Math.PI / 2).translate(0, 0.09, 0), mat(tepi)),
))

/**
 * Jalan dari kaki bukit batu, menyusuri tepi laut, sampai ke kebun kurma. Semuanya ilustrasi, bukan peta jalan hijrah.
 * Gua Tsur, Masjid Quba, dan Masjid Nabawi tidak digambarkan. Benda di tempat kegiatan milik warga biasa, bukan benda di dalam hadits.
 */
export function buatHijrah() {
  const [tBekal, tPenanda, tTeduh, tBata, tBagi, ...desa] = lapang, grup = new T.Group(), cahaya = bahanJendela(), r = pengacak(83), diam = new T.Group()
  const laut = buatLaut()
  grup.add(laut.grup, buatKebun(r), permukiman(desa, cahaya, r))
  /** Meletakkan sesuatu yang rata di sebuah tempat lapang. */
  const pasang = (o: T.Object3D, l: Tempat, y: number, x = 0, z = 0) => { o.position.copy(l.titik(x, z)).setY(y); o.rotation.y = l.putar; return o }

  const tempatBekal = setempat(tBekal), alasBekal = alasRata(tempatBekal, 2.1, 1.7), bekal = buatBekal()
  diam.add(pasang(benda.tikar(4.5, 3.1, '#3f6f86', '#f0e2c0'), tempatBekal, alasBekal, 0.3, 0.1))
  grup.add(pasang(bekal.grup, tempatBekal, alasBekal + 0.03))
  for (const [x, z, s] of [[-2.3, -1.9, 0.9], [-1.5, -2.2, 0.7]]) { const o = benda.buntalan(['#7d5a43', '#6c7b67'][+(s < 0.8)]); o.scale.setScalar(s); pasang(o, tempatBekal, tempatBekal.titik(x, z).y, x, z); diam.add(o) }

  const tempatPenanda = setempat(tPenanda), alasPenanda = alasRata(tempatPenanda, 0.8, 0.8) - 0.12, batu = PIPIH.map((_, i) => { const o = batuPipih(i); grup.add(o); return o }), bendera = benda.tiang()
  bendera.scale.setScalar(0.85)
  grup.add(bendera)
  /** Letak batu ke-`i`: di susunannya, atau roboh di tanah. */
  const letakBatu = (i: number, tersusun: boolean) => (tersusun ? tempatPenanda.titik([0, 0.05, -0.04, 0.02][i], 0).setY(alasPenanda + susunan(i)) : tempatPenanda.titik(ROBOH[i][0], ROBOH[i][1], 0.02))
  const kibar = () => { bendera.position.copy(tempatPenanda.titik(0, 0)).setY(alasPenanda + susunan(PIPIH.length) - 0.06); bendera.rotation.y = tempatPenanda.putar }

  const tempatTeduh = setempat(tTeduh), peneduh = buatPeneduh()
  grup.add(pasang(peneduh.grup, tempatTeduh, alasRata(tempatTeduh, 2.4, 1.6)))

  const tempatBata = setempat(tBata), alasBata = alasRata(tempatBata, 2, 1.9), bata = CETAK.map((x, i) => { const o = buatBata(70 + i); pasang(o, tempatBata, alasBata, x, -0.2); grup.add(o); return o }), kotak = cetakan()
  diam.add(pasang(new T.Mesh(new T.BoxGeometry(4.3, 0.06, 1.1), mat('#c9ad82')), tempatBata, alasBata - 0.03, 0, -0.2))
  // Bata yang sudah kering ditumpuk di belakang.
  for (let i = 0; i < 9; i++) { const baris = i < 4 ? 0 : i < 7 ? 1 : 2, x = 0.75 + (i - [0, 4, 7][baris] + baris * 0.5) * 0.94; diam.add(pasang(buatBata(80 + i, KERING), tempatBata, alasBata + baris * BATA.t, x - 0.6, -2.1)) }
  const timbunan = new T.Mesh(pahat(new T.SphereGeometry(0.95, 11, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.15, 0.75, 1), 0.14, 91), mat(LIAT))
  diam.add(pasang(timbunan, tempatBata, alasBata - 0.08, -2.1, -2))
  grup.add(kotak.grup)
  const letakCetakan = (x: number, z: number, naik = 0) => { pasang(kotak.grup, tempatBata, alasBata + naik, x, z) }

  const tempatBagi = setempat(tBagi), alasBagi = alasRata(tempatBagi, 2.4, 1.4)
  diam.add(pasang(benda.tikar(5, 2.5, '#a8402f', '#f0d9a4'), tempatBagi, alasBagi, 0, -0.1))
  NAMPAN.forEach((x, i) => diam.add(pasang(nampanKosong(['#3f6f86', '#7f9f3f'][i]), tempatBagi, alasBagi + 0.02, x, -0.2)))
  /** Letak makanan jenis ke-`j` di nampan ke-`i`. */
  const diNampan = (i: number, j: number) => tempatBagi.titik(NAMPAN[i] + DI_NAMPAN[j][0], -0.2 + DI_NAMPAN[j][1]).setY(alasBagi + 0.1)
  const hidangan = new T.Group()
  NAMPAN.forEach((_, i) => MAKANAN.forEach((m, j) => { const o = makanan(m); o.position.copy(diNampan(i, j)); o.rotation.y = tempatBagi.putar; hidangan.add(o) }))
  const siapSaji = gabung(hidangan)
  grup.add(siapSaji)

  // Satu perahu nelayan di laut, dan satu lagi ditarik ke pantai.
  const perahu = buatPerahu(), tepian = buatPerahu(), arahLaut = tempatPenanda.titik(9.5, -17), pantai = tempatPenanda.titik(8.6, -3.2, 0.12)
  for (const o of [perahu, tepian]) o.scale.multiplyScalar(2.5)
  perahu.position.copy(arahLaut)
  perahu.rotation.y = tempatPenanda.putar + 1.2
  tepian.position.copy(pantai)
  tepian.rotation.set(0, tempatPenanda.putar + 2.7, 0.16)
  grup.add(perahu, tepian, gabung(diam))

  return {
    grup, bekal, tempatBekal, alasBekal, batu, bendera, letakBatu, kibar, tempatPenanda, alasPenanda, peneduh, tempatTeduh, bata, kotak, letakCetakan, tempatBata, alasBata, tempatBagi, alasBagi, diNampan, siapSaji,
    /** Menyesuaikan dunia dengan jumlah bacaan yang sudah selesai. */
    setel(selesai: number) {
      bekal.atur(UJUNG.map(() => +(selesai > 0)), +(selesai > 0))
      batu.forEach((o, i) => { o.visible = true; o.position.copy(letakBatu(i, selesai > 2)); o.rotation.y = tempatPenanda.putar + i * 1.3 })
      bendera.visible = selesai > 2
      kibar()
      LEMBAR.forEach((_, i) => peneduh.atur(i, +(selesai > 4)))
      bata.forEach((o) => { o.visible = selesai > 5 })
      kotak.isi(0)
      letakCetakan(2.35, 0.75)
      siapSaji.visible = selesai > 6
    },
    gerak(jam: number, waktu: number) {
      laut.gerak(jam, waktu)
      perahu.position.y = MUKA_LAUT + 0.12 + Math.sin(jam * 1.1) * 0.07
      perahu.rotation.z = Math.sin(jam * 0.9) * 0.06
      redupkan(cahaya, waktu)
    },
  }
}
