import { campur, halus } from './acak'
import { Barang, type Butir } from './barang'
import { CETAK, tanahLiat } from './hijrah'
import type { Ctx, Kegiatan } from './kegiatan'

/** Tempat cetakan setelah semua batanya jadi. */
const PINGGIR = { x: 2.35, z: 0.75 }, Z = -0.2

/** Mencetak bata dari tanah liat untuk rumah tetangga. Batanya bukan untuk masjid di dalam hadits. */
export function bata({ tingkat, tegak, hijrah: ada, lapor }: Ctx): Kegiatan {
  const { bata: hasil, kotak, letakCetakan, tempatBata: { titik, putar }, alasBata: alas } = ada!, kecil = tingkat === 'kecil', total = CETAK.length
  hasil.forEach((o) => { o.visible = false })
  let ke = 0, keadaan: 'kosong' | 'terbang' | 'penuh' | 'angkat' = 'kosong', isi = 0, t = 0, jeda = 0, usai = false
  const lapori = () => lapor.maju({ isi: ke, total }), pusat = () => titik(CETAK[Math.min(ke, total - 1)], Z).setY(alas + 0.1)
  const barang: Barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: pusat,
    terima: (b) => {
      if (keadaan === 'angkat' || keadaan === 'terbang' || ke >= total) return null
      if (b.tetap) {
        if (keadaan === 'kosong') lapor.ucap('b5-61-bata-bantu')
        else { keadaan = 'angkat'; t = 0; hasil[ke].visible = true; kotak.isi(0); isi = 0; lapor.bunyi('taruh') }
        return null
      }
      if (keadaan === 'penuh') { lapor.bunyi('keliru'); lapor.ucap('b5-62-bata-lain'); return null }
      keadaan = 'terbang'
      return pusat()
    },
    sampai: (b) => { b.o.visible = false; keadaan = 'penuh'; lapor.bunyi('taruh') },
  })
  const liat = CETAK.map((x, i) => { const o = tanahLiat(50 + i); o.rotation.y = i * 1.9; return barang.tambah(o, 'tanah', titik(x, 1.5).setY(titik(x, 1.5).y + 0.04), 0.62) })
  const alat: Butir = barang.tambah(kotak.grup, 'cetakan', pusat(), 0.78, true)
  kotak.isi(0)
  letakCetakan(CETAK[0], Z)
  const berikut = (): Butir | undefined => {
    if (ke >= total || keadaan === 'angkat' || keadaan === 'terbang') return
    if (keadaan === 'penuh') return isi > 0.95 ? alat : undefined
    return barang.semua.some((b) => b.keadaan === 'pulang') ? undefined : liat[ke].keadaan === 'diam' ? liat[ke] : liat.find((b) => b.keadaan === 'diam')
  }
  lapori()
  const arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-5.4, 6.8)
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => ({ pusat: titik(0, 0.45).setY(alas + 0.35), dari: arah.clone().setY(0.72), lebar: tegak ? 4.9 : 7.4, tinggi: 4.6 }),
    kenang: () => ({ pusat: titik(0, -0.4).setY(alas + 0.45), dari: arah.clone().setY(0.42), lebar: tegak ? 4.7 : 7, tinggi: 3.8 }),
    bantu: 'b5-61-bata-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      if (keadaan === 'penuh') kotak.isi(isi = Math.min(1, isi + dt * 3.4))
      if (keadaan === 'angkat') {
        t = Math.min(1, t + dt / 1.05)
        // Cetakannya diangkat lurus dulu supaya batanya tidak rusak, lalu berpindah ke tempat berikutnya.
        const akhir = ke === total - 1, tuju = akhir ? PINGGIR : { x: CETAK[ke + 1], z: Z }, w = halus(0.32, 0.8, t)
        letakCetakan(campur(CETAK[ke], tuju.x, w), campur(Z, tuju.z, w), 0.75 * halus(0, 0.32, t) * halus(1, 0.76, t))
        if (t === 1) {
          ke++
          lapori()
          keadaan = 'kosong'
          if (ke === total) { lapor.bunyi('selesai'); jeda = 0.8 } else alat.rumah.copy(pusat())
        }
      } else if (kecil && b === alat) letakCetakan(CETAK[ke], Z, Math.abs(Math.sin(jam * 3.4)) * 0.07)
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat() {
      const b = berikut(), p = pusat()
      if (!b) return null
      return b === alat ? { dari: p.setY(p.y + 0.25) } : { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: p.setY(p.y + 0.25) }
    },
  }
}
