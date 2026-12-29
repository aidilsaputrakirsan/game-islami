import * as T from 'three'
import { jepit } from './acak'
import { lingkaran } from './barang'
import type { Ctx, Kegiatan } from './kegiatan'
import { tinggi } from './medan'

/** susul = anak kambing yang berjalan di belakang induknya. */
type Keadaan = 'bebas' | 'ikut' | 'susul' | 'masuk' | 'dalam' | 'keluar'
const PUSAT = -1.2
const titikTanah = (x: number, z: number) => new T.Vector3(x, tinggi(x, z), z)

/** Menggiring kambing yang terpencar ke kandang. Pemain berlatih sabar sebagai dirinya sendiri, bukan memerankan siapa pun. */
export function giring({ tingkat, tegak, padang: ada, lapor }: Ctx): Kegiatan {
  const { kandang: { titik }, kambing, gerbang } = ada!.gembala!, kecil = tingkat === 'kecil', total = kambing.length
  // Kambing mudah terpencar: di tingkat lanjut, ada yang keluar lagi setelah sekian ekor masuk.
  const lepas = kecil ? [] : tingkat === 'sedang' ? [3] : [2, 4]
  const semua = kambing.map((k) => ({ ...k, keadaan: 'bebas' as Keadaan, tuju: k.luar.clone() }))
  type Kambing = (typeof semua)[number]
  const grup = new T.Group(), cincin = lingkaran(2.1), bola = new T.Sphere(), bidang = new T.Plane(new T.Vector3(0, 1, 0)), v = new T.Vector3(), tengah = titik(0, PUSAT)
  cincin.position.copy(tengah)
  // Lingkarannya mengikuti lekuk tanah kandang.
  const c = cincin.geometry.attributes.position
  for (let i = 0; i < c.count; i++) c.setY(i, tinggi(tengah.x + c.getX(i), tengah.z + c.getZ(i)) - tengah.y + 0.14)
  grup.add(cincin)
  let pegang: Kambing | null = null, jeda = 0, usai = false, kini = 0
  const isi = () => semua.filter((k) => k.keadaan === 'dalam').length
  const lapori = () => lapor.maju({ isi: isi(), total })
  const bersuara = (k: Kambing) => { k.badan.mengembik(kini); lapor.bunyi(k.induk === undefined ? 'embik' : 'embik-anak') }
  /** Anak kambing yang masih di luar ikut berjalan begitu induknya digiring. */
  const ajak = (k: Kambing) => { for (const a of semua) if (a.induk !== undefined && semua[a.induk] === k && a.keadaan === 'bebas') a.keadaan = 'susul' }
  const masuk = (k: Kambing) => { k.keadaan = 'masuk'; k.tuju.copy(k.dalam); ajak(k) }
  const berikut = () => semua.find((k) => k.keadaan === 'bebas')
  /** Titik dunia ke titik setempat kandang, supaya kambing yang digeser tidak keluar dari layar. */
  const asal = titik(0, 0), sx = titik(1, 0).sub(asal).setY(0), sz = titik(0, 1).sub(asal).setY(0)
  const batasi = (p: T.Vector3) => { const d = p.clone().sub(asal); return titik(jepit(d.dot(sx), -2.8, 2.8), jepit(d.dot(sz), PUSAT, 6.2)) }
  const sampai = (k: Kambing) => {
    if (k.keadaan === 'keluar') { k.keadaan = 'bebas'; k.badan.sikap = 'santai'; return }
    k.keadaan = 'dalam'
    k.badan.sikap = 'santai'
    lapor.bunyi('taruh')
    lapori()
    const n = isi()
    // Semuanya sudah di dalam, jadi pintunya ditutup supaya tidak ada yang keluar lagi.
    if (n === total) { gerbang.mau = 1; return }
    if (n !== lepas[0]) return
    lepas.shift()
    // Yang keluar adalah yang paling lama di dalam. Ia berjalan santai, jadi pemain sempat melihatnya.
    const l = semua.find((x) => x.keadaan === 'dalam' && x !== k)!
    l.keadaan = 'keluar'
    l.tuju.copy(l.luar)
    lapori()
    lapor.ucap('b2-13-giring-lepas')
  }
  lapori()
  // Di layar tegak dilihat lebih dari atas dan lebih dekat. Pinggir pagarnya boleh terpotong, supaya kambingnya cukup besar dan pasirnya tidak kosong.
  const pusat = titik(0, tegak ? 1.2 : 1.7, 0.3), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(tegak ? 1.25 : 0.82), tunggu = titik(-6.8, 6.6), lihat = titik(0, 2)
  return {
    grup,
    parkir: { x: tunggu.x, z: tunggu.z, arah: Math.atan2(lihat.x - tunggu.x, lihat.z - tunggu.z) },
    bingkai: () => ({ pusat, dari: arah, lebar: tegak ? 7.9 : 9.8, tinggi: 9.6 }),
    kenang: () => ({ pusat: titik(0, PUSAT, 0.7), dari: arah.clone().setY(0.5), lebar: 7.6, tinggi: 6 }),
    bantu: 'b2-12-giring-bantu',
    perbarui(dt, jam) {
      kini = jam
      for (const k of semua) {
        if (k.keadaan === 'susul') {
          // Ia berjalan sedikit di belakang induknya, dan baru mencari tempatnya sendiri setelah induknya sampai.
          const induk = semua[k.induk!], a = induk.grup.rotation.y
          if (induk.keadaan === 'dalam') { masuk(k); bersuara(k) }
          else if (induk.keadaan === 'bebas') { k.keadaan = 'bebas'; k.badan.sikap = 'santai' }
          else k.tuju.copy(induk.grup.position).add(v.set(-Math.sin(a) * 1.25 + Math.cos(a) * 0.3, 0, -Math.cos(a) * 1.25 - Math.sin(a) * 0.3))
        }
        const jalan = k.keadaan !== 'bebas' && k.keadaan !== 'dalam', p = k.grup.position
        const dx = k.tuju.x - p.x, dz = k.tuju.z - p.z, d = Math.hypot(dx, dz)
        const laju = !jalan || d < 0.06 ? 0 : k.keadaan === 'keluar' ? 1.7 : Math.min(k.keadaan === 'ikut' ? 7 : k.keadaan === 'susul' ? 5 : 4.2, 0.8 + d * 3)
        k.badan.laju = laju
        if (laju) {
          k.badan.sikap = 'tunggu'
          const maju = Math.min(d, laju * dt), a = Math.atan2(dx, dz), beda = Math.atan2(Math.sin(a - k.grup.rotation.y), Math.cos(a - k.grup.rotation.y))
          k.grup.rotation.y += beda * (1 - Math.exp(-dt * 9))
          p.copy(titikTanah(p.x + (dx / d) * maju, p.z + (dz / d) * maju))
        } else if (k.keadaan === 'masuk' || k.keadaan === 'keluar') sampai(k)
      }
      // Kambing yang perlu digiring ditandai lompatan kecil untuk anak kecil.
      const b = kecil && !pegang ? berikut() : undefined
      for (const k of semua) if (k.keadaan === 'bebas') k.grup.position.y = titikTanah(k.grup.position.x, k.grup.position.z).y + (k === b ? Math.abs(Math.sin(jam * 3.4)) * 0.14 : 0)
      cincin.visible = !usai && isi() < total
      cincin.scale.setScalar(1 + Math.sin(jam * 3) * 0.04)
      if (gerbang.mau === 1 && gerbang.kini === 1 && !jeda) { jeda = 1; lapor.bunyi('palang'); lapor.bunyi('selesai') }
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan(sinar) {
      let min = Infinity
      pegang = null
      for (const k of semua) {
        if (k.keadaan !== 'bebas' && k.keadaan !== 'keluar' && k.keadaan !== 'susul') continue
        const p = v.copy(k.grup.position).setY(k.grup.position.y + 0.55), d = sinar.distanceSqToPoint(p)
        if (d < min && sinar.intersectsSphere(bola.set(p, 1))) { min = d; pegang = k }
      }
      if (!pegang) return
      bersuara(pegang)
      bidang.constant = -(pegang.grup.position.y + 0.3)
    },
    geser(sinar) {
      if (!pegang || !sinar.intersectPlane(bidang, v)) return
      pegang.keadaan = 'ikut'
      ajak(pegang)
      pegang.tuju.copy(batasi(v))
    },
    lepas(ketuk) {
      const k = pegang
      pegang = null
      if (!k) return
      if (ketuk || Math.hypot(k.tuju.x - tengah.x, k.tuju.z - tengah.z) < 3.6) return masuk(k)
      // Dilepas di luar kandang: kambingnya merumput lagi di tempat itu.
      k.keadaan = 'keluar'
    },
    langkah: () => { const b = berikut(); if (b) { bersuara(b); masuk(b) } },
    isyarat: () => { const b = berikut(); return b ? { dari: b.grup.position.clone().setY(titikTanah(b.grup.position.x, b.grup.position.z).y + 0.6), ke: tengah.clone().setY(tengah.y + 0.3) } : null },
  }
}
