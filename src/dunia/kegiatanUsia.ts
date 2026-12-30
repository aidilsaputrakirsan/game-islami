import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import { halus, jepit } from './acak'
import { Barang, kepulan } from './barang'
import { balok, matAus, matPejal } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, letakPos, meja, PANJANG } from './medan'

const HITUNG: IdNarasi[] = ['34-sepuluh', '35-dua-puluh', '36-tiga-puluh', '37-empat-puluh']
const JUDUL = ['Usia diutus', 'Di Makkah', 'Di Madinah']
const TEBAL = 0.24, LEBAR = 1.6, DALAM = 0.84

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
  o.position.y = TEBAL / 2 + 0.022
  o.receiveShadow = true
  return o
}
/** Batu pijakan yang tepinya sudah aus. Cahaya di lereng ini redup, jadi batunya sedikit lebih terang supaya angkanya terbaca. */
function pijakan(panjang: number, dalam: number, benih: number) {
  const bahan = matPejal(['#f3d8a8', '#ecce9a', '#f7dfb4', '#efd3a2'][benih % 4])
  bahan.emissive.set('#6b5233')
  bahan.emissiveIntensity = 0.3
  const o = new T.Mesh(balok(panjang, TEBAL, dalam, benih, 3, 0.07), bahan)
  o.castShadow = o.receiveShadow = true
  return new T.Group().add(o)
}

/**
 * Anak kecil menghitung empat puluh tahun. Batunya disusun menjadi anak tangga yang naik searah jalannya, satu anak tangga untuk sepuluh tahun.
 * Yang lebih besar menyusun garis waktu 40, 13, dan 10 tahun, jadi batunya dijajarkan dan panjangnya sebanding dengan tahunnya.
 */
export function usia({ tingkat, tegak, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', p = diJalur(letakPos[2].u + 5.4 / PANJANG), m = meja(p, kecil ? { x: -p.az, z: p.ax } : { x: p.ax, z: p.az })
  const tahun = kecil ? [10, 10, 10, 10] : [40, 13, 10], ukuran = tahun.map((t) => (kecil ? LEBAR : t * 0.084)), celah = 0.14
  const total = ukuran.reduce((a, b) => a + b, celah * (tahun.length - 1))
  /** Titik tengah tiap batu kalau dijajarkan menurut urutan ini. */
  const jajar = (urutan: number[]) => { let x = -total / 2; const c: number[] = []; for (const i of urutan) { c[i] = x + ukuran[i] / 2; x += ukuran[i] + celah } return c }
  const datar = (x: number, z: number) => new T.Vector3(...m.titik(x, z, TEBAL / 2 - 0.02)), maju = DALAM + 0.05
  /** Tiap anak tangga sedikit lebih tinggi daripada tanjakan jalannya sendiri. */
  const anak = (i: number) => { const v = new T.Vector3(...m.titik(0, 0.3 - i * maju, 0)); return v.setY(v.y + 0.1 + i * 0.07 + TEBAL / 2) }
  const slot = kecil ? tahun.map((_, i) => anak(i)) : jajar(tahun.map((_, i) => i)).map((x) => datar(x, -0.75))
  // Batu yang menunggu: dua di kiri dan dua di kanan. Di layar tegak, keempatnya di depan tangganya.
  const awal = kecil ? tahun.map((_, i) => (tegak ? datar(i % 2 ? 0.9 : -0.9, 1.75 + (i >> 1) * 1.05) : datar(i % 2 ? 1.95 : -1.95, 1.1 - (i >> 1) * 1.1))) : jajar([2, 0, 1]).map((x) => datar(x, 1.15))
  /** Miringnya batu yang masih tergeletak di tanjakan. Setelah dipasang, anak tangganya rata. */
  const lereng = Math.atan2(m.titik(0, -1)[1] - m.titik(0, 1)[1], 2), miring = Math.atan2(m.titik(1, 0)[1] - m.titik(-1, 0)[1], 2)
  let isi = 0, sampai = 0, jeda = 0, usai = false
  const lapori = () => lapor.maju({ isi: sampai, total: tahun.length, rincian: kecil ? undefined : JUDUL.map((nama, i) => ({ nama, isi: +(i < sampai), butuh: 1 })) })
  const debu = kepulan()
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => slot[Math.min(isi, slot.length - 1)],
    terima: (b) => {
      if (!kecil && +b.jenis !== isi) { lapor.bunyi('keliru'); lapor.ucap('38-usia-lain'); return null }
      return slot[isi++]
    },
    sampai: (b) => {
      lapor.bunyi('batu')
      debu.tiup(b.o.position.clone().setY(b.o.position.y - TEBAL / 2), ukuran[+b.jenis])
      bekasSlot[sampai].visible = false
      if (kecil) { b.o.add(angka((sampai + 1) * 10, DALAM)); lapor.ucap(HITUNG[sampai]) }
      sampai++
      lapori()
      // Hitungan terakhir diucapkan sampai selesai sebelum pujian.
      if (sampai === tahun.length) { lapor.bunyi('selesai'); jeda = kecil ? 1.7 : 0.5 }
    },
  })
  const bekasSlot = slot.map((t, i) => {
    const o = new T.Mesh(new T.PlaneGeometry(ukuran[i], kecil ? DALAM : 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.55, depthWrite: false }))
    o.position.copy(t).y += 0.03 - TEBAL / 2
    o.rotation.set(0, m.putar, kecil ? 0 : miring)
    barang.grup.add(o)
    return o
  })
  // Alas tangganya sudah ada: batu kasar yang makin tinggi, supaya anak tangganya tidak melayang.
  if (kecil) {
    const bahan = matAus('#a8927a')
    slot.forEach((t, i) => {
      const o = new T.Mesh(balok(LEBAR + 0.14, 0.6, maju + 0.06, 80 + i, 2, 0.09), bahan)
      o.position.copy(t).y -= TEBAL / 2 + 0.29
      o.rotation.y = m.putar
      o.castShadow = o.receiveShadow = true
      barang.grup.add(o)
    })
  }
  tahun.forEach((t, i) => {
    const o = pijakan(ukuran[i], kecil ? DALAM : 1.02, 70 + i)
    if (!kecil) o.add(angka(t, Math.min(0.86, ukuran[i] * 0.95)))
    o.rotation.set(kecil ? lereng : 0, m.putar, kecil ? 0 : miring, 'YXZ')
    barang.tambah(o, String(i), awal[i], kecil ? 0.85 : Math.max(0.75, ukuran[i] / 2.6))
  })
  barang.grup.add(debu.o)
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam' && (kecil || +b.jenis === isi))
  lapori()
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    // Untanya menunggu di atas tangga sambil menoleh ke pemain.
    parkir: kecil ? { ...m.letak(-1.5, -4.7), arah: Math.atan2(m.dekat.x, m.dekat.z) + 0.75 } : { ...m.letak(-total / 2 - 2, -0.9), arah: Math.atan2(p.ax, p.az) },
    // Unta yang lewat di atasnya ikut naik, supaya kakinya tidak tenggelam di anak tangga.
    tumpuan(x, z) {
      if (!kecil) return 0
      const dx = x - p.x, dz = z - p.z, sisi = Math.abs(-dx * p.az + dz * p.ax), s = dx * p.ax + dz * p.az, i = jepit((s + 0.3) / maju, 0, 3)
      return (0.1 + i * 0.07 + TEBAL) * halus(LEBAR / 2 + 0.7, LEBAR / 2, sisi) * halus(-1.6, -0.6, s) * halus(maju * 3 + 1.4, maju * 3 + 0.3, s)
    },
    bingkai: () => (!kecil
      ? { pusat: new T.Vector3(...m.titik(0, 0.2, 0.3)), dari: new T.Vector3(m.dekat.x, 1.15, m.dekat.z), lebar: total + 1, tinggi: 5 }
      : { pusat: new T.Vector3(...m.titik(0, tegak ? 0.5 : -0.3, 0.3)), dari: new T.Vector3(m.dekat.x, tegak ? 1.05 : 0.85, m.dekat.z), lebar: tegak ? 3.9 : 6, tinggi: tegak ? 5.6 : 4.3 }),
    kenang: () => (kecil
      ? { pusat: slot[1].clone().lerp(slot[2], 0.5), dari: new T.Vector3(m.dekat.x, 0.8, m.dekat.z), lebar: 2.7, tinggi: tegak ? 4 : 5.4 }
      : { pusat: new T.Vector3(...m.titik(0, -0.5, 0.2)), dari: new T.Vector3(m.dekat.x, 0.95, m.dekat.z), lebar: total + 0.5, tinggi: 3.4 }),
    bantu: '33-usia-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      debu.gerak(dt)
      if (kecil) for (const { o, keadaan, t } of barang.semua) o.rotation.x = keadaan === 'terbang' ? lereng * (1 - t) : keadaan === 'jadi' ? 0 : lereng
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.15), ke: slot[isi].clone() } : null },
  }
}
