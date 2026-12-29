import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import { campur } from './acak'
import { Barang } from './barang'
import { lentera as buatLentera } from './benda'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, letakPos, meja, PANJANG } from './medan'

const HARI: [string, IdNarasi][] = [['Ahad', 'b1-25-ahad'], ['Senin', 'b1-25-senin'], ['Selasa', 'b1-25-selasa'], ['Rabu', 'b1-25-rabu'], ['Kamis', 'b1-25-kamis'], ['Jumat', 'b1-25-jumat'], ['Sabtu', 'b1-25-sabtu']]
const SENIN = 1, SENJA = 0.45

/** Menyalakan tujuh lentera hari, lalu menunjuk hari Senin. */
export function lentera({ tingkat, tegak, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', p = diJalur(letakPos[1].u + 6 / PANJANG), m = meja(p, { x: p.ax, z: p.az })
  const susunan = kecil ? [0, 1, 2, 3, 4, 5, 6] : [3, 0, 5, 1, 6, 2, 4]
  // Di layar tegak, lenteranya dua baris supaya nama harinya tetap terbaca.
  const kolom = tegak ? 4 : 7, jarak = 1.08, baris = Math.ceil(7 / kolom)
  const nyala = HARI.map(() => false), kini = HARI.map(() => 0)
  let urut = 0, jeda = 0, usai = false, cari = false, lihatKitab = false
  const kitab = letakPos[1]
  const semua = HARI.map(([nama]) => buatLentera(nama))
  const lapori = () => lapor.maju({ isi: urut, total: 7 })
  const barang = new Barang({
    angkat: () => {},
    sasaran: (b) => b.rumah,
    terima: (b) => {
      const i = +b.jenis
      if (jeda > 0 || usai) return null
      if (cari) {
        if (i !== SENIN) { lapor.bunyi('keliru'); lapor.ucap('b1-23-lentera-lain'); return null }
        lapor.bunyi('selesai')
        lapor.ucap(HARI[SENIN][1])
        cari = false
        usai = true
        jeda = 4.4
        return null
      }
      if (nyala[i]) return null
      if (!kecil && i !== urut) { lapor.bunyi('keliru'); lapor.ucap('b1-23-lentera-lain'); return null }
      nyala[i] = true
      urut++
      lapor.bunyi('api')
      lapor.ucap(HARI[i][1])
      lapori()
      if (urut === 7) jeda = 1.7
      return null
    },
    sampai: () => {},
  })
  susunan.forEach((i, n) => {
    const b = Math.floor(n / kolom), banyak = Math.min(kolom, 7 - b * kolom), x = ((n % kolom) - (banyak - 1) / 2) * jarak, z = b * 2 - (baris - 1) * 0.95
    // Barisnya sedikit melengkung, supaya semua papan nama menghadap pemain.
    const v = new T.Vector3(...m.titik(x, z + 0.05 * x * x, 0.02)), o = semua[i].grup
    o.position.copy(v)
    o.rotation.y = m.putar - x * 0.05
    barang.grup.add(o)
    barang.tambah(o, String(i), v, 0.6, true)
  })
  const berikut = () => (jeda > 0 || usai ? undefined : barang.semua.find((b) => (cari ? +b.jenis === SENIN : kecil ? !nyala[+b.jenis] : +b.jenis === urut)))
  lapori()
  const semuaLentera = () => ({ pusat: new T.Vector3(...m.titik(0, 0, 0.45)), dari: new T.Vector3(m.dekat.x, tegak ? 0.95 : 0.5, m.dekat.z), lebar: kolom * jarak + (tegak ? 0.5 : 1.7), tinggi: tegak ? 4.8 : 3.5 })
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    // Senja, supaya cahaya lenteranya terlihat. Langitnya sengaja tidak menjadi terang ketika hari Senin ditemukan.
    suasana: SENJA,
    parkir: { ...m.letak(-kolom * jarak * 0.5 - 1.7, -1.4), arah: Math.atan2(p.ax, p.az) },
    // Setelah hari Senin ditemukan, pandangan berpindah ke kitab untuk melihat nama beliau ﷺ dituliskan.
    bingkai: () => (lihatKitab ? { pusat: new T.Vector3(kitab.x, kitab.y + 1.45, kitab.z), dari: new T.Vector3(m.dekat.x * 0.65 + p.ax * 0.75, 0.22, m.dekat.z * 0.65 + p.az * 0.75), lebar: 3.6, tinggi: 3.7 } : semuaLentera()),
    kenang: semuaLentera,
    get bantu() { return cari ? ('b1-24-lentera-cari' as const) : ('b1-22-lentera-bantu' as const) },
    perbarui(dt, jam) {
      barang.perbarui(dt, jam, () => false)
      const k = 1 - Math.exp(-dt * 5)
      semua.forEach((l, i) => {
        // Saat mencari, anak kecil dibantu cahaya Senin yang lebih terang.
        const mau = usai ? (i === SENIN ? 1.6 : 0.12) : cari ? (kecil && i === SENIN ? 1.35 + Math.sin(jam * 4) * 0.25 : 0.55) : nyala[i] ? 1 : 0
        l.terang((kini[i] = campur(kini[i], mau, k)))
      })
      if (usai && !lihatKitab && jeda < 3.3) { lihatKitab = true; lapor.nama() }
      if (jeda > 0 && (jeda -= dt) <= 0) {
        if (usai) lapor.selesai()
        else { cari = true; lapor.ucap('b1-24-lentera-cari') }
      }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.rumah.clone().setY(b.rumah.y + 0.55) } : null },
  }
}
