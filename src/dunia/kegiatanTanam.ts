import * as T from 'three'
import { sedangBicara } from '../narator'
import { halus } from './acak'
import { Barang, type Butir, lingkaran, pancuran } from './barang'
import { benda } from './benda'
import { pahat } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'

type Jenis = 'biji' | 'tanah' | 'air'
const mat = (color: string) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 })
const bayang = (g: T.Group) => { g.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true }); return g }
/** Biji kurma yang mulai bertunas, dibuat jauh lebih besar dari aslinya supaya mudah disentuh. Warnanya krem dan kedua ujungnya runcing, supaya jelas bahwa ini biji. */
const biji = () => {
  const kulit = new T.SphereGeometry(0.17, 12, 8), p = kulit.attributes.position, g = new T.Group(), daun = mat('#7fa83c')
  for (let i = 0; i < p.count; i++) { const t = p.getX(i) / 0.17, l = 1 - 0.45 * Math.abs(t) ** 1.6; p.setXYZ(i, p.getX(i) * 2, p.getY(i) * l, p.getZ(i) * l) }
  kulit.computeVertexNormals()
  const batang = new T.Mesh(new T.CylinderGeometry(0.018, 0.026, 0.2, 5).translate(0, 0.1, 0), daun)
  g.add(new T.Mesh(kulit.translate(0, 0.16, 0), mat('#ecd3a0')), new T.Mesh(new T.SphereGeometry(0.1, 8, 5).scale(2.3, 0.18, 0.16).translate(0, 0.316, 0.035), mat('#c49a5e')))
  batang.position.set(0.04, 0.3, -0.03)
  g.add(batang)
  for (const s of [-1, 1]) {
    const d = new T.Mesh(new T.ConeGeometry(0.06, 0.24, 4).scale(1, 1, 0.3).translate(0, 0.12, 0), daun)
    d.position.set(0.04, 0.48, -0.03)
    d.rotation.z = -0.75 * s
    g.add(d)
  }
  return bayang(g)
}
const gundukan = (r: number, benih: number) => new T.Mesh(pahat(new T.SphereGeometry(r, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), 0.06, benih), mat('#7d5836'))
const tanah = () => { const isi = gundukan(0.35, 31); isi.position.y = 0.3; return bayang(new T.Group().add(new T.Mesh(new T.CylinderGeometry(0.4, 0.29, 0.34, 11).translate(0, 0.17, 0), mat('#c79a55')), isi)) }
const BUAT: Record<Jenis, () => T.Group> = { biji, tanah, air: benda.air }

/** Miringnya kantong saat menuang, dan letak mulutnya di model `benda.air`. */
const MIRING = 1.9, MULUT = 0.92

/** Menanam kurma, lalu menunggu. Ini latihan sabar dan berharap, bukan adegan dari hadits. */
export function tanam({ tingkat, tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const { tempat: { titik, putar }, lubang, alas: alasKebun, tanaman } = ada!.kebun!, kecil = tingkat === 'kecil'
  const URUT: Jenis[] = kecil ? ['biji', 'air'] : ['biji', 'tanah', 'air'], daftar: Jenis[] = kecil ? ['biji', 'air', 'biji', 'air'] : ['air', 'biji', 'tanah', 'biji', 'air', 'tanah']
  let ke = 0, sampai = 0, tumbuh = -1, usai = false
  tanaman.forEach((o) => { o.visible = false })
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
    kenang: () => menunggu,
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
        tanaman.forEach((o, i) => { const k = halus(0.6 + i * 0.5, 5 + i * 0.4, tumbuh); o.visible = k > 0; o.scale.setScalar(Math.max(0.02, k)) })
        // Kalimat naratornya didengarkan sampai selesai, supaya menunggunya terasa.
        if (tumbuh > 5.8 && (!sedangBicara() || tumbuh > 12)) { usai = true; lapor.selesai() }
      }
    },
    tekan: (s) => { if (tumbuh < 0) barang.tekan(s) }, geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(), l = lubang[aktif()]; return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.35), ke: l.clone().setY(l.y + 0.3) } : null },
  }
}
