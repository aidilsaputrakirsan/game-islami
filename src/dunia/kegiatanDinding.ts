import * as T from 'three'
import { Barang } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'
import { BATU, batuDinding, CELAH } from './padang'

/** Urutan batu di tanah, dalam dua baris. */
const SUSUNAN = [[4, 1, 0], [3, 2]]

/** Memperbaiki dinding halaman yang rusak. Ini latihan bekerja bersama. Yang disusun bukan Ka'bah. */
export function dinding({ tingkat, padang: ada, lapor }: Ctx): Kegiatan {
  const { tembok: { titik, putar }, isi: pengisi, alas } = ada!.dinding!, kecil = tingkat === 'kecil', total = CELAH.length
  pengisi.forEach((o) => { o.visible = false })
  let isi = 0, sampai = 0, jeda = 0, usai = false
  const lapori = () => lapor.maju({ isi: sampai, total })
  const letak = pengisi.map((o) => o.position.clone())
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => letak[Math.min(isi, total - 1)],
    terima: (b) => {
      if (+b.jenis !== isi) { lapor.bunyi('keliru'); lapor.ucap('b2-33-dinding-lain'); return null }
      return letak[isi++]
    },
    sampai: (b) => {
      b.o.visible = false
      pengisi[+b.jenis].visible = true
      lapor.bunyi('taruh')
      sampai++
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); jeda = 0.7 }
    },
  })
  SUSUNAN.forEach((baris, n) => {
    const lebar = baris.map((i) => CELAH[i].l), jumlah = lebar.reduce((a, b) => a + b, 0.32 * (baris.length - 1))
    let x = -jumlah / 2
    baris.forEach((i, k) => {
      // Sama persis dengan batu yang nanti terpasang: lebar, pahatan, dan warnanya. Jadi batunya tidak berubah bentuk setelah ditaruh.
      const o = batuDinding(lebar[k], 40 + i)
      o.rotation.y = putar + (((i * 7) % 5) - 2) * 0.02
      barang.tambah(o, String(i), titik(x + lebar[k] / 2, 1.75 + n * 1.05, 0), Math.max(0.6, lebar[k] / 2))
      x += lebar[k] + 0.32
    })
  })
  // Bayangan celah yang sedang dicari batunya.
  const celah = new T.Mesh(new T.BoxGeometry(1, BATU.t, BATU.d), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.5, depthWrite: false }))
  celah.rotation.y = putar
  barang.grup.add(celah)
  const berikut = () => (isi < total ? barang.semua.find((b) => b.keadaan === 'diam' && +b.jenis === isi) : undefined)
  lapori()
  const pusat = titik(0, 1.15).setY(alas + 0.95), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.5), tunggu = titik(-4.9, 2.6)
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => ({ pusat, dari: arah, lebar: 5.6, tinggi: 5.2 }),
    bantu: 'b2-32-dinding-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      // Batu di tanah letaknya sedikit miring. Ia diluruskan sambil terbang.
      for (const x of barang.semua) if (x.keadaan === 'terbang') x.o.rotation.y += (putar - x.o.rotation.y) * x.t
      celah.visible = isi < total
      if (celah.visible) {
        celah.position.copy(letak[isi]).y += BATU.t / 2
        celah.scale.x = CELAH[isi].l
        celah.material.opacity = 0.42 + Math.sin(jam * 3.4) * 0.16
      }
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.35), ke: letak[isi].clone().setY(letak[isi].y + 0.25) } : null },
  }
}
