import * as T from 'three'
import { lingkaran, Tarikan } from './barang'
import { UJUNG } from './hijrah'
import type { Ctx, Kegiatan } from './kegiatan'

/** Membungkus bekal seorang musafir. Ini latihan menolong, dan bekalnya bukan bekal di dalam hadits. */
export function ikat({ tegak, hijrah: ada, lapor }: Ctx): Kegiatan {
  const { bekal, tempat: { titik, putar }, alas: alasBekal } = ada!.ikat!, total = UJUNG.length + 1
  let sudah = 0, simpul = -1, jeda = 0, usai = false, kena = false
  bekal.atur([0, 0, 0, 0], 0)
  const lapori = () => lapor.maju({ isi: sudah, total }), tengah = titik(0, 0).setY(alasBekal + 0.45), tali = titik(bekal.tali.x, bekal.tali.z).setY(alasBekal + 0.25)
  const kain = new Tarikan(UJUNG.map(([x, z]) => ({ dari: titik(x * 1.02, z * 1.02).setY(alasBekal + 0.1), ke: tengah })), {
    angkat: () => lapor.bunyi('angkat'),
    sampai: () => {
      lapor.bunyi('taruh')
      sudah++
      lapori()
      if (sudah === UJUNG.length) lapor.ucap('b5-12-ikat-tali')
    },
  })
  const terbungkus = () => sudah >= UJUNG.length, grup = new T.Group(), cincin = lingkaran(0.5)
  const ikatkan = () => { if (!terbungkus() || simpul >= 0) return; simpul = 0; lapor.bunyi('angkat') }
  cincin.position.copy(tali).setY(alasBekal + 0.09)
  grup.add(cincin)
  lapori()
  const arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize(), tunggu = titik(-5.2, 6.4)
  const bingkai = { pusat: titik(0.25, 0.15).setY(alasBekal + 0.35), dari: arah.clone().setY(0.95), lebar: tegak ? 4.7 : 6.8, tinggi: 4.3 }
  return {
    grup,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => bingkai,
    kenang: () => ({ pusat: titik(0, 0).setY(alasBekal + 0.55), dari: arah.clone().setY(0.5), lebar: tegak ? 3.9 : 6, tinggi: 3.6 }),
    get bantu() { return terbungkus() ? 'b5-12-ikat-tali' as const : 'b5-11-ikat-bantu' as const },
    perbarui(dt, jam) {
      const gerak = kain.perbarui(dt)
      cincin.visible = terbungkus() && simpul < 0
      cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.07)
      if (simpul >= 0 && simpul < 1) {
        simpul = Math.min(1, simpul + dt * 1.1)
        if (simpul === 1) { sudah = total; lapori(); lapor.bunyi('selesai'); jeda = 0.9 }
        bekal.atur(kain.kini, simpul)
      } else if (gerak) bekal.atur(kain.kini, Math.max(0, simpul))
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan(s) { kena = terbungkus() && (s.distanceSqToPoint(tali) < 0.75 ** 2 || s.distanceSqToPoint(tengah) < 0.8 ** 2); if (!terbungkus()) kain.tekan(s) },
    geser: (s) => kain.geser(s),
    lepas(k) { if (kena) ikatkan(); else kain.lepas(k); kena = false },
    langkah() { if (terbungkus()) return ikatkan(); const i = kain.berikut(); if (i >= 0) { lapor.bunyi('angkat'); kain.tarik(i) } },
    isyarat() {
      if (terbungkus()) return simpul < 0 ? { dari: tali.clone(), ke: tengah.clone() } : null
      const i = kain.berikut()
      return i < 0 ? null : { dari: kain.letak(i), ke: tengah.clone() }
    },
  }
}
