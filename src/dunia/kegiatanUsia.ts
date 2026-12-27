import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import { Barang } from './barang'
import { pahat } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, letakPos, meja, PANJANG } from './medan'

const HITUNG: IdNarasi[] = ['34-sepuluh', '35-dua-puluh', '36-tiga-puluh', '37-empat-puluh']
const JUDUL = ['Usia diutus', 'Di Makkah', 'Di Madinah']
const TEBAL = 0.16

/** Angka tahun di permukaan batu. */
function angka(n: number, lebar: number) {
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = k.height = 256
  c.fillStyle = '#33241a'
  c.textAlign = 'center'
  c.font = '700 150px "Reem Kufi", sans-serif'
  c.fillText(String(n), 128, 150)
  c.font = '700 54px "Alegreya Sans", sans-serif'
  c.fillText('tahun', 128, 212)
  const peta = new T.CanvasTexture(k)
  peta.colorSpace = T.SRGBColorSpace
  peta.anisotropy = 4
  const o = new T.Mesh(new T.PlaneGeometry(lebar, lebar).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: peta, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 }))
  o.position.y = TEBAL / 2 + 0.015
  o.receiveShadow = true
  return o
}
/** Batu pijakan. Panjangnya sebanding dengan jumlah tahun. */
function pijakan(panjang: number, benih: number) {
  const g = pahat(new T.BoxGeometry(panjang, TEBAL, 1.02, Math.max(2, Math.round(panjang / 0.45)), 1, 3), 0.09, benih), p = g.attributes.position
  // Permukaan atasnya rata supaya angkanya terbaca.
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, TEBAL / 2)
  g.computeVertexNormals()
  const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: ['#f3e4c6', '#ead8b6', '#f6e9cf', '#eedcbb'][benih % 4], flatShading: true, roughness: 1 }))
  o.castShadow = o.receiveShadow = true
  return new T.Group().add(o)
}

/** Anak kecil menghitung empat puluh tahun. Yang lebih besar menyusun garis waktu 40, 13, dan 10 tahun. */
export function usia({ tingkat, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', p = diJalur(letakPos[2].u + 5.4 / PANJANG), m = meja(p, { x: p.ax, z: p.az })
  const tahun = kecil ? [10, 10, 10, 10] : [40, 13, 10], ukuran = tahun.map((t) => t * (kecil ? 0.1 : 0.084)), celah = 0.14
  const total = ukuran.reduce((a, b) => a + b, celah * (tahun.length - 1))
  /** Titik tengah tiap batu kalau dijajarkan menurut urutan ini. */
  const jajar = (urutan: number[]) => { let x = -total / 2; const c: number[] = []; for (const i of urutan) { c[i] = x + ukuran[i] / 2; x += ukuran[i] + celah } return c }
  const tujuan = jajar(tahun.map((_, i) => i)), awal = jajar(kecil ? [0, 1, 2, 3] : [2, 0, 1])
  const miring = Math.atan2(m.titik(1, 0)[1] - m.titik(-1, 0)[1], 2), slot = tujuan.map((x) => new T.Vector3(...m.titik(x, -0.75, 0.09)))
  let isi = 0, sampai = 0, jeda = 0, usai = false
  const lapori = () => lapor.maju({ isi: sampai, total: tahun.length, rincian: kecil ? undefined : JUDUL.map((nama, i) => ({ nama, isi: +(i < sampai), butuh: 1 })) })
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => slot[Math.min(isi, slot.length - 1)],
    terima: (b) => {
      if (!kecil && +b.jenis !== isi) { lapor.bunyi('keliru'); lapor.ucap('38-usia-lain'); return null }
      return slot[isi++]
    },
    sampai: (b) => {
      lapor.bunyi('taruh')
      bekasSlot[sampai].visible = false
      if (kecil) { b.o.add(angka((sampai + 1) * 10, 0.86)); lapor.ucap(HITUNG[sampai]) }
      sampai++
      lapori()
      // Hitungan terakhir diucapkan sampai selesai sebelum pujian.
      if (sampai === tahun.length) { lapor.bunyi('selesai'); jeda = kecil ? 1.7 : 0.5 }
    },
  })
  const bekasSlot = tujuan.map((_, i) => {
    const o = new T.Mesh(new T.PlaneGeometry(ukuran[i], 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.55, depthWrite: false }))
    o.position.copy(slot[i])
    o.rotation.set(0, m.putar, miring)
    barang.grup.add(o)
    return o
  })
  tahun.forEach((t, i) => {
    const o = pijakan(ukuran[i], 70 + i)
    if (!kecil) o.add(angka(t, Math.min(0.86, ukuran[i] * 0.95)))
    o.rotation.set(0, m.putar, miring)
    barang.tambah(o, String(i), new T.Vector3(...m.titik(awal[i], 1.15, 0.09)), Math.max(0.75, ukuran[i] / 2.6))
  })
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam' && (kecil || +b.jenis === isi))
  lapori()
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { ...m.letak(-total / 2 - 2, -0.9), arah: Math.atan2(p.ax, p.az) },
    bingkai: () => ({ pusat: new T.Vector3(...m.titik(0, 0.2, 0.3)), dari: new T.Vector3(m.dekat.x, 1.15, m.dekat.z), lebar: total + 1, tinggi: 5 }),
    kenang: () => ({ pusat: new T.Vector3(...m.titik(0, -0.5, 0.2)), dari: new T.Vector3(m.dekat.x, 0.95, m.dekat.z), lebar: total + 0.5, tinggi: 3.4 }),
    bantu: '33-usia-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.15), ke: slot[isi].clone() } : null },
  }
}
