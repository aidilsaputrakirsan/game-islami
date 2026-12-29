import * as T from 'three'
import { campur, halus } from './acak'
import { Barang } from './barang'
import type { Butir } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'

type Sisi = 1 | -1
/** Banyaknya kantung di tiap sisi unta, dan letaknya di badan unta: depan, lalu belakang. */
const MUAT = 2, LETAK = [0.36, -0.42]
/** Tempat menggantung kantung ke-k di satu sisi, terhadap badan untanya. */
const tempat = (sisi: Sisi, k: number) => new T.Vector3(sisi * 0.8, 1.2, LETAK[k])
const putarDekat = (dari: number, ke: number, k: number) => dari + Math.atan2(Math.sin(ke - dari), Math.cos(ke - dari)) * k

/** Menggantungkan empat kantung air di kanan dan kiri unta sampai seimbang. Setelah itu untanya mengantar airnya. */
export function kantung({ tegak, unta, kampung: ada, lapor }: Ctx): Kegiatan {
  const { muat: bidang, kantung: semua } = ada!.singgah!, { titik, dekat } = bidang, kanan = { x: dekat.z, z: -dekat.x }
  const tunggu = titik(0, -2.1), isi = { [1]: 0, [-1]: 0 } as Record<Sisi, number>, pasang = { [1]: 0, [-1]: 0 } as Record<Sisi, number>, total = MUAT * 2
  let sampai = 0
  const v = new T.Vector3(), gantungan = (s: Sisi, k: number) => unta.beban.localToWorld(tempat(s, Math.min(k, MUAT - 1)))
  /** Sinar dari jari yang sedang menggeser. null = kantungnya hanya diketuk. */
  let jari: T.Ray | null = null
  const sinar = new T.Ray(), jarakJari = (s: Sisi) => jari!.distanceSqToPoint(gantungan(s, 0))
  /** Sisi unta yang paling dekat dengan kantungnya. Untanya menghadap kamera, jadi kirinya tampak di kanan layar. */
  const sisiDekat = (p: T.Vector3): Sisi => ((p.x - tunggu[0]) * kanan.x + (p.z - tunggu[2]) * kanan.z >= 0 ? 1 : -1)
  /** Yang digeser mengikuti jarinya, walaupun sisi itu sudah penuh. Yang hanya diketuk pergi ke sisi yang lebih ringan. */
  const pilih = (b: Butir): Sisi => (jari ? (jarakJari(1) < jarakJari(-1) ? 1 : -1) : isi[1] === isi[-1] ? sisiDekat(b.rumah) : isi[1] < isi[-1] ? 1 : -1)
  const lapori = () => lapor.maju({ isi: sampai, total })
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: (b) => { const s = pilih(b); return gantungan(s, isi[s]) },
    terima: (b) => {
      const s = pilih(b)
      if (isi[s] === MUAT) { lapor.bunyi('keliru'); lapor.ucap('b1-63-air-lain'); return null }
      b.o.userData.gantung = [s, isi[s]]
      return gantungan(s, isi[s]++)
    },
    sampai: (b) => {
      const [s, k] = b.o.userData.gantung as [Sisi, number]
      unta.beban.add(b.o)
      b.o.position.copy(tempat(s, k))
      b.o.rotation.set(0, 0, s * 0.13)
      b.o.scale.setScalar(1)
      pasang[s]++
      unta.berat = (pasang[1] - pasang[-1]) / MUAT
      sampai++
      lapor.bunyi('taruh')
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); lapor.selesai() }
    },
  })
  const mula = semua.map((o) => { const b = barang.tambah(o, 'air', o.userData.jalan, 0.6); return [b, o.rotation.y] as const })
  // Bayangan kantung di sisi yang masih kosong, supaya anak tahu ke mana kantungnya digantungkan.
  const bahan = new T.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.4, depthWrite: false })
  const kosong = ([1, -1] as const).map((s) => { const o = new T.Mesh(new T.SphereGeometry(1, 18, 12).scale(0.15, 0.34, 0.29).translate(0, 0.37, 0), bahan); o.name = 'gantungan'; unta.beban.add(o); return { s, o } })
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam')
  lapori()
  return {
    grup: barang.grup,
    barang,
    parkir: { x: tunggu[0], z: tunggu[2], arah: Math.atan2(dekat.x, dekat.z) },
    bingkai: () => ({ pusat: new T.Vector3(...titik(tegak ? 0.25 : 0.35, tegak ? 0 : -0.45, 0.7)), dari: new T.Vector3(dekat.x, 0.42, dekat.z), lebar: tegak ? 5.7 : 6.6, tinggi: tegak ? 5.6 : 4.8 }),
    bantu: 'b1-62-air-bantu',
    perbarui(dt, jam) {
      const kini = berikut()
      barang.perbarui(dt, jam, (b) => b === kini)
      // Selama melayang, kantungnya berputar supaya sisi pipihnya menempel di badan unta.
      for (const [b, arah] of mula) if (b.keadaan === 'terbang') b.o.rotation.y = putarDekat(arah, unta.grup.rotation.y, halus(0, 1, b.t)); else if (b.keadaan === 'diam') b.o.rotation.y = arah
      for (const { s, o } of kosong) { o.visible = isi[s] < MUAT && !!kini; o.position.copy(tempat(s, Math.min(isi[s], MUAT - 1))) }
      bahan.opacity = 0.34 + 0.16 * Math.sin(jam * 3.4)
    },
    tekan: (s) => barang.tekan(s), geser(s) { sinar.copy(s); barang.geser(s) },
    lepas(ketuk) { jari = ketuk ? null : sinar; barang.lepas(ketuk); jari = null },
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); if (!b) return null; const s = pilih(b); return { dari: b.o.position.clone().setY(b.rumah.y + 0.35), ke: v.copy(gantungan(s, isi[s])).setY(v.y + 0.3).clone() } },
    buang() { kosong.forEach(({ o }) => { o.removeFromParent(); o.geometry.dispose() }); bahan.dispose(); unta.berat = 0 },
  }
}

/** Untanya duduk di depan rumah yang dituju, lalu kantungnya diturunkan satu per satu ke tikar. Tidak ada yang perlu disentuh pemain. */
export function antar({ tegak, unta, kampung: ada, lapor }: Ctx): Kegiatan {
  const { turun: bidang, kantung: semua } = ada!.singgah!, { titik, dekat } = bidang, tunggu = titik(-2.3, 2), grup = new T.Group()
  let lama = 0, usai = 0
  // Diturunkan bergantian dari kanan dan kiri, jadi untanya tidak berat sebelah.
  const urut = semua.map((o, i) => ({ o, i, t: -1, dari: new T.Vector3(), arah: 0 })).sort((a, b) => (a.o.userData.gantung?.[1] ?? 0) - (b.o.userData.gantung?.[1] ?? 0))
  const pusat = titik(tegak ? -0.35 : -0.5, 0.6, 0.85), hasil = titik(0.95, -0.7, 1)
  return {
    grup,
    parkir: { x: tunggu[0], z: tunggu[2], arah: Math.atan2(dekat.x, dekat.z) + 1 },
    bingkai: () => ({ pusat: new T.Vector3(...pusat), dari: new T.Vector3(dekat.x, 0.4, dekat.z), lebar: tegak ? 7.6 : 8, tinggi: tegak ? 6 : 5 }),
    // Sesudahnya yang dipandang airnya di depan rumah, dari sisi yang tidak memuat unta pemain.
    kenang: () => ({ pusat: new T.Vector3(...hasil), dari: new T.Vector3(dekat.x + dekat.z * 0.55, 0.26, dekat.z - dekat.x * 0.55), lebar: 4.2, tinggi: 4.2 }),
    bantu: null,
    perbarui(dt) {
      lama += dt
      if (unta.turun < 0.9 && lama < 7) return
      urut.forEach((k, n) => {
        const { o } = k
        if (k.t < 0) {
          if (n && urut[n - 1].t < 0.75) return
          grup.attach(o)
          k.t = 0
          k.dari.copy(o.position)
          k.arah = unta.grup.rotation.y
          o.rotation.set(0, k.arah, 0)
          lapor.bunyi('angkat')
        } else if (k.t < 1) {
          k.t = Math.min(1, k.t + dt * 1.5)
          const ke = o.userData.tikar as T.Vector3
          o.position.lerpVectors(k.dari, ke, k.t).y += Math.sin(k.t * Math.PI) * 0.7
          o.rotation.y = putarDekat(k.arah, o.userData.arahTikar, halus(0, 1, k.t))
          o.scale.setScalar(campur(o.scale.x, o.userData.besar, k.t))
          if (k.t === 1) lapor.bunyi('taruh')
        }
      })
      if (urut.every((k) => k.t === 1) && (usai += dt) > 0.5 && usai < 90) { usai = 99; lapor.bunyi('selesai'); lapor.selesai() }
    },
    tekan() {}, geser() {}, lepas() {}, langkah() {},
    isyarat: () => null,
  }
}
