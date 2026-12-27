import * as T from 'three'
import { Barang, lingkaran } from './barang'
import { batuPipih, PIPIH } from './hijrah'
import type { Ctx, Kegiatan } from './kegiatan'

/** Menyusun lagi batu penanda jalan yang roboh. Ini latihan menunjukkan jalan, bukan bagian dari hadits. */
export function penanda({ tingkat, tegak, hijrah: ada, lapor }: Ctx): Kegiatan {
  const { tempatPenanda: { titik, putar }, alasPenanda: alas, letakBatu, batu, bendera } = ada!, kecil = tingkat === 'kecil', total = PIPIH.length
  batu.forEach((o) => { o.visible = false })
  bendera.visible = false
  let ke = 0, sampai = 0, tancap = -1, usai = false
  const lapori = () => lapor.maju({ isi: sampai, total }), puncak = bendera.position.y
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => letakBatu(Math.min(ke, total - 1), true),
    terima: (b) => {
      if (+b.jenis !== ke) { lapor.bunyi('keliru'); lapor.ucap('b5-32-penanda-lain'); return null }
      return letakBatu(ke++, true)
    },
    sampai: () => {
      lapor.bunyi('taruh')
      sampai++
      lapori()
      if (sampai === total) { tancap = 0; bendera.visible = true }
    },
  })
  PIPIH.forEach((p, i) => {
    const o = batuPipih(i), v = letakBatu(i, false)
    o.rotation.y = putar + i * 1.3
    barang.tambah(o, String(i), v, Math.max(0.55, p.r))
  })
  const cincin = lingkaran(1.05)
  cincin.position.copy(titik(0, 0)).setY(alas + 0.1)
  barang.grup.add(cincin)
  const berikut = () => (barang.semua.some((b) => b.keadaan === 'terbang' || b.keadaan === 'pulang') ? undefined : barang.semua.find((b) => b.keadaan === 'diam' && +b.jenis === ke))
  lapori()
  const arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-5.2, 6.8), lebar = tegak ? 5.6 : 8
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => ({ pusat: titik(0.05, 0.7).setY(alas + 1), dari: arah.clone().setY(0.42), lebar, tinggi: 4.8 }),
    kenang: () => ({ pusat: titik(0, 0).setY(alas + 1.35), dari: arah.clone().setY(0.2), lebar, tinggi: 4.4 }),
    bantu: 'b5-31-penanda-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      cincin.visible = ke === 0
      cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.05)
      if (tancap < 0 || usai) return
      // Benderanya ditancapkan paling akhir, tanda penunjuknya sudah bisa dipakai lagi.
      const lama = tancap
      tancap += dt
      bendera.position.y = puncak + Math.max(0, 1 - tancap / 0.45) ** 2 * 1.4
      if (lama < 0.45 && tancap >= 0.45) lapor.bunyi('selesai')
      if (tancap > 1.4) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.25), ke: letakBatu(ke, true).add(new T.Vector3(0, 0.3, 0)) } : null },
  }
}
