import * as T from 'three'
import { Barang, kepulan } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'
import { BATU, batuDinding, CELAH } from './padang'

/** Tumpukan batu di depan dindingnya: nomor batu dan letaknya dari kiri. Tiga di bawah dan dua di atas. di = batu yang ditindihnya. Batu yang dibutuhkan lebih dulu selalu tidak tertindih, jadi tumpukannya berkurang dari atas. */
const TUMPUKAN: { i: number; x: number; di?: number }[] = [{ i: 4, x: -1.4 }, { i: 3, x: 0.13 }, { i: 2, x: 1.51 }, { i: 0, x: -1.05, di: 4 }, { i: 1, x: 1.3, di: 2 }]

/** Jarak tumpukannya dari dinding. */
const DEPAN = 2.35

/** Memperbaiki dinding halaman yang rusak. Ini latihan bekerja bersama. Yang disusun bukan Ka'bah. */
export function dinding({ tingkat, tegak, padang: ada, lapor }: Ctx): Kegiatan {
  const { tembok: { titik, putar }, isi: pengisi, alas } = ada!.dinding!, kecil = tingkat === 'kecil', total = CELAH.length
  pengisi.forEach((o) => { o.visible = false })
  let isi = 0, sampai = 0, jeda = 0, usai = false
  const lapori = () => lapor.maju({ isi: sampai, total })
  const letak = pengisi.map((o) => o.position.clone()), debu = kepulan()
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
      lapor.bunyi('batu')
      debu.tiup(letak[+b.jenis], CELAH[+b.jenis].l)
      sampai++
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); jeda = 0.7 }
    },
  })
  const alasTumpuk = Math.min(...TUMPUKAN.map(({ x }) => titik(x, DEPAN).y)) - 0.03
  for (const { i, x, di } of TUMPUKAN) {
    // Sama persis dengan batu yang nanti terpasang: lebar, pahatan, dan warnanya. Jadi batunya tidak berubah bentuk setelah ditaruh.
    const o = batuDinding(CELAH[i].l, 40 + i), miring = (((i * 7) % 5) - 2) * 0.022
    o.rotation.y = putar + miring
    barang.tambah(o, String(i), titik(x, DEPAN + miring).setY(alasTumpuk + (di === undefined ? 0 : BATU.t)), Math.max(0.6, CELAH[i].l / 2))
  }
  // Bayangan celah yang sedang dicari batunya.
  const celah = new T.Mesh(new T.BoxGeometry(1, BATU.t, BATU.d), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.5, depthWrite: false }))
  celah.rotation.y = putar
  barang.grup.add(celah, debu.o)
  const batu = (i: number) => barang.semua.find((b) => +b.jenis === i)!
  const berikut = () => (isi < total ? barang.semua.find((b) => b.keadaan === 'diam' && +b.jenis === isi) : undefined)
  lapori()
  // Di layar tegak seluruh dindingnya harus muat, jadi kameranya mundur.
  const pusat = titik(0, 1.15).setY(alas + 0.95), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.5), tunggu = titik(-4.9, 2.6)
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => ({ pusat, dari: arah, lebar: tegak ? 6.7 : 5.6, tinggi: 5.2 }),
    bantu: 'b2-32-dinding-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      debu.gerak(dt)
      // Batu yang masih ditindih ikut membawa batu di atasnya kalau diangkat, supaya yang di atas tidak melayang.
      for (const { i, di } of TUMPUKAN) {
        if (di === undefined || batu(i).keadaan !== 'diam') continue
        const a = batu(i), b = batu(di), geser = b.o.position.clone().sub(b.rumah)
        a.o.position.set(a.rumah.x + geser.x, a.o.position.y + geser.y, a.rumah.z + geser.z)
      }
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
