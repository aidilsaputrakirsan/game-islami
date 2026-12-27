import * as T from 'three'
import { Tarikan } from './barang'
import { LEMBAR, PALANG } from './hijrah'
import type { Ctx, Kegiatan } from './kegiatan'

/** Membentangkan kain peneduh untuk para musafir. Ini latihan menolong, bukan gambaran selendang Abu Bakar di dalam hadits. */
export function teduh({ tegak, hijrah: ada, lapor }: Ctx): Kegiatan {
  const { peneduh, tempat: { titik, putar } } = ada!.teduh!, alas = peneduh.grup.position.y, total = LEMBAR.length
  let sudah = 0, jeda = 0, usai = false
  LEMBAR.forEach((_, i) => peneduh.atur(i, 0))
  const lapori = () => lapor.maju({ isi: sudah, total })
  const kain = new Tarikan(LEMBAR.map((x) => ({ dari: titik(x, PALANG.belakang.z).setY(alas + PALANG.belakang.y), ke: titik(x, PALANG.depan.z).setY(alas + PALANG.depan.y) })), {
    angkat: () => lapor.bunyi('angkat'),
    sampai: () => {
      sudah++
      lapori()
      lapor.bunyi(sudah === total ? 'selesai' : 'taruh')
      if (sudah === total) jeda = 1
    },
  }, 0.95)
  lapori()
  const arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-5.6, 7)
  const bingkai = { pusat: titik(0, 0).setY(alas + 1.7), dari: arah.clone().setY(0.42), lebar: tegak ? 5.6 : 8.4, tinggi: 5 }
  return {
    grup: new T.Group(),
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => bingkai,
    kenang: () => ({ pusat: titik(0, 0).setY(alas + 1.35), dari: arah.clone().setY(0.2), lebar: tegak ? 5.4 : 8.4, tinggi: 4.6 }),
    bantu: 'b5-51-teduh-bantu',
    perbarui(dt) {
      if (kain.perbarui(dt)) LEMBAR.forEach((_, i) => peneduh.atur(i, kain.kini[i]))
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => kain.tekan(s), geser: (s) => kain.geser(s), lepas: (k) => kain.lepas(k),
    langkah() { const i = kain.berikut(); if (i >= 0) { lapor.bunyi('angkat'); kain.tarik(i) } },
    isyarat() { const i = kain.berikut(); return i < 0 ? null : { dari: kain.letak(i), ke: titik(LEMBAR[i], PALANG.depan.z).setY(alas + PALANG.depan.y) } },
  }
}
