import * as T from 'three'
import { campur, jepit } from './acak'
import { Barang, lingkaran } from './barang'
import { benda } from './benda'
import { JANGKAU_KAMBING } from './hewan'
import type { Ctx, Kegiatan } from './kegiatan'

/** Lama seekor kambing menghabiskan makanannya, dan lamanya pemain diajak mengelus setelah semuanya kenyang. */
const LAMA_MINUM = 2.3, LAMA_ELUS = 2.6
type Tamu = { i: number; o: T.Object3D; dari: T.Vector3; ke: T.Vector3; hadap: number; jauh: number; t: number; tahap: 'datang' | 'minum' | 'kenyang' }

/** Memberi makan kambing di kandang, lalu mengelusnya. Ini latihan menyayangi, bukan adegan dari hadits. */
export function kambing({ tingkat, kampung: ada, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', { titik, kambing: semua } = ada!.kandang!
  // Nomor kambing yang mendapat giliran. Kambing ke-0 dan ke-4 sudah besar.
  const giliran = kecil ? [1, 2, 3] : [1, 0, 3, 4, 2]
  const makanan = kecil ? ['susu', 'susu', 'susu'] : ['rumput', 'susu', 'susu', 'rumput', 'susu'], total = giliran.length
  const dapat = giliran.map((i) => { const k = semua[i]; return titik(k.x + (2 - i) * -0.06, k.anak ? 0.62 : 0.68, 0.02) })
  let isi = 0, sampai = 0, sisa = -1, usai = false, teguk = 0, kini = 0
  const tamu: Tamu[] = [], elus = semua.map(() => 0), awal = semua.map((k) => k.grup.rotation.y)
  const lapori = () => lapor.maju({ isi: sampai, total })
  const perlu = () => (isi < total ? (semua[giliran[isi]].anak ? 'susu' : 'rumput') : null)
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => dapat[Math.min(isi, total - 1)],
    terima: (b) => {
      if (b.jenis !== perlu()) { lapor.bunyi('keliru'); lapor.ucap('b1-33-kambing-lain'); return null }
      b.o.userData.untuk = giliran[isi]
      return dapat[isi++]
    },
    sampai: (b) => {
      const i = b.o.userData.untuk as number, { grup, anak } = semua[i], dari = grup.position.clone(), arah = b.o.position.clone().sub(dari).setY(0), jauh = arah.length() - JANGKAU_KAMBING * grup.scale.x - (anak ? 0.11 : 0)
      // Ia melangkah sampai mulutnya di atas mangkuknya, tanpa kakinya menyentuh bibir mangkuk.
      tamu.push({ i, o: b.o, dari, ke: dari.clone().addScaledVector(arah.normalize(), jauh), hadap: Math.atan2(arah.x, arah.z), jauh, t: 0, tahap: 'datang' })
      lapor.bunyi('taruh')
      sampai++
      lapori()
    },
  })
  makanan.forEach((j, n) => {
    const o = benda[j as 'susu']()
    if (j === 'susu') o.scale.setScalar(0.74)
    barang.tambah(o, j, titik((n - (total - 1) / 2) * (kecil ? 1.35 : 1.15), 2.55, 0.03), 0.62)
  })
  const cincin = lingkaran(0.62)
  barang.grup.add(cincin)
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam' && b.jenis === perlu())
  const pusat = titik(0, 0.75, 0.45), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.6), tunggu = titik(-5.4, 5.6), lihat = titik(0, 0)
  const punggung = (i: number, v = new T.Vector3()) => { const { grup } = semua[i]; return v.copy(grup.position).setY(grup.position.y + 0.72 * grup.scale.x) }
  const mengelus = (i: number) => {
    elus[i] = 1.7
    semua[i].badan.mengembik(kini)
    lapor.bunyi(semua[i].anak ? 'embik-anak' : 'embik')
    if (sisa > 0) sisa = Math.min(sisa, 1.5)
  }
  const bola = new T.Sphere()
  /** Kambing yang tersentuh jari. Yang sedang makan dibiarkan makan dulu. */
  const tersentuh = (s: T.Ray) => {
    let kena = -1, min = Infinity
    semua.forEach((k, i) => {
      if (tamu.some((t) => t.i === i && t.tahap !== 'kenyang') || !s.intersectsSphere(bola.set(punggung(i, bola.center), 0.72 * k.grup.scale.x))) return
      const d = s.distanceSqToPoint(bola.center)
      if (d < min) { min = d; kena = i }
    })
    return kena
  }
  const melangkah = (k: Tamu, dt: number) => {
    const { badan, grup, anak, tempat } = semua[k.i]
    if (k.tahap === 'datang') {
      k.t = Math.min(1, k.t + (dt * 0.75) / Math.max(0.05, k.jauh))
      grup.position.lerpVectors(k.dari, k.ke, k.t)
      grup.rotation.y = campur(awal[k.i], k.hadap, k.t)
      badan.laju = k.t < 1 ? 0.75 : 0
      if (k.t === 1) { k.tahap = 'minum'; k.t = 0 }
    } else if (k.tahap === 'minum') {
      k.t = Math.min(1, k.t + dt / LAMA_MINUM)
      // Kepalanya menunduk dulu, baru makanannya mulai berkurang.
      const habis = jepit((k.t - 0.18) / 0.82, 0, 1)
      if (anak) k.o.userData.isi(1 - habis)
      else k.o.scale.setScalar(1 - habis * 0.75)
      if (k.t === 1) { k.tahap = 'kenyang'; k.t = 0; badan.mengembik(kini); lapor.bunyi(anak ? 'embik-anak' : 'embik') }
    } else if (k.t < 1) {
      // Yang sudah kenyang melompat kecil sekali.
      k.t = Math.min(1, k.t + dt * 2)
      grup.position.y = tempat.y + Math.abs(Math.sin(k.t * Math.PI * 2)) * 0.16 * (1 - k.t)
    }
  }
  lapori()
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { x: tunggu.x, z: tunggu.z, arah: Math.atan2(lihat.x - tunggu.x, lihat.z - tunggu.z) },
    bingkai: () => ({ pusat, dari: arah, lebar: kecil ? 4.4 : 7, tinggi: 5.1 }),
    get bantu() { return sisa < 0 ? ('b1-32-kambing-bantu' as const) : null },
    get segera() { return sisa > 0 },
    perbarui(dt, jam) {
      const b = berikut()
      kini = jam
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      for (const k of tamu) melangkah(k, dt)
      if (tamu.some((k) => k.tahap === 'minum' && k.t > 0.18) && (teguk -= dt) <= 0) { teguk = 0.36; lapor.bunyi('teguk') }
      semua.forEach((k, i) => {
        elus[i] = Math.max(0, elus[i] - dt)
        const t = tamu.find((x) => x.i === i)
        k.badan.sikap = t?.tahap === 'minum' ? 'makan' : elus[i] > 0 ? 'manja' : t?.tahap === 'kenyang' ? 'kenyang' : giliran.includes(i) ? 'tunggu' : 'santai'
      })
      cincin.visible = isi < total
      if (cincin.visible) cincin.position.copy(dapat[isi]).y += 0.06
      cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.07)
      if (sisa < 0 && tamu.length === total && tamu.every((k) => k.tahap === 'kenyang')) { sisa = LAMA_ELUS; lapor.bunyi('selesai') }
      else if (sisa > 0 && (sisa = Math.max(0, sisa - dt)) === 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan(s) {
      if (barang.tekan(s)) return
      const i = tersentuh(s)
      if (i >= 0) mengelus(i)
    },
    geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah() {
      const b = berikut()
      if (b) barang.coba(b)
      else if (sisa > 0) mengelus(giliran[1])
    },
    isyarat() {
      const b = berikut()
      if (b) return { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: dapat[isi].clone().setY(dapat[isi].y + 0.2) }
      return sisa > 0 ? { dari: punggung(giliran[1]) } : null
    },
    // Setelah kegiatannya ditutup tidak ada lagi yang mengatur sikapnya, jadi tidak boleh ada yang tertinggal di tengah makan atau dielus.
    buang() { semua.forEach(({ badan }, i) => { badan.laju = 0; badan.sikap = tamu.some((t) => t.i === i) ? 'kenyang' : 'santai' }) },
  }
}
