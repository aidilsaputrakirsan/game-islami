import * as T from 'three'
import { campur, pengacak } from './acak'
import { benda, gabung, papanNama } from './benda'
import { balok, matKayu, matPejal, pohonSiwak } from './bentang'
import { buatKambing } from './hewan'
import { bahanJendela, pagarKandang, permukiman, redupkan, setempat, sumur } from './kampung'
import type { IdLihat } from '../data/lihat'
import { lapang, letakRumah, letakSinggah } from './medan'
import { buatRehat } from './musafir'
import { buatKabah, type Lihat, type Tengara } from './tengara'

export type Padang = ReturnType<typeof buatPadang>
type Lapang = (typeof lapang)[number]
/** Satu baris batu dinding setinggi ini, dan setebal ini. */
export const BATU = { t: 0.5, d: 0.62 }
/** Celah di dinding, dari bawah ke atas: letak tengah, baris, dan lebarnya. */
export const CELAH = [{ x: 0, baris: 1, l: 1.3 }, { x: -0.8, baris: 2, l: 0.7 }, { x: 0.35, baris: 2, l: 1.6 }, { x: -0.95, baris: 3, l: 1 }, { x: 0.5, baris: 3, l: 1.9 }]
const WARNA_BATU = ['#b8a28b', '#a08b76', '#c6b299', '#ad967f']
/** Batu dinding. Titik tengahnya di alas batu. */
export function batuDinding(l: number, benih: number) {
  const o = new T.Mesh(balok(l - 0.02, BATU.t - 0.015, BATU.d, benih, 2, 0.085).translate(0, BATU.t / 2, 0), matPejal(WARNA_BATU[benih % 4]))
  o.castShadow = o.receiveShadow = true
  return o
}

/** Papan angka kecil di depan barang yang ditimbang. */
export function papanAngka(n: number, y: number, z: number) {
  const p = papanNama(String(n), 0.46, 0.4)
  p.position.set(0, y, z)
  p.rotation.x = -0.18
  return p
}
/** Keranjang kurma. Makin berat isinya, makin besar keranjangnya. */
export function keranjangKurma(berat: number, angka?: number) {
  const g = gabung(benda.kurma())
  if (angka) g.add(papanAngka(angka, 0.19, 0.51))
  g.scale.setScalar(0.52 + 0.17 * Math.cbrt(berat))
  return g
}

/** Timbangan dua piring. Piringnya digantung, jadi tetap datar walaupun lengannya miring. */
function buatNeraca() {
  const TINGGI = 1.95, LENGAN = 1.25, TALI = 1.12, grup = new T.Group(), kayu = matKayu()
  const logam = new T.MeshStandardMaterial({ color: '#cf9a4c', metalness: 0.4, roughness: 0.42, side: T.DoubleSide }), tali = new T.MeshStandardMaterial({ color: '#b2915c', roughness: 1 })
  const putaran = (profil: [number, number][], sisi: number) => new T.LatheGeometry(profil.map(([x, y]) => new T.Vector2(x, y)), sisi)
  const tambah = (ke: T.Object3D, geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; ke.add(o); return o }
  // Tiang bubutan di atas alas bulat, dan lengan yang makin ramping ke kedua ujungnya.
  tambah(grup, putaran([[0.12, 0.1], [0.1, 0.3], [0.07, 0.4], [0.095, 0.47], [0.07, 0.54], [0.062, 1.35], [0.085, 1.43], [0.062, 1.51], [0.055, TINGGI], [0, TINGGI]], 14), kayu)
  tambah(grup, putaran([[0, 0], [0.5, 0], [0.505, 0.05], [0.44, 0.1], [0.4, 0.1], [0.34, 0.16], [0.14, 0.2], [0, 0.2]], 24), kayu)
  const lengan = new T.Group()
  lengan.position.y = TINGGI
  tambah(lengan, putaran([[0, -LENGAN - 0.07], [0.034, -LENGAN - 0.06], [0.04, -LENGAN * 0.6], [0.068, 0], [0.04, LENGAN * 0.6], [0.034, LENGAN + 0.06], [0, LENGAN + 0.07]], 10), kayu).rotation.z = Math.PI / 2
  tambah(lengan, new T.CylinderGeometry(0.1, 0.1, 0.17, 18).rotateX(Math.PI / 2), logam)
  tambah(lengan, new T.SphereGeometry(0.06, 14, 10), logam, 0, 0, 0.09)
  for (const s of [-1, 1]) tambah(lengan, new T.TorusGeometry(0.05, 0.014, 6, 14).rotateY(Math.PI / 2), logam, s * LENGAN)
  grup.add(lengan)
  const piring = [-1, 1].map(() => {
    const p = new T.Group()
    tambah(p, putaran([[0, 0], [0.4, 0.002], [0.55, 0.035], [0.635, 0.115], [0.665, 0.12], [0.59, 0.01], [0.42, -0.035], [0, -0.04]], 30), logam)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.52, dari = new T.Vector3(Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62), ke = new T.Vector3(0, TALI, 0), arah = ke.clone().sub(dari)
      const o = tambah(p, new T.CylinderGeometry(0.012, 0.012, arah.length(), 5), tali)
      o.position.copy(dari).addScaledVector(arah, 0.5)
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arah.normalize())
    }
    grup.add(p)
    return p
  })
  let kini = 0
  const pasang = (a: number) => {
    lengan.rotation.z = -a
    piring.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * LENGAN * Math.cos(a), TINGGI - s * LENGAN * Math.sin(a) - TALI, 0) })
  }
  return {
    grup, piring,
    /** Kemiringan yang dituju: positif = piring kanan turun. */
    miring: 0,
    /** Benar kalau lengannya sudah berhenti bergerak. */
    get tenang() { return Math.abs(this.miring - kini) < 0.01 },
    langsung() { kini = this.miring; pasang(kini) },
    gerak(dt: number) { kini = campur(kini, this.miring, 1 - Math.exp(-dt * 5)); pasang(kini) },
  }
}

type Wadah = { grup: T.Group; diam: T.Group; r: () => number }

/** Setengah lebar bukaan kandang, dalam radian, dan panjang tiap daun pintunya. */
const BUKAAN = 0.72, DAUN = Math.sin(BUKAAN) * 4.7 - 0.14, TERBUKA = 2.15
/** Pintu kandang: dua daun dari palang kayu yang diikat. Selama terbuka keduanya menjadi corong yang mengarahkan kambing masuk. */
function buatGerbang(kandang: ReturnType<typeof setempat>) {
  const grup = new T.Group(), kayu = matKayu('#86603c'), tali = new T.MeshStandardMaterial({ color: '#c2a269', roughness: 1 }), rangka = new T.Group(), ikatan = new T.Group(), a = new T.Vector3(), b = new T.Vector3()
  // Dibuat tegak lalu direbahkan, supaya serat kayunya searah palangnya. x = tinggi ke arah minus, y = panjangnya.
  const bilah = (t0: number, s0: number, t1: number, s1: number, jari: number, z = 0) => {
    a.set(-t0, s0, z)
    b.set(-t1, s1, z)
    const o = new T.Mesh(new T.CylinderGeometry(jari * 0.85, jari, a.distanceTo(b), 7), kayu)
    o.position.copy(a).lerp(b, 0.5)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    rangka.add(o)
  }
  for (const [t, geser] of [[0.28, 0.05], [0.6, -0.04], [0.92, 0.03]]) bilah(t - geser, 0, t + geser, DAUN, 0.05)
  for (const s of [0.12, DAUN - 0.12]) bilah(0.12, s, 1.08, s, 0.045, 0.07)
  bilah(0.2, 0.25, 0.98, DAUN - 0.25, 0.038, 0.08)
  for (const s of [0.12, DAUN - 0.12]) for (const t of [0.28, 0.6, 0.92]) { const o = new T.Mesh(new T.TorusGeometry(0.07, 0.02, 5, 9).rotateX(1.1), tali); o.position.set(-t, s, 0.03); ikatan.add(o) }
  const daun = [-1, 1].map((s) => {
    const engsel = new T.Group(), rebah = gabung(new T.Group().add(rangka.clone(), ikatan.clone())), tiang = new T.Mesh(new T.CylinderGeometry(0.075, 0.1, 1.5, 9), kayu), p = kandang.titik(s * Math.sin(BUKAAN) * 4.7, Math.cos(BUKAAN) * 3.7 - 0.6)
    rebah.rotation.z = -Math.PI / 2
    engsel.add(rebah)
    engsel.position.copy(p)
    tiang.position.copy(p).setY(p.y + 0.55)
    tiang.castShadow = tiang.receiveShadow = true
    grup.add(engsel, tiang)
    return { engsel, s }
  })
  let kini = 0
  const pasang = () => daun.forEach(({ engsel, s }) => { const putar = campur(TERBUKA, 0, kini * kini * (3 - 2 * kini)); engsel.rotation.y = kandang.putar + (s < 0 ? -putar : Math.PI + putar) })
  pasang()
  return {
    grup,
    /** 0 = terbuka, 1 = tertutup. */
    mau: 0,
    get kini() { return kini },
    langsung(tutup: boolean) { this.mau = kini = +tutup; pasang() },
    gerak(dt: number) { if (kini === this.mau) return; kini = Math.max(0, Math.min(1, kini + Math.sign(this.mau - kini) * dt / 0.9)); pasang() },
  }
}

/** Kandang dengan lima kambing yang digiring pemain. Dua di antaranya anak kambing yang mengikuti induknya. */
function tempatKandang(l: Lapang, { grup, r }: Wadah) {
  const kandang = setempat(l), gerbang = buatGerbang(kandang)
  grup.add(pagarKandang(kandang.titik, r, BUKAAN), gerbang.grup)
  const warna = ['#efe6d6', '#e8dac2', '#7a5a44', '#8a6a50', '#d9c7a6'], besar = [1.1, 0.7, 1.1, 0.7, 1]
  const kambing = warna.map((w, i) => {
    const badan = buatKambing(w, i * 7 + 61, besar[i] < 0.9)
    badan.grup.scale.setScalar(besar[i])
    grup.add(badan.grup)
    return {
      badan, grup: badan.grup,
      /** Nomor induknya. Kosong = bukan anak kambing. */
      induk: [undefined, 0, undefined, 2, undefined][i],
      /** Tempat merumput sebelum digiring, dan tempatnya di dalam kandang. Anaknya selalu di dekat induknya. */
      luar: kandang.titik([-2.7, -1.6, 2.7, 1.5, 0.2][i], [4.6, 5.5, 4.9, 5.7, 3.6][i]),
      dalam: kandang.titik([-2.6, -1.3, 0, 1.35, 2.7][i], [-0.9, -1.9, -0.7, -2, -0.8][i]),
      arah: [0.6, -2.4, 2.6, 2, -0.9][i],
    }
  })
  return {
    kandang, kambing, gerbang,
    setel(jadi: boolean) {
      gerbang.langsung(jadi)
      for (const k of kambing) {
        k.badan.sikap = 'santai'
        k.badan.laju = 0
        k.grup.position.copy(jadi ? k.dalam : k.luar)
        k.grup.rotation.y = kandang.putar + (jadi ? k.arah * 0.3 : k.arah)
      }
    },
  }
}

/** Timbangan penjual kurma. */
function tempatTimbangan(l: Lapang, { grup }: Wadah) {
  const pasar = setempat(l), neraca = buatNeraca()
  neraca.grup.position.copy(pasar.titik(0, 0))
  neraca.grup.rotation.y = pasar.putar
  const pemberat = benda.batu(), kurma = [1, 1, 1].map((b, i) => { const o = keranjangKurma(b); o.position.set([-0.24, 0.24, 0][i], 0.03, [0.12, 0.12, -0.2][i]); return o })
  pemberat.scale.setScalar(0.78)
  neraca.piring[0].add(pemberat)
  neraca.piring[1].add(...kurma)
  grup.add(neraca.grup)
  return {
    pasar, neraca,
    /** Pemberat dan kurma bawaan disembunyikan selama kegiatan menimbang, karena diganti barang yang bisa disentuh. */
    pajang(ya: boolean) { pemberat.visible = ya; kurma.forEach((k) => { k.visible = ya }) },
    setel(jadi: boolean) {
      pemberat.visible = true
      kurma.forEach((k) => { k.visible = jadi })
      neraca.miring = jadi ? 0 : -0.3
      neraca.langsung()
    },
  }
}

/** Dinding halaman yang rusak. */
function tempatDinding(l: Lapang, { grup, diam }: Wadah) {
  // Dinding dibuat rata, mengikuti titik tanah yang paling rendah supaya alasnya tidak melayang.
  const tembok = setempat(l), dinding = new T.Group(), alas = Math.min(...[-3.2, 0, 3.2].map((x) => tembok.titik(x, 0).y)) - 0.12
  dinding.position.copy(tembok.titik(0, 0)).setY(alas)
  dinding.rotation.y = tembok.putar
  const utuh: [number, number, number][] = [[-2.56, 0, 1.28], [-1.28, 0, 1.28], [0, 0, 1.28], [1.28, 0, 1.28], [2.56, 0, 1.28], [-2.6, 1, 1.2], [-1.325, 1, 1.35], [1.325, 1, 1.35], [2.6, 1, 1.2], [-2.7, 2, 1], [-1.675, 2, 1.05], [1.65, 2, 1], [2.675, 2, 1.05], [-2.325, 3, 1.75], [2.325, 3, 1.75]]
  utuh.forEach(([x, b, l], i) => { const o = batuDinding(l, i); o.position.set(x, b * BATU.t, 0); dinding.add(o) })
  diam.add(dinding)
  /** Batu pengisi celah. Muncul satu per satu selama kegiatan, dan tetap ada setelah dindingnya selesai. */
  const isi = CELAH.map((c, i) => {
    const o = batuDinding(c.l, 40 + i)
    o.position.copy(dinding.localToWorld(new T.Vector3(c.x, c.baris * BATU.t, 0)))
    o.rotation.y = tembok.putar
    grup.add(o)
    return o
  })
  return { tembok, isi, alas, setel(jadi: boolean) { isi.forEach((o) => { o.visible = jadi }) } }
}

/** Letak tumpukan batu di tempat Ka'bah dan Hijr nanti berdiri, dalam meter dari tengahnya. */
const TUMPUKAN = [[-4, 2.6, 0.2], [0.1, 3, 1.1], [4.1, 2.4, -0.3], [-3.6, -2.4, 0.9], [0.6, -2.8, -0.2], [4.3, -2.5, 0.5], [9, 1.7, 1.3], [8.6, -2, -0.4]]
/**
 * Ka'bah yang baru tampak setelah kisah pembangunannya sampai di kalimat terakhir. Sebelumnya di tempat itu hanya ada tumpukan batu.
 * Cara membangunnya tidak digambarkan, karena hadits yang dipakai hanya menyebut batu-batunya diangkut.
 */
function kabahDibangun(l: Lapang, r: () => number): Tengara {
  const t = setempat(l), kabah = buatKabah(t), bahan = new T.Group(), grup = new T.Group(), warna = ['#93806f', '#a18d7b', '#897666', '#ab9783'].map(matPejal)
  TUMPUKAN.forEach(([x, z, putar], n) => {
    // Tiga batu di bawah, dua di tengah, dan satu di atas.
    for (const [b, banyak] of [3, 2, 1].entries()) for (let i = 0; i < banyak; i++) {
      const o = new T.Mesh(balok(0.98, 0.52, 0.74, 500 + n * 7 + b * 3 + i, 1, 0.1), warna[(n + b + i) % 4]), k = (i - (banyak - 1) / 2) * 0.97
      o.position.copy(t.titik(x + Math.cos(putar) * k, z - Math.sin(putar) * k)).setY(t.titik(x, z).y + 0.2 + b * 0.49)
      o.rotation.y = t.putar + putar + (r() - 0.5) * 0.16
      o.castShadow = o.receiveShadow = true
      bahan.add(o)
    }
  })
  // Zamzam sudah ada sebelum Ka'bah dibangun lagi.
  const zamzam = lapang.find((x) => x.nama === 'zamzam')!, s = sumur()
  s.position.copy(setempat(zamzam).titik(0, 0))
  s.rotation.y = t.putar + 0.5
  s.scale.setScalar(1.15)
  bahan.add(s)
  const batu = gabung(bahan)
  grup.add(kabah.grup, batu)
  return { grup, bingkai: kabah.bingkai, jadi: 1, sekaligus: true, bangun(k) { kabah.grup.visible = k > 0; batu.visible = !k } }
}

/** Pohon siwak di tepi jalan, dan pandangan dekat ke tandan buahnya. */
function tempatSiwak(l: Lapang, { grup }: Wadah): Lihat {
  const t = setempat(l), pohon = pohonSiwak(), dekat = new T.Vector3(Math.sin(t.putar), 0.12, Math.cos(t.putar))
  pohon.position.copy(t.titik(0, 0))
  pohon.rotation.y = t.putar
  grup.add(pohon)
  return { tempat: { x: l.x, z: l.z }, jangkau: 16, bingkai: { pusat: t.titik(0, 0.6, 1.35), dari: dekat, lebar: 3.8, tinggi: 3.7 } }
}

/** Isi ketiga babak di Bab 2: padang gembala dengan kandang dan timbangan, sekitar Ka'bah dengan dinding halaman yang rusak, dan padang yang luas dengan tempat musafir beristirahat. Semuanya ilustrasi. */
export function buatPadang() {
  const grup = new T.Group(), diam = new T.Group(), cahaya = bahanJendela(), r = pengacak(57), wadah = { grup, diam, r }
  const ada = <H>(nama: string, buat: (l: Lapang, w: Wadah) => H) => { const l = lapang.find((x) => x.nama === nama); return l && buat(l, wadah) }
  grup.add(permukiman(letakRumah(), cahaya, r))
  const gembala = ada('kandang', tempatKandang), timbangan = ada('timbangan', tempatTimbangan), dinding = ada('dinding', tempatDinding), tengara = ada('tengara', (l) => kabahDibangun(l, r))
  ada('sumur', (l) => { const s = sumur(); s.position.copy(setempat(l).titik(0, 0)); diam.add(s) })
  const rehat = letakSinggah.length ? buatRehat(grup, diam) : undefined, lihat: Partial<Record<IdLihat, Lihat>> = {}, siwak = ada('siwak', tempatSiwak)
  let tuntas = 0
  // Kalimatnya menyebut beliau ﷺ menggembala kambing, jadi pohonnya baru bisa dilihat dari dekat setelah kisahnya didengar.
  if (siwak) lihat.siwak = { ...siwak, ada: () => tuntas > 0 }
  if (rehat) lihat.unta = rehat.lihatUnta
  rehat?.setel(false)
  if (diam.children.length) grup.add(gabung(diam))
  if (tengara) grup.add(tengara.grup)
  return {
    grup, gembala, timbangan, dinding, tengara, rehat, lihat,
    /** Menyesuaikan padang dengan jumlah bacaan yang sudah selesai di babak ini. */
    setel(selesai: number) {
      tuntas = selesai
      gembala?.setel(selesai > 0)
      timbangan?.setel(selesai > 1)
      dinding?.setel(selesai > 0)
    },
    gerak(dt: number, jam: number, waktu: number) {
      gembala?.kambing.forEach((k) => k.badan.gerak(jam))
      gembala?.gerbang.gerak(dt)
      timbangan?.neraca.gerak(dt)
      rehat?.gerak(dt, jam)
      redupkan(cahaya, waktu)
    },
  }
}
