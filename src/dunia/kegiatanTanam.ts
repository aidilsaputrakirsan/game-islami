import * as T from 'three'
import { sedangBicara } from '../narator'
import { campur, derau, halus, jepit } from './acak'
import { Barang, type Butir, lingkaran, pancuran } from './barang'
import { benda } from './benda'
import { pahat, tumpulkan } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'

type Jenis = 'biji' | 'tanah' | 'air'
const mat = (color: string) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 })
const bayang = (g: T.Group) => { g.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true }); return g }
/** Biji kurma yang mulai bertunas, dibuat jauh lebih besar dari aslinya supaya mudah disentuh. Ramping, berwarna madu muda, dengan alur memanjang dan satu tunas runcing seperti kecambah kurma sungguhan. */
const biji = () => {
  const P = 0.36, kulit = new T.SphereGeometry(1, 26, 18).rotateZ(Math.PI / 2), p = kulit.attributes.position, warna = new Float32Array(p.count * 3), w = new T.Color(), g = new T.Group()
  for (let i = 0; i < p.count; i++) {
    const t = p.getX(i), badan = (1 - 0.3 * Math.abs(t) ** 2.6) * 0.135, z = p.getZ(i), y = p.getY(i), sela = y > 0 ? Math.exp(-((z / 0.2) ** 2)) * (1 - Math.abs(t) ** 6) : 0
    p.setXYZ(i, t * P, y * badan * (1 - 0.5 * sela), z * badan * 1.06)
    w.set('#cf9f5f').lerp(new T.Color('#8a5c33'), Math.min(1, sela * 0.95 + 0.25 * Math.abs(t) ** 5)).multiplyScalar(0.92 + derau(t * 9 + 3, z * 6) * 0.16).toArray(warna, i * 3)
  }
  kulit.setAttribute('color', new T.BufferAttribute(warna, 3))
  kulit.computeVertexNormals()
  g.add(new T.Mesh(kulit.translate(0, 0.14, 0), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })))
  // Tunasnya satu helai yang menggulung, dan akarnya kecil di ujung yang lain.
  const helai = (titik: [number, number, number][], jari: number, warna: string) => {
    const c = new T.CatmullRomCurve3(titik.map((q) => new T.Vector3(...q))), o = new T.TubeGeometry(c, 14, jari, 8), q = o.attributes.position, tengah = new T.Vector3()
    for (let i = 0; i < q.count; i++) { const u = Math.floor(i / 9) / 14; c.getPointAt(u, tengah); const s = Math.sin(Math.PI * Math.min(1, 0.3 + u * 0.7)) ** 0.7; q.setXYZ(i, campur(tengah.x, q.getX(i), s), campur(tengah.y, q.getY(i), s), campur(tengah.z, q.getZ(i), s)) }
    o.computeVertexNormals()
    g.add(new T.Mesh(o, new T.MeshStandardMaterial({ color: warna, roughness: 0.7 })))
  }
  helai([[0.12, 0.24, 0], [0.16, 0.36, 0.01], [0.15, 0.5, 0.02], [0.2, 0.7, 0.02]], 0.03, '#8fb548')
  helai([[-0.32, 0.13, 0], [-0.42, 0.1, 0.03], [-0.47, 0.03, 0.05]], 0.018, '#f1e3c4')
  return bayang(g)
}
/** Tanah gembur yang ditumpuk. Permukaannya bergumpal, tetapi tidak bersudut tajam. */
const gundukan = (r: number, benih: number) => new T.Mesh(tumpulkan(pahat(new T.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), 0.055, benih), 0.65), new T.MeshStandardMaterial({ color: '#7d5836', roughness: 1 }))
const tanah = () => { const isi = gundukan(0.35, 31); isi.position.y = 0.3; return bayang(new T.Group().add(new T.Mesh(new T.CylinderGeometry(0.4, 0.29, 0.34, 11).translate(0, 0.17, 0), mat('#c79a55')), isi)) }
const BUAT: Record<Jenis, () => T.Group> = { biji, tanah, air: benda.air }

/** Miringnya kantong saat menuang, dan letak mulutnya di model `benda.air`. */
const MIRING = 1.9, MULUT = 0.92

/** Menanam kurma, lalu menunggu. Ini latihan sabar dan berharap, bukan adegan dari hadits. */
export function tanam({ tingkat, tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const { tempat: { titik, putar }, lubang, alas: alasKebun, tanaman, mulaiMenanam } = ada!.kebun!, kecil = tingkat === 'kecil'
  const URUT: Jenis[] = kecil ? ['biji', 'air'] : ['biji', 'tanah', 'air'], daftar: Jenis[] = kecil ? ['biji', 'air', 'biji', 'air'] : ['air', 'biji', 'tanah', 'biji', 'air', 'tanah']
  let ke = 0, sampai = 0, tumbuh = -1, usai = false
  mulaiMenanam()
  const grup = new T.Group(), basah = lubang.map((v, i) => { const o = gundukan(0.46, 60 + i); o.position.copy(v).y += 0.04; o.visible = false; o.receiveShadow = true; grup.add(o); return o })
  const lapori = () => lapor.maju({ isi: sampai, total: daftar.length, rincian: kecil ? undefined : URUT.map((j) => ({ nama: { biji: 'Biji', tanah: 'Tanah', air: 'Air' }[j], isi: barang.semua.filter((b) => b.jenis === j && b.keadaan === 'jadi').length, butuh: 2 })) })
  /** Lubang yang sedang dikerjakan. Satu lubang dituntaskan dulu, baru pindah ke lubang berikutnya. */
  const aktif = () => Math.min(lubang.length - 1, Math.floor(ke / URUT.length))
  const tuang: { b: Butir; t: number }[] = [], pancur = pancuran(), mulut = new T.Vector3()
  /** Kantongnya datang dari sisi luar tiap lubang, jadi airnya tidak pernah mengarah ke petani di antara keduanya. */
  const kanan = titik(1, 0).sub(titik(0, 0)).setY(0).normalize(), sisi = (n: number) => (n ? 1 : -1)
  const barang: Barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => lubang[aktif()],
    terima: (b) => {
      if (ke >= daftar.length) return null
      if (b.jenis !== URUT[ke % URUT.length]) { lapor.bunyi('keliru'); lapor.ucap(kecil ? 'b4-60-tanam-ajak' : 'b4-63-tanam-lain'); return null }
      const n = aktif()
      b.o.userData.lubang = n
      ke++
      // Setelah miring, mulut kantongnya tepat di atas lubang.
      if (b.jenis === 'air') return lubang[n].clone().addScaledVector(kanan, sisi(n) * MULUT * Math.sin(MIRING)).setY(lubang[n].y + 0.75 - MULUT * Math.cos(MIRING))
      return lubang[n].clone().setY(lubang[n].y + 0.05)
    },
    sampai: (b) => {
      const n = b.o.userData.lubang as number
      if (b.jenis === 'tanah') { b.o.visible = false; basah[n].visible = true }
      if (b.jenis === 'air') tuang.push({ b, t: 0 })
      lapor.bunyi('taruh')
      sampai++
      lapori()
    },
  })
  const kolom = tegak && !kecil ? 3 : daftar.length, jarak = 1.08
  daftar.forEach((j, i) => {
    const o = BUAT[j](), b = Math.floor(i / kolom)
    o.rotation.y = putar
    barang.tambah(o, j, titik(((i % kolom) - (kolom - 1) / 2) * jarak, 1.75 + b * 1.05).setY(alasKebun + 0.03), 0.56)
  })
  const baris = Math.ceil(daftar.length / kolom), tikar = benda.tikar(kolom * jarak + 0.2, baris * 1.05, '#a8402f', '#f0d9a4')
  tikar.position.copy(titik(0, 1.75 + ((baris - 1) * 1.05) / 2).setY(alasKebun))
  tikar.rotation.y = putar
  const cincin = lingkaran(0.66)
  grup.add(tikar, cincin, barang.grup, pancur.o)
  const berikut = () => (ke < daftar.length && !barang.semua.some((b) => b.keadaan === 'terbang' || b.keadaan === 'pulang') ? barang.semua.find((b) => b.keadaan === 'diam' && b.jenis === URUT[ke % URUT.length]) : undefined)
  lapori()
  const arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-5.4, 6.6)
  const menanam = { pusat: titik(0, tegak && !kecil ? 1.35 : 0.95, 0.35), dari: arah.clone().setY(0.75), lebar: tegak ? (kecil ? 4.9 : 4.1) : 7.4, tinggi: tegak ? 5 : 4.4 }
  const menunggu = { pusat: titik(0, -0.2, 1.35), dari: arah.clone().setY(0.3), lebar: tegak ? 5.2 : 8.4, tinggi: tegak ? 6 : 5 }
  return {
    grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => (tumbuh < 0 ? menanam : menunggu),
    // Selama pesannya dibacakan, puncak pohon di belakangnya ikut terlihat, karena burungnya hinggap di sana.
    kenang: () => ({ pusat: titik(0, -2.6, tegak ? 3.2 : 4), dari: arah.clone().setY(0.17), lebar: tegak ? 5.4 : 8.6, tinggi: tegak ? 7.2 : 6 }),
    bantu: 'b4-62-tanam-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      cincin.visible = ke < daftar.length
      cincin.position.copy(lubang[aktif()]).y += 0.24
      cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.06)
      pancur.o.visible = false
      for (const x of tuang) {
        const { o } = x.b, n = o.userData.lubang as number
        x.t += dt
        // Kantong airnya dimiringkan sampai airnya mengalir ke lubang, lalu tanahnya basah dan kantongnya disimpan.
        o.rotation.z = sisi(n) * MIRING * halus(0, 0.4, x.t)
        if (x.t > 0.36 && x.t < 1.15) { o.updateWorldMatrix(true, false); pancur.alir(mulut.set(0, MULUT, 0).applyMatrix4(o.matrixWorld), lubang[n].y + 0.12) }
        if (x.t > 0.75) { basah[n].visible = true; basah[n].material.color.set('#54371f') }
        if (x.t > 1.25) o.visible = false
      }
      if (tumbuh < 0 && sampai === daftar.length && tuang.every((x) => x.t > 1.5)) {
        tumbuh = 0
        tikar.visible = false
        for (const x of barang.semua) x.o.visible = false
        lapor.bunyi('selesai')
        lapor.ucap('b4-64-tanam-tumbuh')
      }
      if (tumbuh >= 0 && !usai) {
        tumbuh += dt
        // Setelah terbuka semua, pelepahnya tidak perlu dihitung lagi.
        if (tumbuh < 6.5) tanaman.forEach((o, i) => o.tumbuh(jepit((tumbuh - 0.6 - i * 0.4) / 4.6, 0, 1)))
        // Kalimat naratornya didengarkan sampai selesai, supaya menunggunya terasa.
        if (tumbuh > 5.8 && (!sedangBicara() || tumbuh > 12)) { usai = true; lapor.selesai() }
      }
    },
    tekan: (s) => { if (tumbuh < 0) barang.tekan(s) }, geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(), l = lubang[aktif()]; return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.35), ke: l.clone().setY(l.y + 0.3) } : null },
  }
}
