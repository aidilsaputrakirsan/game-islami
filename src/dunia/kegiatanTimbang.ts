import * as T from 'three'
import { jepit } from './acak'
import { Barang, type Butir } from './barang'
import { benda } from './benda'
import type { Ctx, Kegiatan } from './kegiatan'
import { keranjangKurma, papanAngka } from './padang'
import { cariPas, SOAL } from './timbangan'

/** Anak 5–7 tahun yang belum menekan "Sudah pas" tetap dilanjutkan setelah timbangannya seimbang dan tidak disentuh selama ini, dalam detik. */
const TUNGGU = 10

/** Letak keranjang di piring, supaya tidak bertumpuk. */
const LETAK = [[-0.26, 0.16], [0.26, 0.16], [0, -0.24], [-0.3, -0.18], [0.3, -0.18]]

/**
 * Menimbang kurma sampai sama berat. Ini latihan jujur, bukan adegan dari hadits.
 * Pemain sendiri yang menyatakan timbangannya sudah pas. Kalau selesai sendiri begitu seimbang, ia tidak pernah bisa kelebihan dan tidak perlu menilai.
 */
export function timbang({ tingkat, tegak, padang: ada, lapor }: Ctx): Kegiatan {
  const { pasar: { titik, putar }, neraca, pajang } = ada!.timbangan!, kecil = tingkat === 'kecil', { kiri, keranjang } = SOAL[tingkat]
  const target = kiri.reduce((a, b) => a + b, 0), kanan = neraca.piring[1]
  const tempat = new Map<Butir, number>()
  const berat = (b: Butir) => +b.jenis, diPiring = () => [...tempat.keys()], isi = () => diPiring().reduce((n, b) => n + berat(b), 0)
  /** yakin = pemain sudah menekan "Sudah pas" dan memang pas. imbang = lama timbangannya seimbang tanpa disentuh. */
  let jeda = 0, usai = false, yakin = false, imbang = 0
  pajang(false)
  const pemberat = kiri.map((n, i) => {
    const o = benda.batu()
    o.scale.setScalar(kiri.length > 1 ? 0.56 + n * 0.02 : 0.78)
    o.position.set(kiri.length > 1 ? (i - 0.5) * 0.56 : 0, 0.02, 0)
    if (!kecil) { o.add(papanAngka(n, 0.42, 0.56)) }
    neraca.piring[0].add(o)
    return o
  })
  const diAtas = (b: Butir) => { const [x, z] = LETAK[tempat.get(b)!]; return kanan.localToWorld(new T.Vector3(x, 0.03, z)) }
  // Titik kemajuan hanya untuk hitungan yang sedikit. Di tingkat lanjut, timbangannya sendiri yang menunjukkan kemajuan.
  const lapori = () => {
    imbang = 0
    const n = isi()
    lapor.maju({ isi: kecil ? Math.min(n, target) : 0, total: kecil ? target : 9, periksa: !n || yakin ? undefined : kecil && n === target ? 'ajak' : 'biasa' })
  }
  const periksa = () => {
    if (yakin || !isi()) return
    if (isi() === target) { yakin = true; return lapori() }
    lapor.bunyi('keliru')
    lapor.ucap(isi() > target ? 'b2-23-timbang-lebih' : 'b2-25-timbang-kurang')
  }
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => kanan.getWorldPosition(new T.Vector3()),
    terima: (b) => {
      if (yakin) return null
      tempat.set(b, LETAK.findIndex((_, i) => ![...tempat.values()].includes(i)))
      return diAtas(b)
    },
    sampai: () => {
      lapor.bunyi('taruh')
      lapori()
      if (isi() > target) lapor.ucap('b2-23-timbang-lebih')
    },
    ambil: (b) => { tempat.delete(b); lapori() },
  })
  const kolom = tegak ? 3 : 5, jarak = 1.02
  keranjang.forEach((n, i) => {
    const b = Math.floor(i / kolom), banyak = Math.min(kolom, keranjang.length - b * kolom), o = keranjangKurma(n, kecil ? undefined : n)
    o.rotation.y = putar
    barang.tambah(o, String(n), titik(((i % kolom) - (banyak - 1) / 2) * jarak, 1.75 + b * 1.05, 0.06), 0.5)
  })
  const baris = Math.ceil(keranjang.length / kolom), tikar = benda.tikar(kolom * jarak + 0.3, baris * 1.05 + 0.1, '#3f6f86', '#f0e2c0')
  tikar.position.copy(titik(0, 1.75 + ((baris - 1) * 1.05) / 2, 0.03))
  tikar.rotation.y = putar
  barang.grup.add(tikar)
  /** Langkah berikutnya: menaruh keranjang yang pas, atau mengambil lagi kalau kelebihan. */
  const berikut = (): Butir | undefined => {
    if (isi() === target || barang.semua.some((b) => b.keadaan === 'terbang' || b.keadaan === 'pulang')) return undefined
    const sisa = barang.semua.filter((b) => b.keadaan === 'diam'), pas = cariPas(sisa.map(berat), target - isi())
    if (target > isi() && pas?.length) return sisa[pas[0]]
    const buang = diPiring()
    return buang.find((b) => cariPas([...sisa, b].map(berat), target - isi() + berat(b))) ?? buang[0]
  }
  lapori()
  const pusat = titik(0, 0.85, 1.02), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.42), tunggu = titik(-3.9, 1.6)
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 1.9 },
    bingkai: () => ({ pusat, dari: arah, lebar: tegak ? 3.9 : 5.6, tinggi: tegak ? 5.2 : 4.5 }),
    get bantu() { return isi() === target ? null : 'b2-22-timbang-bantu' as const },
    perbarui(dt, jam) {
      const b = kecil ? berikut() : undefined
      const sampai = diPiring().filter((x) => x.keadaan === 'jadi').reduce((n, x) => n + berat(x), 0)
      // Miringnya sebanding dengan selisih beratnya, jadi pemain bisa memperkirakan kekurangannya.
      neraca.miring = jepit(((sampai - target) / target) * 0.3, -0.3, 0.3)
      for (const x of diPiring()) if (x.keadaan === 'terbang') x.tuju.copy(diAtas(x))
      barang.perbarui(dt, jam, (x) => x === b)
      // Keranjang yang sudah ditaruh ikut naik turun bersama piringnya.
      for (const x of diPiring()) if (x.keadaan === 'jadi') x.o.position.copy(diAtas(x))
      const tenang = sampai === target && isi() === target && neraca.tenang
      if (tenang && kecil && !yakin && (imbang += dt) > TUNGGU) { yakin = true; lapori() }
      if (tenang && yakin && !jeda) { jeda = 1; lapor.bunyi('selesai') }
      if (jeda > 0 && !usai && (jeda -= dt) <= 0) { usai = true; jeda = -1; lapor.selesai() }
    },
    tekan: (s) => { imbang = 0; if (!yakin) barang.tekan(s) }, geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    periksa,
    langkah: () => { const b = berikut(); if (!b) { if (isi() === target) periksa() } else b.keadaan === 'jadi' ? barang.kembalikan(b) : barang.coba(b) },
    isyarat: () => {
      const b = berikut()
      if (!b) return isi() === target && !yakin && neraca.tenang ? 'periksa' : null
      const dari = b.o.position.clone().setY(b.o.position.y + 0.3)
      return b.keadaan === 'jadi' ? { dari } : { dari, ke: kanan.getWorldPosition(new T.Vector3()).setY(kanan.getWorldPosition(new T.Vector3()).y + 0.3) }
    },
    buang() { pemberat.forEach((o) => o.removeFromParent()); pajang(true) },
  }
}
