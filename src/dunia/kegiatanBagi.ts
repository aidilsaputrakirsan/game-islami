import * as T from 'three'
import { Barang, type Butir } from './barang'
import { benda } from './benda'
import { MAKANAN, makanan, NAMPAN } from './hijrah'
import type { Ctx, Kegiatan } from './kegiatan'

/** Membagi makanan sama rata untuk dua rumah. Ini latihan berbagi, dan orangnya bukan tokoh di dalam kisah. */
export function bagi({ tingkat, tegak, hijrah: ada, lapor }: Ctx): Kegiatan {
  const { tempatBagi: { titik, putar }, alasBagi: alas, diNampan, siapSaji } = ada!, kecil = tingkat === 'kecil', daftar = [0, 1, 2, 2, 0, 1], total = daftar.length
  siapSaji.visible = false
  /** Jenis makanan yang sudah ada di tiap nampan. */
  const terisi = [new Set<number>(), new Set<number>()], tengah = NAMPAN.map((x) => titik(x, -0.2).setY(alas + 0.15))
  let sampai = 0, jeda = 0, usai = false, pilih = -1
  const akhir = new T.Ray(), lapori = () => lapor.maju({ isi: sampai, total })
  /** Kalau diketuk, makanannya pergi ke nampan yang belum mendapatkannya. Kalau digeser, ke nampan yang ditunjuk. */
  const nampannya = (b: Butir) => (pilih >= 0 ? pilih : terisi[0].has(+b.jenis) ? 1 : 0)
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: (b) => tengah[nampannya(b)],
    terima: (b) => {
      const n = nampannya(b), j = +b.jenis
      if (terisi[n].has(j)) { lapor.bunyi('keliru'); lapor.ucap('b5-72-bagi-lain'); return null }
      terisi[n].add(j)
      return diNampan(n, j)
    },
    sampai: () => {
      lapor.bunyi('taruh')
      sampai++
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); jeda = 0.9 }
    },
  })
  const kolom = tegak ? 3 : total, jarak = tegak ? 1.2 : 1.02, baris = Math.ceil(total / kolom), y = Math.max(...[-2, 0, 2].flatMap((x) => [1.5, 2.8].map((z) => titik(x, z).y))) + 0.06
  daftar.forEach((j, i) => {
    const o = makanan(MAKANAN[j])
    o.rotation.y = putar
    barang.tambah(o, String(j), titik(((i % kolom) - (kolom - 1) / 2) * jarak, 1.85 + Math.floor(i / kolom) * 1.05).setY(y + 0.05), 0.56)
  })
  const alasnya = benda.tikar(kolom * jarak + 0.15, baris * 1.05 + 0.05, '#8d5a43', '#e8dcc0')
  alasnya.position.copy(titik(0, 1.85 + ((baris - 1) * 1.05) / 2)).setY(y)
  alasnya.rotation.y = putar
  barang.grup.add(alasnya)
  const berikut = () => (barang.semua.some((b) => b.keadaan === 'terbang' || b.keadaan === 'pulang') ? undefined : barang.semua.find((b) => b.keadaan === 'diam'))
  lapori()
  const arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-5.4, 6.8)
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => ({ pusat: titik(0, tegak ? 1.05 : 0.7).setY(alas + 0.3), dari: arah.clone().setY(0.85), lebar: tegak ? 5 : 8.4, tinggi: tegak ? 5 : 4.8 }),
    kenang: () => ({ pusat: titik(0, -0.2).setY(alas + 0.3), dari: arah.clone().setY(0.55), lebar: tegak ? 5 : 7, tinggi: 3.6 }),
    bantu: 'b5-71-bagi-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => { akhir.copy(s); barang.tekan(s) },
    geser: (s) => { akhir.copy(s); barang.geser(s) },
    lepas(k) {
      pilih = k ? -1 : akhir.distanceSqToPoint(tengah[0]) < akhir.distanceSqToPoint(tengah[1]) ? 0 : 1
      barang.lepas(k)
      pilih = -1
    },
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: tengah[nampannya(b)].clone() } : null },
  }
}
