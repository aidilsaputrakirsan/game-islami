import * as T from 'three'
import { campur, halus } from './acak'
import { lingkaran, pancuran, riak } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'
import { PENUH } from './makkah'
import { papanAngka } from './padang'

/** Takaran tiap mangkuk. Untuk anak kecil semuanya sama rata, untuk yang lebih besar sesuai jumlah orangnya. */
export const TAKARAN = { kecil: [2, 2, 2, 2], sedang: [2, 1, 3, 2], besar: [2, 1, 3, 2] }
/** Lama satu kali menuang, dalam detik. */
const LAMA = 1

/** Membagi air dengan adil. Ini latihan berbagi, bukan adegan dari hadits. */
export function air({ tingkat, tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const { tempat: { titik, putar }, mangkuk, kendi, rumahKendi, letakKendi, ingatTakar } = ada!.halaman!, kecil = tingkat === 'kecil', perlu = TAKARAN[tingkat]
  const isi = perlu.map(() => 0), tinggi = perlu.map(() => 0), grup = new T.Group()
  let tuang = -1, antre = -1, t = 0, miring = 0, jeda = 0, usai = false
  mangkuk.forEach((m) => m.isi(0))
  letakKendi()
  const kanan = titik(1, 0).sub(titik(0, 0)).setY(0).normalize(), letak = mangkuk.map((m) => m.grup.position)
  const pancur = pancuran(), cincin = lingkaran(0.66)
  // Riaknya mengikuti mangkuk yang sedang dituangi, lalu tenang lagi.
  const alun = riak(0.4)
  let beriak = 0
  grup.add(pancur.o, cincin, alun.grup)
  if (!kecil) perlu.forEach((n, i) => { const p = papanAngka(n, 0, 0), a = new T.Group(); p.position.set(0, 0.2, 0.72); a.position.copy(letak[i]); a.rotation.y = putar; a.add(p); grup.add(a) })
  const lapori = () => lapor.maju({ isi: isi.filter((n, i) => n === perlu[i]).length, total: perlu.length })
  /** Mangkuk yang isinya paling tertinggal dari takarannya. */
  const berikut = () => {
    if (jeda || usai || tuang >= 0) return -1
    let n = -1
    perlu.forEach((p, i) => { if (isi[i] < p && (n < 0 || isi[i] / p < isi[n] / perlu[n])) n = i })
    return n
  }
  const mulai = (i: number) => {
    if (jeda || usai) return
    // Ketukan yang datang saat airnya masih dituang tidak hilang, tetapi dikerjakan sesudahnya.
    if (tuang >= 0) { antre = i; return }
    if (isi[i] >= perlu[i]) { lapor.bunyi('keliru'); lapor.ucap('b4-43-air-cukup'); return }
    tuang = i
    t = 0
    lapor.bunyi('angkat')
  }
  const bola = new T.Sphere(), v = new T.Vector3(), mulut = new T.Vector3()
  let pegang = -1
  lapori()
  const pusat = titik(0, 0.1).setY(rumahKendi.y + 0.05), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.62), tunggu = titik(-5.2, 5.8)
  return {
    grup,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    bingkai: () => ({ pusat, dari: arah, lebar: tegak ? 5.8 : 6.8, tinggi: tegak ? 5 : 4.2 }),
    bantu: 'b4-42-air-bantu',
    perbarui(dt, jam) {
      if (tuang >= 0) {
        t += dt / LAMA
        if (t >= 1) {
          isi[tuang]++
          lapor.bunyi('taruh')
          tuang = -1
          lapori()
          if (isi.every((n, i) => n === perlu[i])) { ingatTakar([...perlu]); lapor.bunyi('selesai'); jeda = 1.1; antre = -1 }
          else if (antre >= 0) { const n = antre; antre = -1; mulai(n) }
        }
      }
      // Kendinya melayang ke atas mangkuk, miring, lalu kembali ke tempatnya.
      const k = 1 - Math.exp(-dt * 11)
      if (tuang >= 0) v.copy(letak[tuang]).addScaledVector(kanan, -0.86).setY(letak[tuang].y + 0.72)
      else v.copy(rumahKendi)
      kendi.position.lerp(v, k)
      miring = campur(miring, tuang >= 0 && t > 0.3 && t < 0.86 ? 1.25 : 0, k)
      kendi.rotation.set(0, putar, -miring)
      const mengalir = tuang >= 0 && miring > 0.95
      pancur.o.visible = mengalir
      if (mengalir) {
        kendi.updateMatrixWorld()
        mulut.set(0.1, 0.78, 0).applyMatrix4(kendi.matrixWorld)
        pancur.alir(mulut, letak[tuang].y + mangkuk[tuang].muka() + 0.01)
        beriak = tuang
      }
      alun.grup.position.copy(letak[beriak]).y += mangkuk[beriak].muka() + 0.012
      alun.gerak(dt, mengalir ? 1 : 0)
      mangkuk.forEach((m, i) => {
        const mau = isi[i] + (i === tuang ? halus(0.42, 0.95, t) : 0)
        tinggi[i] = Math.max(tinggi[i], mau)
        m.isi(tinggi[i] / PENUH)
      })
      const b = kecil ? berikut() : -1
      cincin.visible = b >= 0
      if (b >= 0) { cincin.position.copy(letak[b]).y += 0.05; cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.06) }
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan(s) {
      let min = Infinity
      pegang = -1
      letak.forEach((p, i) => { v.copy(p).y += 0.25; const d = s.distanceSqToPoint(v); if (s.intersectsSphere(bola.set(v, 0.66)) && d < min) { min = d; pegang = i } })
    },
    geser() {},
    lepas() { if (pegang >= 0) mulai(pegang); pegang = -1 },
    langkah: () => { const b = berikut(); if (b >= 0) mulai(b) },
    isyarat: () => { const b = berikut(); return b < 0 ? null : { dari: letak[b].clone().setY(letak[b].y + 0.25) } },
  }
}
