import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import { campur, halus } from './acak'
import { Barang, type Butir, lingkaran } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'
import { BESAR_KANTUNG } from './musafir'

/** Tempat menggantungkan kantung ke-k di sisi kiri unta (x positif), terhadap badannya. */
const tempat = (k: number) => new T.Vector3(0.92, 1.2, [0.52, 0, -0.52][k])
const putarDekat = (dari: number, ke: number, k: number) => dari + Math.atan2(Math.sin(ke - dari), Math.cos(ke - dari)) * k
/** Memasang kantung di unta, dengan pitanya menghadap ke luar. */
function gantungkan(o: T.Object3D, beban: T.Object3D, k: number) {
  beban.add(o)
  o.position.copy(tempat(k))
  o.rotation.set(0, Math.PI / 2, 0)
  o.scale.setScalar(BESAR_KANTUNG.unta)
}
/** Lamanya tiap kantung diperlihatkan dari dekat sebelum digantungkan, dalam detik. */
const PAMER = 1.7

/** Memungut tiga kantung yang terjatuh. Tiap kantung diangkat dan diputar di depan kamera dulu, supaya kain dan warna talinya sempat diperhatikan. */
export function pungut({ tegak, unta, padang: ada, lapor }: Ctx): Kegiatan {
  const { muat: { titik, dekat, putar }, kantung: semua } = ada!.rehat!, total = semua.length, tunggu = titik(0.3, -1.9), tampil = titik(0, tegak ? 1.7 : 1.5, 1.05)
  let terpasang = 0, angkat: { b: Butir; t: number; dari: T.Vector3 | null } | null = null, sibuk = false
  const gantungan = () => unta.beban.localToWorld(tempat(Math.min(terpasang, total - 1)))
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: gantungan,
    terima: () => { sibuk = true; return tampil },
    sampai: (b) => { angkat = { b, t: 0, dari: null } },
  })
  const mula = semua.map((o) => { const { rebah, arahJalan } = o.userData; return { b: barang.tambah(o, 'kantung', o.userData.jalan, 0.62), rebah, arahJalan } })
  const berikut = () => (sibuk ? undefined : barang.semua.find((b) => b.keadaan === 'diam'))
  lapor.maju({ isi: 0, total })
  return {
    grup: barang.grup,
    barang,
    // Untanya menyamping, dan sisi tempat kantungnya digantungkan menghadap kamera.
    parkir: { x: tunggu.x, z: tunggu.z, arah: Math.atan2(-dekat.z, dekat.x) },
    bingkai: () => ({ pusat: titik(0, 0, tegak ? 0.85 : 0.75), dari: new T.Vector3(dekat.x, 0.42, dekat.z), lebar: tegak ? 4.9 : 6, tinggi: tegak ? 5.2 : 4.4 }),
    bantu: null,
    perbarui(dt, jam) {
      const kini = berikut()
      barang.perbarui(dt, jam, (b) => b === kini)
      for (const { b, rebah, arahJalan } of mula) {
        const o = b.o, k = b.keadaan === 'terbang' ? halus(0, 1, b.t) : b.keadaan === 'diam' ? 0 : b.keadaan === 'pulang' ? 1 - halus(0, 1, b.t) : null
        if (k !== null) { o.rotation.y = putarDekat(arahJalan, putar, k); o.rotation.z = campur(rebah, 0, k) } else if (b.keadaan === 'bawa') o.rotation.z *= Math.exp(-dt * 9)
      }
      if (!angkat) return
      const { b: { o } } = angkat, lama = (angkat.t += dt), arahUnta = unta.grup.rotation.y + Math.PI / 2
      if (lama < PAMER) {
        // Berputar satu kali penuh, dan berhenti dengan pitanya di depan.
        o.position.copy(tampil).setY(tampil.y + Math.sin(lama * 3) * 0.04)
        o.rotation.y = putar + halus(0.1, PAMER - 0.15, lama) * Math.PI * 2
        return
      }
      angkat.dari ??= o.position.clone()
      const k = Math.min(1, (lama - PAMER) / 0.6)
      o.position.lerpVectors(angkat.dari, gantungan(), k).y += Math.sin(k * Math.PI) * 0.5
      o.rotation.y = putarDekat(putar, arahUnta, halus(0, 1, k))
      o.scale.setScalar(campur(BESAR_KANTUNG.tanah, BESAR_KANTUNG.unta * unta.grup.scale.x, k))
      if (k < 1) return
      gantungkan(o, unta.beban, terpasang++)
      angkat = null
      sibuk = false
      lapor.bunyi('taruh')
      lapor.maju({ isi: terpasang, total })
      if (terpasang === total) { lapor.bunyi('selesai'); lapor.selesai() }
    },
    tekan(s) { if (!sibuk) barang.tekan(s) }, geser: (s) => barang.geser(s), lepas: (ketuk) => barang.lepas(ketuk),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.15), ke: gantungan() } : null },
  }
}

/** Ciri yang disebutkan musafir, berurutan. */
const CIRI: IdNarasi[] = ['b2-64-kantung-satu', 'b2-65-kantung-dua', 'b2-66-kantung-tiga']
/** Mencocokkan ciri yang disebutkan musafir dengan kantungnya. Kantungnya diturunkan sendiri dulu, lalu diserahkan satu per satu kepada pemiliknya. */
export function kembali({ tegak, unta, padang: ada, lapor }: Ctx): Kegiatan {
  const { turun: { titik, dekat, putar }, kantung: semua, musafir } = ada!.rehat!, total = semua.length, tunggu = titik(-3.7, 3.1)
  let giliran = 0, tiba = 0, lama = 0, usai = false
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => semua[Math.min(giliran, total - 1)].userData.pulang,
    terima: (b) => {
      if (b.o.userData.pemilik !== giliran) { lapor.bunyi('keliru'); lapor.ucap('b2-68-kantung-lain', CIRI[giliran]); return null }
      return semua[giliran++].userData.pulang
    },
    sampai: (b) => {
      const n = b.o.userData.pemilik as number
      musafir[n].senang = 2.6
      lapor.bunyi('taruh')
      lapor.maju({ isi: ++tiba, total })
      if (tiba < total) return lapor.ucap(CIRI[tiba])
      usai = true
      lapor.bunyi('selesai')
      lapor.selesai()
    },
  })
  // Cincin di depan orang yang kantungnya sedang dicari.
  const cincin = lingkaran(0.46), turunan = semua.map((o) => ({ o, t: -1, dari: new T.Vector3(), arah: 0 }))
  cincin.visible = false
  barang.grup.add(cincin)
  const siap = () => barang.semua.length === total, cari = () => barang.semua.find((b) => b.o.userData.pemilik === giliran && b.keadaan === 'diam')
  lapor.maju({ isi: 0, total })
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu.x, z: tunggu.z, arah: Math.atan2(dekat.x, dekat.z) - 0.5 },
    // Selama kantungnya diturunkan, untanya ikut terlihat. Sesudahnya kameranya mendekat ke orang-orang dan kantungnya.
    bingkai: () => {
      const luas = !siap()
      return { pusat: titik(luas ? -1.2 : 0, luas ? 0.9 : 0.95, luas ? 0.72 : 0.42), dari: new T.Vector3(dekat.x, 0.46, dekat.z), lebar: luas ? 7.4 : tegak ? 5 : 5.6, tinggi: tegak || luas ? 5 : 4.6 }
    },
    kenang: () => ({ pusat: titik(0, 0.4, 0.5), dari: new T.Vector3(dekat.x + dekat.z * 0.3, 0.42, dekat.z - dekat.x * 0.3), lebar: 4.4, tinggi: 3.4 }),
    bantu: 'b2-67-kantung-bantu',
    ulangi: () => CIRI[giliran],
    // Tangannya menunjuk kantung yang benar, jadi anak diberi waktu untuk memilih sendiri dulu.
    sabar: 14,
    perbarui(dt, jam) {
      lama += dt
      if (!siap() && (unta.turun > 0.9 || lama > 7)) turunan.forEach((k, n) => {
        const { o } = k
        if (k.t < 0) {
          if (n && turunan[n - 1].t < 0.7) return
          barang.grup.attach(o)
          k.t = 0
          k.dari.copy(o.position)
          k.arah = unta.grup.rotation.y + Math.PI / 2
          o.rotation.set(0, k.arah, 0)
          lapor.bunyi('angkat')
        } else if (k.t < 1) {
          k.t = Math.min(1, k.t + dt * 1.5)
          o.position.lerpVectors(k.dari, o.userData.tikar, k.t).y += Math.sin(k.t * Math.PI) * 0.8
          o.rotation.y = putarDekat(k.arah, o.userData.arah, halus(0, 1, k.t))
          o.scale.setScalar(campur(BESAR_KANTUNG.unta * unta.grup.scale.x, BESAR_KANTUNG.tanah, k.t))
          if (k.t === 1) lapor.bunyi('taruh')
        }
      })
      if (!barang.semua.length && turunan.every((k) => k.t === 1)) semua.forEach((o) => { barang.tambah(o, ['merah', 'biru', 'garis'][o.userData.pemilik], o.userData.tikar, 0.6) })
      // Tidak ada kantung yang disorot, supaya anak memilih dari cirinya sendiri.
      barang.perbarui(dt, jam, () => false)
      cincin.visible = siap() && giliran < total && tiba === giliran
      if (cincin.visible) { cincin.position.copy(semua[giliran].userData.pulang).y += 0.05; cincin.rotation.y = putar; cincin.scale.setScalar(1 + 0.08 * Math.sin(jam * 3.4)) }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (ketuk) => barang.lepas(ketuk),
    langkah: () => { const b = cari(); if (b) barang.coba(b) },
    isyarat: () => { const b = cari(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: semua[giliran].userData.pulang.clone() } : null },
    // Ditunda: ketiganya kembali tergantung di unta, jadi pemain bisa mengantarnya lagi nanti.
    buang() { cincin.geometry.dispose(); if (!usai) semua.forEach((o, k) => gantungkan(o, unta.beban, k)) },
  }
}
