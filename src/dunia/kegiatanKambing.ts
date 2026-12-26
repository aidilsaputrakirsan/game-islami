import { Barang, lingkaran } from './barang'
import { benda } from './benda'
import type { Ctx, Kegiatan } from './kegiatan'

/** Memberi makan kambing di kandang. Ini latihan menyayangi, bukan adegan dari hadits. */
export function kambing({ tingkat, kampung: ada, lapor }: Ctx): Kegiatan {
  const kampung = ada!, kecil = tingkat === 'kecil', { titik, kambing: semua } = kampung
  // Nomor kambing yang mendapat giliran. Kambing ke-0 dan ke-4 sudah besar.
  const giliran = kecil ? [1, 2, 3] : [1, 0, 3, 4, 2]
  const makanan = kecil ? ['susu', 'susu', 'susu'] : ['rumput', 'susu', 'susu', 'rumput', 'susu'], total = giliran.length
  const dapat = giliran.map((i) => { const k = semua[i]; return titik(k.x + (2 - i) * -0.06, k.anak ? 0.62 : 0.68, 0.02) })
  let isi = 0, sampai = 0, jeda = 0, usai = false
  const kenyang: { i: number; t: number }[] = []
  semua.forEach((k, i) => { k.badan.sikap = giliran.includes(i) ? 'tunggu' : 'santai' })
  const lapori = () => lapor.maju({ isi: sampai, total })
  const perlu = () => (isi < total ? (semua[giliran[isi]].anak ? 'susu' : 'rumput') : null)
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => dapat[Math.min(isi, total - 1)],
    terima: (b) => {
      if (b.jenis !== perlu()) { lapor.bunyi('keliru'); lapor.ucap('b1-33-kambing-lain'); return null }
      b.o.userData.untuk = giliran[isi]
      return dapat[isi++]
    },
    sampai: (b) => {
      const i = b.o.userData.untuk as number
      semua[i].badan.sikap = 'makan'
      kenyang.push({ i, t: 0 })
      lapor.bunyi('taruh')
      sampai++
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); jeda = 1.2 }
    },
  })
  makanan.forEach((j, n) => {
    const o = benda[j as 'susu']()
    if (j === 'susu') o.scale.setScalar(0.74)
    barang.tambah(o, j, titik((n - (total - 1) / 2) * (kecil ? 1.35 : 1.15), 2.55, 0.03), 0.62)
  })
  const cincin = lingkaran(0.62)
  barang.grup.add(cincin)
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam' && b.jenis === perlu())
  const pusat = titik(0, 0.75, 0.45), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.6), tunggu = titik(-5.4, 5.6), lihat = titik(0, 0)
  lapori()
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { x: tunggu.x, z: tunggu.z, arah: Math.atan2(lihat.x - tunggu.x, lihat.z - tunggu.z) },
    bingkai: () => ({ pusat, dari: arah, lebar: kecil ? 4.4 : 7, tinggi: 5.1 }),
    bantu: 'b1-32-kambing-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      // Kambing yang sudah diberi makan melompat kecil sekali.
      for (const k of kenyang) {
        k.t = Math.min(1, k.t + dt * 2)
        semua[k.i].grup.position.y = semua[k.i].tempat.y + Math.abs(Math.sin(k.t * Math.PI * 2)) * 0.16 * (1 - k.t)
      }
      cincin.visible = isi < total
      if (cincin.visible) cincin.position.copy(dapat[isi]).y += 0.06
      cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.07)
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: dapat[isi].clone().setY(dapat[isi].y + 0.2) } : null },
  }
}
