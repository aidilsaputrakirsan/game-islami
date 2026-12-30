import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import { sedangBicara } from '../narator'
import { campur } from './acak'
import { Barang, kepulan, lingkaran, Tarikan } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'

type Langkah = 'kantung' | 'bejana' | 'pintu' | 'pelita'
/** Empat hal di Shahih Muslim 2012 dan Shahih al-Bukhari 3280. Yang disorot selalu yang pertama belum dikerjakan. */
const LANGKAH: { nama: Langkah; ajak: IdNarasi }[] = [
  { nama: 'kantung', ajak: 'b4-73-malam-kantung' },
  { nama: 'bejana', ajak: 'b4-74-malam-bejana' },
  { nama: 'pintu', ajak: 'b4-75-malam-pintu' },
  { nama: 'pelita', ajak: 'b4-76-malam-pelita' },
]
/** Lama menunggu setelah "Bismillah", supaya anak sempat menirukannya. */
const JEDA = 2.6

/** Membereskan tenda sebelum beristirahat. Di setiap langkah narator mengucapkan basmalah, dan pemain diajak menirukannya. */
export function malam({ tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const tenda = ada!.tenda!, { tempat: { titik, putar }, kantung, pintu, dahan, atasBejana, rumahDahan, sumbu } = tenda, grup = new T.Group()
  const sudah: Record<Langkah, boolean> = { kantung: false, bejana: false, pintu: false, pelita: false }
  let padam = 0, juntai = 0, jeda = 0, usai = false, pilih: 'barang' | 'tarik' | 'pelita' | null = null
  tenda.setel(false)
  const kini = () => LANGKAH.find((l) => !sudah[l.nama]), banyak = () => LANGKAH.filter((l) => sudah[l.nama]).length
  const lapori = () => lapor.maju({ isi: banyak(), total: LANGKAH.length })
  const beres = (apa: Langkah) => {
    if (sudah[apa]) return
    sudah[apa] = true
    lapor.ucap('b4-72-bismillah')
    lapori()
    jeda = 0.001
  }
  const tarik = new Tarikan([kantung, pintu], { angkat: () => lapor.bunyi('angkat'), sampai: () => lapor.bunyi('taruh') }, 0.8)
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => atasBejana,
    terima: () => { beres('bejana'); return atasBejana },
    sampai: () => lapor.bunyi('taruh'),
  })
  const ranting = barang.tambah(dahan, 'ranting', rumahDahan, 0.7), asap = kepulan('#d9d9e6'), cincin = lingkaran(0.42)
  grup.add(barang.grup, asap.o, cincin)
  /** Yang harus disentuh di tiap langkah, dan ke mana ditariknya. */
  const sentuh: Record<Langkah, () => { dari: T.Vector3; ke?: T.Vector3 }> = {
    kantung: () => ({ dari: tarik.letak(0), ke: kantung.ke.clone() }),
    bejana: () => ({ dari: dahan.position.clone().setY(rumahDahan.y + 0.1), ke: atasBejana.clone() }),
    pintu: () => ({ dari: tarik.letak(1), ke: pintu.ke.clone() }),
    pelita: () => ({ dari: sumbu.clone().setY(sumbu.y + 0.05) }),
  }
  const matikan = () => {
    if (sudah.pelita) return
    // Pelitanya dipadamkan terakhir, supaya yang lain masih dikerjakan di tempat yang terang.
    if (banyak() < 3) { lapor.bunyi('keliru'); lapor.ucap(kini()!.ajak); return }
    lapor.bunyi('taruh')
    asap.tiup(sumbu, 0.1)
    beres('pelita')
  }
  lapori()
  const tunggu = titik(-5.6, 5.2), depan = titik(0, 1).sub(titik(0, 0)).setY(0).normalize(), arah = depan.clone().setY(0.4), pusat = new T.Vector3(), alas = tenda.alas
  /** Di layar tegak, kameranya mendekat ke yang sedang dikerjakan. */
  const fokus: Record<Langkah, number> = { kantung: 1.35, bejana: -1.05, pintu: 0, pelita: 0.35 }
  return {
    grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => { const x = tegak ? fokus[kini()?.nama ?? 'pelita'] : 0.1; pusat.copy(titik(x, 0.35)).setY(alas + (tegak ? 0.95 : 0.75)); return { pusat, dari: arah, lebar: tegak ? 3.9 : 6, tinggi: tegak ? 4.6 : 4 } },
    // Setelah pelitanya padam, yang dipandang tendanya di bawah langit yang penuh bintang.
    kenang: () => ({ pusat: titik(0, -0.4).setY(alas + (tegak ? 3.6 : 2.5)), dari: depan.clone().setY(tegak ? -0.1 : -0.06), lebar: tegak ? 5.2 : 8, tinggi: tegak ? 8.6 : 7.6 }),
    get bantu() { return kini()?.ajak ?? null },
    /** Setelah gelap, bintangnya lebih jelas. */
    get suasana() { return campur(0.1, 0.01, padam) },
    perbarui(dt, jam) {
      const l = kini()
      barang.perbarui(dt, jam, (b) => l?.nama === 'bejana' && b === ranting)
      if (ranting.keadaan === 'terbang' || ranting.keadaan === 'jadi') dahan.rotation.y = campur(putar + 1.25, putar + 0.35, ranting.t)
      // Setelah terikat erat, sisa talinya menjuntai lagi di sisi kantungnya.
      const lepas = tarik.kini[0] > 0.99 && juntai < 1
      if (lepas) juntai = Math.min(1, juntai + dt / 0.7)
      if (tarik.perbarui(dt) || lepas) { kantung.ikat(tarik.kini[0], juntai); pintu.tutup(tarik.kini[1]) }
      if (sudah.pelita) { padam = Math.min(1, padam + dt / 0.9); tenda.nyalakan(Math.max(0, 1 - padam * 2.4)) }
      asap.gerak(dt)
      cincin.visible = !!l && jeda === 0
      if (cincin.visible) { cincin.position.copy(sentuh[l!.nama]().dari); if (l!.nama === 'bejana') cincin.position.y = rumahDahan.y + 0.02; cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.08) }
      if (jeda > 0) {
        jeda += dt
        if (jeda < (l ? JEDA : JEDA + 0.8) || (sedangBicara() && jeda < 9)) return
        jeda = 0
        if (l) lapor.ucap(l.ajak)
        else if (!usai) { usai = true; lapor.bunyi('selesai'); lapor.selesai() }
      }
    },
    tekan(s) {
      // Barangnya berdekatan di layar kecil, jadi dipilih yang paling dekat dengan jarinya.
      const jauh = (p: T.Vector3) => Math.sqrt(s.distanceSqToPoint(p)), calon = ([
        ['barang', ranting.keadaan === 'diam' ? jauh(dahan.position) : Infinity], ['pelita', sudah.pelita ? Infinity : jauh(sumbu)],
        ['tarik', Math.min(sudah.kantung ? Infinity : jauh(tarik.letak(0)), sudah.pintu ? Infinity : jauh(tarik.letak(1)))],
      ] as const).reduce((a, b) => (b[1] < a[1] ? b : a))
      pilih = calon[1] < 0.75 ? calon[0] : null
      if (pilih === 'barang') barang.tekan(s)
      else if (pilih === 'tarik') tarik.tekan(s)
    },
    geser(s) { if (pilih === 'barang') barang.geser(s); else if (pilih === 'tarik') tarik.geser(s) },
    lepas(ketuk) {
      if (pilih === 'barang') barang.lepas(ketuk)
      else if (pilih === 'tarik') tarik.lepas(ketuk)
      else if (pilih === 'pelita') matikan()
      pilih = null
      // Basmalahnya diucapkan begitu talinya atau kainnya ditarik, bukan setelah selesai.
      for (const [i, nama] of (['kantung', 'pintu'] as const).entries()) if (tarik.pasti(i)) beres(nama)
    },
    langkah() {
      const l = kini()
      if (!l || jeda > 0) return
      if (l.nama === 'bejana') barang.coba(ranting)
      else if (l.nama === 'pelita') matikan()
      else { tarik.tarik(l.nama === 'kantung' ? 0 : 1); beres(l.nama) }
    },
    isyarat: () => { const l = kini(); return l && jeda === 0 ? sentuh[l.nama]() : null },
  }
}
