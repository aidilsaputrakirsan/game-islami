import * as T from 'three'
import type { IdNarasi } from '../data/narasi'
import type { JenisKegiatan } from '../data/skema'
import type { Tingkat } from '../toko'
import { jepit } from './acak'
import { benda } from './benda'
import type { Unta } from './hewan'
import type { Kemah } from './kemah'
import { diJalur, diSamping, letakPos, tinggi } from './medan'
import type { Bunyi } from './suara'

export type Maju = { isi: number; total: number; rincian?: { nama: string; isi: number; butuh: number }[]; label?: string }
export type Lapor = { maju(m: Maju): void; ucap(id: IdNarasi): void; bunyi(b: Bunyi): void; waktu(t: number): void; selesai(): void }
type Ctx = { tingkat: Tingkat; /** Layar tegak seperti HP. */ tegak: boolean; unta: Unta; kemah: Kemah; lapor: Lapor }
/** Letak petunjuk tangan. Kalau `ke` diisi, tangan bergerak dari `dari` ke `ke`. */
export type Isyarat = { dari: T.Vector3; ke?: T.Vector3 } | 'geser-atas' | null

export interface Kegiatan {
  grup: T.Group
  /** Tempat unta pemain menunggu. */
  parkir?: { x: number; z: number; arah: number }
  /** Pusat pandangan, arah datangnya kamera, serta lebar dan tinggi yang harus muat di layar. */
  bingkai(): { pusat: T.Vector3; dari: T.Vector3; lebar: number; tinggi: number }
  bantu: IdNarasi | null
  perbarui(dt: number, jam: number): void
  tekan(sinar: T.Ray): void
  /** naik = gerak jari ke atas sejak kejadian sebelumnya, dalam bagian tinggi layar. */
  geser(sinar: T.Ray, naik: number): void
  lepas(ketuk: boolean): void
  /** Langkah yang benar berikutnya. Dipakai tombol Enter dan petunjuk tangan. */
  langkah(): void
  isyarat(): Isyarat
  /** Barangnya dibiarkan di dunia setelah kegiatan selesai. */
  menetap?: boolean
}

/** Pemain menggeser langit sampai cahaya subuh memperlihatkan lembah. */
function fajar({ lapor }: Ctx): Kegiatan {
  let mau = 0, kini = 0, beres = false
  const p = diJalur(0.045), pusat = new T.Vector3(p.x - 3.5, p.y + 3.9, p.z + 1)
  const tambah = (n: number) => {
    if (beres) return
    mau = jepit(mau + n, 0, 1)
    lapor.maju({ isi: Math.round(mau * 10), total: 10 })
  }
  return {
    grup: new T.Group(),
    parkir: { x: p.x - 0.6, z: p.z + 2.4, arah: -2.3 },
    bingkai: () => ({ pusat, dari: new T.Vector3(0.8, 0.03, -0.52), lebar: 6, tinggi: 10.5 }),
    bantu: '11-fajar-bantu',
    perbarui(dt) {
      kini += (mau - kini) * (1 - Math.exp(-dt * 3.2))
      lapor.waktu(kini)
      if (!beres && kini > 0.985) { beres = true; lapor.bunyi('selesai'); lapor.selesai() }
    },
    tekan() {},
    geser: (_, naik) => tambah(naik > 0 ? naik * 1.15 : naik * 0.3),
    lepas: (ketuk) => { if (ketuk) { tambah(0.17); lapor.bunyi('angkat') } },
    langkah: () => tambah(0.17),
    isyarat: () => (mau < 1 ? 'geser-atas' : null),
  }
}

type Butir = {
  o: T.Object3D
  jenis: string
  rumah: T.Vector3
  dari: T.Vector3
  tuju: T.Vector3
  keadaan: 'diam' | 'bawa' | 'terbang' | 'pulang' | 'jadi'
  t: number
  jari: number
  skala: number
  /** Tidak bisa digeser, hanya diketuk di tempat. */
  tetap?: boolean
}
/** Barang yang bisa diketuk atau digeser. Salah taruh tidak menghilangkan barang, hanya mengembalikannya. */
class Barang {
  readonly grup = new T.Group()
  readonly semua: Butir[] = []
  private pegang: Butir | null = null
  private bidang = new T.Plane(new T.Vector3(0, 1, 0))
  private bola = new T.Sphere()
  private akhir = new T.Ray()
  private v = new T.Vector3()
  constructor(private aturan: {
    /** Tujuan yang benar, atau null kalau barang ini ditolak. */
    terima: (b: Butir) => T.Vector3 | null
    sampai: (b: Butir) => void
    sasaran: (b: Butir) => T.Vector3
    angkat: () => void
  }) {}

  tambah(o: T.Object3D, jenis: string, rumah: T.Vector3, jari = 0.75, tetap = false) {
    if (!tetap) { o.position.copy(rumah); this.grup.add(o) }
    const b: Butir = { o, jenis, rumah: rumah.clone(), dari: rumah.clone(), tuju: rumah.clone(), keadaan: 'diam', t: 0, jari, skala: o.scale.x, tetap }
    this.semua.push(b)
    return b
  }
  tekan(sinar: T.Ray) {
    let dekat: Butir | null = null, min = Infinity
    for (const b of this.semua) {
      if (b.keadaan !== 'diam') continue
      const pusat = this.v.copy(b.tetap ? b.rumah : b.o.position).setY((b.tetap ? b.rumah.y : b.o.position.y) + 0.4)
      if (!sinar.intersectsSphere(this.bola.set(pusat, b.jari))) continue
      const d = sinar.distanceSqToPoint(pusat)
      if (d < min) { min = d; dekat = b }
    }
    this.pegang = dekat
    if (!dekat) return
    this.aturan.angkat()
    if (!dekat.tetap) dekat.keadaan = 'bawa'
    this.bidang.constant = -(dekat.rumah.y + 0.7)
  }
  geser(sinar: T.Ray) {
    const b = this.pegang
    this.akhir.copy(sinar)
    if (b && !b.tetap && sinar.intersectPlane(this.bidang, this.v)) b.tuju.copy(this.v).setY(b.rumah.y + 0.5)
  }
  lepas(ketuk: boolean) {
    const b = this.pegang
    this.pegang = null
    if (!b) return
    const s = this.aturan.sasaran(b)
    // Yang dinilai adalah tempat yang ditunjuk jari, karena barang dari punggung unta masih melayang tinggi.
    const kena = this.akhir.distanceToPoint(this.v.copy(s).setY(s.y + 0.3)) < 1.7
    if (ketuk || b.tetap || kena) this.coba(b)
    else this.pulang(b)
  }
  coba(b: Butir) {
    if (b.keadaan !== 'diam' && b.keadaan !== 'bawa') return
    const tuju = this.aturan.terima(b)
    if (b.tetap) return
    if (!tuju) return this.pulang(b)
    b.dari.copy(b.o.position)
    b.tuju.copy(tuju)
    b.t = 0
    b.keadaan = 'terbang'
  }
  private pulang(b: Butir) { b.dari.copy(b.o.position); b.t = 0; b.keadaan = 'pulang' }
  perbarui(dt: number, jam: number, sorot: (b: Butir) => boolean) {
    for (const b of this.semua) {
      if (b.tetap) continue
      const p = b.o.position
      if (b.keadaan === 'bawa') p.lerp(b.tuju, 1 - Math.exp(-dt * 18))
      else if (b.keadaan === 'terbang' || b.keadaan === 'pulang') {
        b.t = Math.min(1, b.t + dt * (b.keadaan === 'pulang' ? 2.8 : 2))
        const akhir = b.keadaan === 'pulang' ? b.rumah : b.tuju
        p.lerpVectors(b.dari, akhir, b.t)
        p.y += Math.sin(b.t * Math.PI) * (b.keadaan === 'pulang' ? 0.5 : 1.3)
        if (b.t === 1) {
          const jadi = b.keadaan === 'terbang'
          b.keadaan = jadi ? 'jadi' : 'diam'
          if (jadi) this.aturan.sampai(b)
          else b.tuju.copy(b.rumah)
        }
      } else if (b.keadaan === 'diam') p.y = b.rumah.y + (sorot(b) ? Math.abs(Math.sin(jam * 3.4)) * 0.16 : 0)
    }
  }
}

/** Lingkaran di tanah yang menunjukkan tempat tujuan. */
function lingkaran(r: number) {
  const o = new T.Mesh(new T.RingGeometry(r * 0.88, r, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.9, depthWrite: false }))
  o.renderOrder = 2
  return o
}

const BERAT = ['batu', 'tempayan']
/** Pemain menyiapkan bekal untuk pendakiannya sendiri. */
function bekal({ tingkat, tegak, unta, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', u = letakPos[1].u, p = diJalur(u)
  const jatah: [string, string[], number][] = kecil
    ? [['Air', ['air'], 1], ['Kurma', ['kurma'], 1], ['Roti', ['roti'], 1]]
    : [['Air', ['air'], 3], ['Makanan', ['kurma', 'roti'], 3], ['Selimut', ['selimut'], 1]]
  const daftar = kecil ? ['air', 'batu', 'kurma', 'tempayan', 'roti'] : ['air', 'kurma', 'batu', 'roti', 'air', 'selimut', 'roti', 'air', 'tempayan', 'kurma', 'air']
  const rincian = jatah.map(([nama, , butuh]) => ({ nama, isi: 0, butuh })), total = rincian.reduce((n, r) => n + r.butuh, 0)
  const kelompok = (jenis: string) => jatah.findIndex((j) => j[1].includes(jenis))
  const untuk = diSamping(u, 1.4), arah = Math.atan2(p.ax, p.az)
  const mulut = () => unta.tas.localToWorld(new T.Vector3(0.66, 2, 0))
  let sudah = 0
  const lapori = () => lapor.maju({ isi: sudah, total, rincian: rincian.map((r) => ({ ...r })) })
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: mulut,
    terima: (b) => {
      const k = kelompok(b.jenis)
      if (k >= 0 && rincian[k].isi < rincian[k].butuh) { rincian[k].isi++; return mulut() }
      lapor.bunyi('keliru')
      lapor.ucap(k < 0 ? '23-bekal-berat' : '24-bekal-cukup')
      return null
    },
    sampai: (b) => {
      b.o.visible = false
      sudah++
      lapor.bunyi('taruh')
      lapori()
      if (sudah === total) { lapor.bunyi('selesai'); lapor.selesai() }
    },
  })
  const kolom = tegak ? (kecil ? 3 : 4) : kecil ? 5 : 6, jarak = 1.3, lajur = 1.4, banyak = Math.ceil(daftar.length / kolom)
  daftar.forEach((j, i) => {
    const baris = Math.floor(i / kolom), isi = Math.min(kolom, daftar.length - baris * kolom), t = diSamping(u, -1.9 - baris * lajur), g = ((i % kolom) - (isi - 1) / 2) * jarak
    const x = t.x + p.ax * g, z = t.z + p.az * g
    barang.tambah(benda[j as 'air'](), j, new T.Vector3(x, tinggi(x, z) + 0.09, z), 0.72).o.rotation.y = arah + i
  })
  const tikar = benda.tikar(kolom * jarak + 0.5, banyak * lajur + 0.3, '#3f6f86', '#f0e2c0'), tt = diSamping(u, -1.9 - ((banyak - 1) * lajur) / 2)
  tikar.position.set(tt.x, tinggi(tt.x, tt.z) + 0.03, tt.z)
  tikar.rotation.y = arah - Math.PI / 2
  barang.grup.add(tikar)
  const berikut = () => barang.semua.find((b) => { const k = kelompok(b.jenis); return b.keadaan === 'diam' && k >= 0 && rincian[k].isi < rincian[k].butuh })
  lapori()
  const pusat = diSamping(u, -0.5 - banyak * 0.55)
  return {
    grup: barang.grup,
    parkir: { ...untuk, arah },
    bingkai: () => ({ pusat: new T.Vector3(pusat.x, p.y + 0.9, pusat.z), dari: new T.Vector3(p.az, 0.68, -p.ax), lebar: kolom * jarak + 0.9, tinggi: 4.6 + banyak * 1.1 }),
    bantu: '22-bekal-bantu',
    perbarui: (dt, jam) => barang.perbarui(dt, jam, (b) => kecil && !BERAT.includes(b.jenis) && b === berikut()),
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.4), ke: mulut() } : null },
  }
}

/** Lima kebaikan yang disebut Khadijah, dilatih satu per satu menurut urutan di hadits. */
export const KEBAIKAN: { id: IdNarasi; label: string; jumlah: number }[] = [
  { id: '51-silaturahmi', label: 'Menyambung silaturahmi', jumlah: 1 },
  { id: '52-yang-lemah', label: 'Menolong yang lemah', jumlah: 3 },
  { id: '53-yang-tidak-punya', label: 'Membantu yang tidak punya', jumlah: 3 },
  { id: '54-tamu', label: 'Memuliakan tamu', jumlah: 2 },
  { id: '55-musibah', label: 'Menolong yang tertimpa musibah', jumlah: 3 },
]
function kebaikan({ tingkat, kemah, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', { titik } = kemah
  let tahap = 0, isi = 0, jeda = 0, usai = false
  kemah.setel(false)
  // Tujuan tiap kebaikan, dan sedikit geseran supaya barangnya tidak bertumpuk.
  const pusatTahap = [titik(-3.3, -0.6), titik(2.2, -1.2), titik(-3.4, 2), titik(0.2, -1.5, 0.1), titik(3.7, 1.9)]
  const taruhan = [[titik(-3.3, -0.6)], [titik(2.5, -0.5), titik(1.9, -1.4), titik(2.7, -1.6)], [titik(-3.4, 2, 0.2)], [titik(-0.35, -1.5, 0.08), titik(0.75, -1.5, 0.08)], []]
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: (b) => pusatTahap[+b.jenis],
    terima: (b) => {
      if (+b.jenis !== tahap || isi >= KEBAIKAN[tahap].jumlah || jeda > 0) {
        if (!kecil && jeda <= 0) { lapor.bunyi('keliru'); lapor.ucap('57-kebaikan-lain') }
        return null
      }
      const t = taruhan[tahap][Math.min(isi, taruhan[tahap].length - 1)]
      isi++
      if (b.tetap) { kemah.dirikan(isi / 3); lapor.bunyi('taruh'); tuntas() }
      return t ?? null
    },
    sampai: (b) => {
      lapor.bunyi('taruh')
      sampai++
      if (tahap === 0) kemah.nyalakan(true)
      if (tahap === 1) kemah.unta.lelah = 1 - sampai / 3
      if (tahap === 2) { b.o.visible = false; kemah.isi(sampai) }
      tuntas()
    },
  })
  let sampai = 0
  const lapori = () => lapor.maju({ isi: tahap, total: 5, label: KEBAIKAN[tahap]?.label })
  const tuntas = () => {
    const perlu = KEBAIKAN[tahap].jumlah
    if (tahap === 4 ? isi < perlu : sampai < perlu) return
    lapor.bunyi('selesai')
    jeda = 1.5
  }
  barang.tambah(benda.kurma(), '0', titik(-1.6, 2.6), 0.8)
  kemah.buntalan.forEach((b) => barang.tambah(b, '1', b.userData.rumah, 0.62))
  ;[[-4.9, 3.5], [-4, 3.8], [-3.1, 3.6]].forEach(([x, z]) => { const o = benda.roti(); o.scale.setScalar(0.72); barang.tambah(o, '2', titik(x, z), 0.6) })
  barang.tambah(benda.nampan(), '3', titik(0.1, 2.5), 0.72)
  barang.tambah(benda.kendi(), '3', titik(1.4, 2.9), 0.66)
  barang.tambah(kemah.roboh, '4', titik(3.7, 1.9), 1.7, true)
  const cincin = lingkaran(1)
  barang.grup.add(cincin)
  const berikut = () => (jeda > 0 || tahap > 4 ? undefined : barang.semua.find((b) => +b.jenis === tahap && (b.tetap ? isi < 3 : b.keadaan === 'diam')))
  lapori()
  const tunggu = titik(-7.4, 2.6), luas = titik(0, 0, 0.9), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(0.78)
  return {
    grup: barang.grup,
    menetap: true,
    parkir: { x: tunggu.x, z: tunggu.z, arah: Math.atan2(kemah.grup.position.x - tunggu.x, kemah.grup.position.z - tunggu.z) },
    bingkai: () => {
      if (!kecil || tahap > 4) return { pusat: luas, dari: arah, lebar: 11, tinggi: 10.4 }
      // Untuk anak kecil, kamera mendekat ke barang dan tujuannya saja.
      const milik = barang.semua.filter((b) => +b.jenis === tahap), pusat = pusatTahap[tahap].clone()
      for (const b of milik) pusat.addScaledVector(b.rumah, 1 / milik.length)
      return { pusat: pusat.multiplyScalar(0.5).setY(pusat.y + 0.4), dari: arah, lebar: 6, tinggi: 7 }
    },
    get bantu() { return tahap < 5 ? KEBAIKAN[tahap].id : null },
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      cincin.visible = kecil && tahap < 5 && jeda <= 0
      if (cincin.visible) {
        cincin.position.copy(pusatTahap[tahap]).y += 0.1
        cincin.scale.setScalar((tahap === 4 ? 1.75 : 1.05) + Math.sin(jam * 3) * 0.06)
      }
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) {
        tahap++
        isi = sampai = 0
        lapori()
        if (tahap === 5) { usai = true; lapor.selesai() }
        // Pemain yang lebih besar mencari sendiri, jadi caranya baru disebut kalau ia lama diam.
        else if (kecil) lapor.ucap(KEBAIKAN[tahap].id)
      }
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => {
      const b = berikut()
      if (!b) return null
      return b.tetap ? { dari: b.rumah.clone().setY(b.rumah.y + 0.7) } : { dari: b.o.position.clone().setY(b.o.position.y + 0.4), ke: pusatTahap[tahap].clone().setY(pusatTahap[tahap].y + 0.4) }
    },
  }
}

/** Bukan permainan. Dunia hening sebentar di depan gua yang kosong sebelum ayatnya dibaca. */
function hening({ lapor }: Ctx): Kegiatan {
  const g = diJalur(1), b = diJalur(0.965), r = Math.hypot(g.x, g.z), sisi = diSamping(0.97, 2.2)
  let t = 0, usai = false
  return {
    grup: new T.Group(),
    parkir: { ...sisi, arah: Math.atan2(g.x - sisi.x, g.z - sisi.z) },
    bingkai: () => ({ pusat: new T.Vector3(g.x - (g.x / r) * 3, g.y + 2.3, g.z - (g.z / r) * 3), dari: new T.Vector3(b.x - g.x, 0, b.z - g.z).normalize().setY(0.16), lebar: 6.5, tinggi: 7.6 - Math.min(t, 6) * 0.2 }),
    bantu: null,
    perbarui(dt) { t += dt; if (t > 6 && !usai) { usai = true; lapor.selesai() } },
    tekan() {}, geser() {}, lepas() {},
    langkah() { t = 6 },
    isyarat: () => null,
  }
}

export const buatKegiatan: Record<JenisKegiatan, (c: Ctx) => Kegiatan> = { fajar, bekal, kebaikan, hening }
