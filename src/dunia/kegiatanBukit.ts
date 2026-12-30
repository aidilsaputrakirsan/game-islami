import * as T from 'three'
import { campur, halus, jepit } from './acak'
import { Barang, lingkaran } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'

/** Mendaki bukit, lalu mencari yang tersembunyi di lembah di baliknya. Bukit ini bukan Bukit Shafa. */
export function bukit({ tingkat, tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const { tempat: { titik, putar }, temuan } = ada!.lembah!, kecil = tingkat === 'kecil', total = temuan.length
  const ketemu = temuan.map(() => false), muncul = temuan.map(() => 0)
  let mau = 0, kini = 0, atas = false, jeda = 0, usai = false
  const jumlah = () => ketemu.filter(Boolean).length
  const lapori = () => lapor.maju({ isi: jumlah(), total, rincian: kecil ? undefined : temuan.map((t, i) => ({ nama: t.nama, isi: +ketemu[i], butuh: 1 })) })
  const barang = new Barang({
    angkat: () => {},
    sasaran: (b) => b.rumah,
    terima: (b) => {
      const i = +b.jenis
      if (!atas || ketemu[i]) return null
      ketemu[i] = true
      b.keadaan = 'jadi'
      temuan[i].bendera.visible = true
      lapor.bunyi('taruh')
      lapori()
      if (jumlah() === total) { lapor.bunyi('selesai'); jeda = 1.3 }
      return null
    },
    sampai: () => {},
  })
  temuan.forEach((t, i) => barang.tambah(new T.Group(), String(i), t.tempat, t.jari, true))
  const cincin = lingkaran(1.5)
  cincin.visible = false
  barang.grup.add(cincin)
  const berikut = () => (atas && !usai ? barang.semua.find((b) => b.keadaan === 'diam') : undefined)
  const naik = (n: number) => { if (!atas) mau = jepit(mau + n, 0, 1) }
  // Kamera berangkat dari kaki bukit, melewati punggungnya, lalu memandang ke lembah di bawah.
  const kaki = titik(0, 14.5).setY(titik(0, 24).y + 3.4), dasar = titik(0, -1.9, 0.5), arah = titik(0, 9).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-6, 27)
  const pandang = (k: number) => {
    // Di tengah jalan kameranya naik lebih tinggi, supaya punggung bukitnya terlihat utuh di bawah dan tidak memenuhi layar.
    const e = halus(0, 1, k), pusat = new T.Vector3().lerpVectors(kaki, dasar, e)
    pusat.y += Math.sin(Math.PI * e) * (tegak ? 3 : 8.5)
    return { pusat, dari: arah.clone().setY(campur(0.1, tegak ? 1.1 : 0.9, e)), lebar: tegak ? campur(11, 10, e) : campur(12, 12.5, e), tinggi: campur(12, tegak ? 13 : 11, e) }
  }
  lapori()
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2.4 },
    bingkai: () => pandang(kini),
    // Selama kisahnya, lembahnya dilihat dari sedikit lebih jauh, supaya isinya tidak tertutup kartu.
    kenang() { const b = pandang(1); return tegak ? b : { ...b, lebar: b.lebar * 1.2, tinggi: b.tinggi * 1.2 } },
    get bantu() { return atas ? ('b4-13-bukit-cari' as const) : ('b4-12-bukit-bantu' as const) },
    perbarui(dt, jam) {
      kini += (mau - kini) * (1 - Math.exp(-dt * 2.6))
      if (!atas && kini > 0.97) { atas = true; mau = 1; lapor.bunyi('angkat'); lapor.ucap('b4-13-bukit-cari') }
      // Benderanya tumbuh dari tanah saat barangnya ditemukan.
      temuan.forEach((t, i) => { if (ketemu[i]) { muncul[i] = Math.min(1, muncul[i] + dt * 2.6); t.bendera.scale.setScalar(1.5 * halus(0, 1, muncul[i])) } })
      const b = kecil ? berikut() : undefined
      cincin.visible = !!b
      if (b) { cincin.position.copy(b.rumah).y -= 0.35; cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.07) }
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => { if (atas) barang.tekan(s) },
    geser(s, n) { if (atas) barang.geser(s); else naik(n > 0 ? n * 1.3 : n * 0.3) },
    lepas(ketuk) { if (atas) barang.lepas(ketuk); else if (ketuk) { naik(0.2); lapor.bunyi('angkat') } },
    langkah: () => { const b = berikut(); if (b) barang.coba(b); else naik(0.25) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.rumah.clone().setY(b.rumah.y + 0.4) } : atas || mau === 1 ? null : 'geser-atas' },
    buang() { temuan.forEach((t) => t.bendera.scale.setScalar(1.5)) },
  }
}
