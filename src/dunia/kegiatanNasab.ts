import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import { Barang, lingkaran } from './barang'
import { nampan } from './benda'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, letakPos, meja, PANJANG } from './medan'

/** Makin kecil nampannya, makin dekat dengan Rasulullah ﷺ. Nama beliau sendiri tidak dijadikan barang permainan. */
const NASAB: { nama: string; id: IdNarasi; jari: number; dasar: string; tepi: string }[] = [
  { nama: 'Kinanah', id: 'b1-15-kinanah', jari: 1.3, dasar: '#dcb878', tepi: '#a8402f' },
  { nama: 'Quraisy', id: 'b1-16-quraisy', jari: 0.9, dasar: '#ead2a0', tepi: '#3f6f86' },
  { nama: 'Bani Hasyim', id: 'b1-17-bani-hasyim', jari: 0.52, dasar: '#f5e8c8', tepi: '#5d7d3c' },
]
const TEBAL = 0.12

/** Menyusun tiga nampan, dari kelompok yang paling besar sampai yang paling kecil di dalamnya. */
export function nasab({ tingkat, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', p = diJalur(letakPos[0].u + 5.6 / PANJANG), m = meja(p, { x: p.ax, z: p.az })
  const pusat = new T.Vector3(...m.titik(0, -1, 0.13))
  // Yang lebih besar mengurutkan namanya, jadi semua nampan mula-mula sama besar.
  const awal = NASAB.map((n) => (kecil ? 0.66 : 0.68 / n.jari)), urutan = kecil ? [1, 0, 2] : [2, 0, 1]
  const lebar = urutan.map((i) => NASAB[i].jari * awal[i] * 2), total = lebar.reduce((a, b) => a + b, 0.28 * 2)
  const potong = NASAB.map((n, i) => nampan(n.jari, n.dasar, n.tepi, n.nama, NASAB[i + 1]?.jari))
  let isi = 0, sampai = 0, jeda = 0, usai = false, baru = 0
  // Nampan yang namanya sedang disebut menyala, dan yang lain meredup sedikit.
  const terang = NASAB.map(() => 0), sorot = (ke: number, dt: number) => potong.forEach((p, i) => p.sorot((terang[i] += ((ke < 0 ? 0 : i === ke ? 1 : -1) - terang[i]) * (1 - Math.exp(-dt * 4)))))
  const lapori = () => lapor.maju({ isi: sampai, total: 3, rincian: NASAB.map((n, i) => ({ nama: n.nama, isi: +(i < sampai), butuh: 1 })) })
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => pusat,
    terima: (b) => {
      if (+b.jenis !== isi) { lapor.bunyi('keliru'); lapor.ucap(kecil ? 'b1-13-nasab-lain' : 'b1-14-nasab-lain-nama'); return null }
      return pusat.clone().setY(pusat.y + TEBAL * isi++)
    },
    sampai: () => {
      lapor.bunyi('taruh')
      potong[sampai].pasang()
      lapor.ucap(NASAB[sampai].id)
      sampai++
      baru = 1.4
      lapori()
      if (sampai === 3) { lapor.bunyi('selesai'); jeda = 1.7 }
    },
  })
  let x = -total / 2
  for (const [n, i] of urutan.entries()) {
    const o = potong[i].grup
    o.scale.setScalar(awal[i])
    o.rotation.y = m.putar
    barang.tambah(o, String(i), new T.Vector3(...m.titik(x + lebar[n] / 2, 1.35, 0.1)), Math.max(0.6, lebar[n] / 2))
    x += lebar[n] + 0.28
  }
  const cincin = lingkaran(1.5)
  cincin.position.copy(pusat).y -= 0.05
  barang.grup.add(cincin)
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam' && +b.jenis === isi)
  lapori()
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { ...m.letak(-total / 2 - 1.9, -1), arah: Math.atan2(p.ax, p.az) },
    bingkai: () => ({ pusat: new T.Vector3(...m.titik(0, 0.15, 0.2)), dari: new T.Vector3(m.dekat.x, 1.25, m.dekat.z), lebar: total + 0.7, tinggi: 5 }),
    kenang: () => ({ pusat: pusat.clone(), dari: new T.Vector3(m.dekat.x, 1.05, m.dekat.z), lebar: 3.7, tinggi: 3.7 }),
    kisahkan: sorot,
    bantu: 'b1-12-nasab-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (y) => kecil && y === b)
      // Nampan membesar ke ukuran aslinya sambil terbang ke tempatnya.
      for (const c of barang.semua) if (c.keadaan === 'terbang' || c.keadaan === 'jadi') c.o.scale.setScalar(c.o.scale.x + (1 - c.o.scale.x) * (1 - Math.exp(-dt * 7)))
      baru = Math.max(0, baru - dt)
      sorot(baru > 0 ? sampai - 1 : -1, dt)
      cincin.scale.setScalar(1 + Math.sin(jam * 3) * 0.03)
      cincin.visible = sampai < 3
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.1), ke: pusat.clone() } : null },
  }
}
