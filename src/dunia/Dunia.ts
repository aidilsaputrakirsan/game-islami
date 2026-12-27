import * as T from 'three'
import { BAB, type NomorBab } from '../data/bab'
import type { IdNarasi } from '../data/narasi'
import type { Adegan, JenisKegiatan } from '../data/skema'
import { getar } from '../layar'
import { sedangBicara } from '../narator'
import type { Tingkat } from '../toko'
import { campur, halus, jepit } from './acak'
import { buatBatu, buatCakrawala, buatGua, buatPenanda, buatRumput, buatTanah, buatTepiJalur, buatTumbuhan } from './bentang'
import { buatUnta } from './hewan'
import { type Bingkai, buatKegiatan, type Kegiatan, type Maju } from './kegiatan'
import { buatKampung, type Kampung } from './kampung'
import { buatKemah, type Kemah } from './kemah'
import { type AksiUnta, Kendali } from './kendali'
import { buatLangit } from './langit'
import { buatNama, LEBAR as LEBAR_NAMA } from './nama'
import { batasi, diJalur, diSamping, kameraJudul, lapang, letakPos, mendaki, pakaiMedan, PANJANG, letakRumah, terdekat, tinggi, waktuLangit } from './medan'
import { buatMakkah, type Makkah } from './makkah'
import { buatPadang, type Padang } from './padang'
import { Angin } from './suara'

type Titik = { x: number; y: number }
export type Pandu = { sudut: number; jarak: number }
type Opsi = {
  onDekat: (dekat: boolean) => void
  onPandu: (p: Pandu) => void
  /** Letak petunjuk tangan di layar, atau null kalau disembunyikan. */
  onTangan: (t: { x: number; y: number; tekan: boolean } | null) => void
  onUcap: (id: IdNarasi) => void
  /** Petunjuk berjalan kalau pemain memakai analog: letaknya di layar, dan kalimat naratornya. null = petunjuknya jalan di depan unta. */
  tuntun: (dekat: boolean, mundur: boolean) => { dari: Titik; ke?: Titik; ucap: IdNarasi | null } | null
  onMaju: (m: Maju) => void
  onKegiatanSelesai: () => void
  /** Dipanggil saat unta diminta duduk, berdiri, atau berlari, supaya tombolnya ikut berganti. */
  onSikap: (s: Sikap) => void
}
export type Sikap = { duduk: boolean; lari: boolean }
const LAJU = 7
/** Jarak unta dari rehal saat sampai. */
const SAMPAI = 3.6
/** Seberapa jauh sebuah tempat dari tengah jalur, dalam meter. Positif = kanan orang yang mendaki. */
const sisiJalur = (t: { x: number; z: number }, p: ReturnType<typeof diJalur>) => -(t.x - p.x) * p.az + (t.z - p.z) * p.ax
const putarDekat = (dari: number, ke: number, k: number) => dari + Math.atan2(Math.sin(ke - dari), Math.cos(ke - dari)) * k

export class Dunia {
  readonly angin = new Angin()
  private render: T.WebGLRenderer
  private adegan = new T.Scene()
  private kamera = new T.PerspectiveCamera(50, 1, 0.1, 1000)
  private langit: ReturnType<typeof buatLangit>
  private penanda: ReturnType<typeof buatPenanda>[]
  private unta = buatUnta({ skala: 0.8 })
  private nama = buatNama()
  private tulisan: (T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial> | null)[]
  /** Pos tempat nama beliau ﷺ mulai dituliskan. -1 = namanya ada sejak awal bab. */
  private namaDari: number
  /** Seberapa lengkap tulisannya. Hanya berubah di Bab 1, setelah hari kelahiran beliau ﷺ ditemukan. */
  private tertulis = { mau: 0, kini: 0 }
  /** Isi khusus tiap bab: perkampungan di Bab 1, padang gembala di Bab 2, perkemahan di Bab 3, bukit-bukit di Bab 4. */
  private kemah?: Kemah
  private padang?: Padang
  private kampung?: Kampung
  private makkah?: Makkah
  private tujuan: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>
  private kendali: Kendali
  private kegiatan: Kegiatan | null = null
  private jenis: JenisKegiatan | null = null
  /** Hasil kegiatan yang tetap tinggal di dunia, misalnya batu pijakan dan jemuran. */
  private bekas: T.Group[] = []
  /** Bacaan yang kegiatannya sudah tuntas, walau kuisnya belum dijawab. Tanpa ini, hasil kerja pemain tampak batal di belakang panel. */
  private beres = 0
  /** Pandangan selama kisah diceritakan. null = kamera mengikuti unta. */
  private pandang: { jenis: Adegan; ke: number; dari: T.Vector3; lihat: T.Vector3 } | null = null
  /** Tempat unta menepi selama kisah, supaya kitabnya tidak terhalang. */
  private tepi: { x: number; z: number; arah: number } | null = null
  /** Arah kamera ke kitab. Dipilih sekali di awal kisah supaya tidak berpindah-pindah. */
  private sudutKitab: number | null = null
  /** Pandangan ke hasil kegiatan terakhir. */
  private karya: Bingkai | null = null

  private pos = new T.Vector3()
  private u = 0
  private laju = 0
  private hadap = 0
  /** Sasaran jalan: u di jalur dan sisi dalam meter. */
  private sasaran: { u: number; sisi: number } | null = null
  private arah = 1
  /** Kapan pandangan terakhir berbalik, dan jari mana yang membaliknya. */
  private balikSejak = -9
  private jariBalik: object | null = null
  private tombolBalik = false
  /** Arah dari analog: x ke kanan, y ke depan. null = analognya tidak dipegang. */
  private tuas: Titik | null = null
  private tuasBalik = false
  /** Benar setelah unta sampai di kitab. Untanya baru jalan lagi kalau analognya dilepas dulu, supaya kitabnya tidak terlewat. */
  private tuasHenti = false
  private lari = false
  /** Kamera bergeser ke samping unta selama pemain menyuruhnya duduk, makan, atau mengelusnya. Dari belakang gerakannya tertutup badan. arah = sisi yang lebih lapang. */
  private samping = { ya: false, arah: 1, kini: 0 }
  /** Unta duduk dulu di tempat menunggunya, baru kegiatan atau kisahnya dimulai. */
  private tunggu: { lalu: () => void; sejak: number } | null = null

  private lihatDari = new T.Vector3()
  private lihatKe = new T.Vector3()
  private sudutKamera = 0
  private jarakKamera = 9
  private naikKamera = 4

  private waktu = 0
  private target = 0
  private selesai = 0
  private mulai = false
  private main = false
  private dekat = false
  private jam = 0
  private lalu = 0
  private lambat = 0
  private hitung = 0
  /** Lama pemain tidak menyentuh apa pun, dan berapa kali sudah diingatkan. */
  private sepi = 0
  private ingat = 0
  private senyap = 0
  private pernah = false
  private rasio: number
  private rasioPenuh: number
  private hemat = false
  /** Pengali kecepatan jalan. Hanya diubah oleh uji otomatis. */
  cepat = 1
  private tenang = matchMedia('(prefers-reduced-motion: reduce)')
  private amati: ResizeObserver
  private sinar = new T.Raycaster()
  private v = new T.Vector3()

  constructor(private kanvas: HTMLCanvasElement, bab: NomorBab, private opsi: Opsi) {
    // Semua bagian dunia membaca bentang yang aktif, jadi bentangnya dipasang paling dulu.
    pakaiMedan(bab)
    const kecil = matchMedia('(pointer: coarse)').matches || innerWidth < 700
    this.render = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' })
    this.render.shadowMap.enabled = true
    this.render.toneMapping = T.ACESFilmicToneMapping
    this.render.toneMappingExposure = 1.12
    this.rasio = this.rasioPenuh = Math.min(devicePixelRatio, kecil ? 1.5 : 2)
    this.langit = buatLangit(this.adegan, kecil ? 1024 : 2048)
    this.adegan.add(buatTanah(kecil ? 150 : 210), buatCakrawala(), buatTumbuhan(), buatTepiJalur(), this.unta.grup)
    if (bab === 3) {
      this.kemah = buatKemah()
      // Pelataran gua dibiarkan kosong dari batu.
      this.adegan.add(buatBatu(kecil ? 120 : 230, (u) => u > 0.93), buatGua(), this.kemah.grup)
    } else if (bab === 2) {
      this.padang = buatPadang()
      this.adegan.add(buatBatu(kecil ? 90 : 170), buatRumput(kecil ? 260 : 520), this.padang.grup)
    } else if (bab === 4) {
      this.makkah = buatMakkah()
      this.adegan.add(buatBatu(kecil ? 120 : 230), buatRumput(kecil ? 110 : 200), this.makkah.grup)
    } else {
      this.kampung = buatKampung()
      this.adegan.add(buatBatu(kecil ? 120 : 230), this.kampung.grup)
    }
    this.penanda = letakPos.map((p) => {
      const j = diJalur(p.u)
      return buatPenanda(p.x, p.z, p.u === 1 ? Math.atan2(p.x, p.z) : Math.atan2(j.x - p.x, j.z - p.z))
    })
    this.namaDari = BAB[bab].namaDari ?? -1
    this.tulisan = this.penanda.map((p, i) => {
      if (i < this.namaDari) return null
      const t = this.nama.untuk()
      p.grup.add(t)
      return t
    })
    this.penanda.forEach((p) => this.adegan.add(p.grup))
    this.tujuan = new T.Mesh(new T.RingGeometry(0.55, 0.72, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff1d8', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))
    this.tujuan.visible = false
    this.adegan.add(this.tujuan)
    this.kendali = new Kendali(kanvas, {
      tekan: (x, y) => { this.disentuh(); if (this.tunggu) return; if (this.kegiatan) this.kegiatan.tekan(this.bidik(x, y)); else this.tunjuk(x, y) },
      geser: (x, y, naik) => { this.disentuh(); if (this.tunggu) return; if (this.kegiatan) this.kegiatan.geser(this.bidik(x, y), naik); else this.tunjuk(x, y) },
      lepas: (ketuk) => { if (!this.tunggu) this.kegiatan?.lepas(ketuk) },
      langkah: (spasi) => { this.disentuh(); if (this.tunggu) return; if (this.kegiatan) this.kegiatan.langkah(); else if (spasi) this.aksi('duduk') },
      aksi: (a) => this.aksi(a),
      lari: (ya) => this.aturSikap({ lari: ya }),
    })
    this.waktu = this.target = waktuLangit(0)
    this.pindahKe(0)
    this.amati = new ResizeObserver(() => this.ukur())
    this.amati.observe(kanvas)
    this.ukur()
    this.render.setAnimationLoop((t) => this.gambar(t))
  }

  /** selesai = jumlah pos yang sudah tuntas. main = pemain boleh menyentuh dunia. */
  atur(selesai: number, main: boolean) {
    if (selesai !== this.selesai) {
      this.aturDekat(false)
      // Pandangan langsung menghadap pos berikutnya, jadi pemain tidak perlu memutar untanya sendiri.
      const t = letakPos[selesai]
      if (t && Math.abs(t.u - this.u) * PANJANG > 4) this.arah = Math.sign(t.u - this.u)
    }
    this.selesai = selesai
    this.target = this.waktuKini()
    // Di layar judul langitnya langsung sesuai kemajuan, tanpa peralihan.
    if (!this.mulai) this.waktu = this.target
    if (this.main !== main) { this.kendali.lepas(); this.sasaran = null; this.disentuh() }
    this.main = this.kendali.aktif = main
    this.penanda.forEach((p, i) => { p.grup.visible = i <= selesai; p.cincin.visible = i === selesai })
    if (!this.kegiatan && !this.bekas.length) this.setelIsi()
    if (selesai > this.namaDari) this.tertulis = { mau: 1, kini: 1 }
    else if (!this.kegiatan && !this.bekas.length) this.tertulis = { mau: 0, kini: 0 }
  }

  /** Waktu langit yang dituju. Selama kisahnya diceritakan langit hanya boleh makin terang: malam baru turun setelah kisahnya selesai. */
  private waktuKini() {
    const kini = waktuLangit(this.selesai)
    return this.beres > this.selesai ? Math.max(kini, waktuLangit(this.beres)) : kini
  }
  /** Arah dari analog di layar. null = dilepas, dan untanya berhenti. */
  geserTuas(a: Titik | null) {
    this.tuas = a
    this.disentuh()
    if (a && (a.x || a.y)) return
    this.sasaran = null
    this.tuasHenti = this.tuasBalik = false
    // Jempol yang baru menyentuh tengah analog belum berarti berhenti, jadi larinya tidak dibatalkan.
    if (!a) this.aturSikap({ lari: false })
  }
  /** Yang bisa dilakukan unta lewat tombol di seberang analog. */
  aksi(a: AksiUnta) {
    if (!this.main || this.kegiatan || this.tunggu) return
    this.disentuh()
    this.pernah = true
    if (a !== 'lari' && this.laju < 0.6 && !this.samping.ya) this.kesamping()
    if (a === 'duduk') { this.sasaran = null; this.unta.henti(); this.aturSikap({ duduk: !this.unta.duduk, lari: false }) }
    else if (a === 'lari') this.aturSikap({ lari: !this.lari })
    else if (a === 'elus') this.unta.elus(this.samping.ya ? this.samping.arah : Math.sign(Math.sin(this.sudutKamera - this.hadap)) || 1)
    // Unta merumput sambil berdiri diam atau duduk, tidak sambil berjalan.
    else if (this.laju < 0.6) this.unta.rumput()
  }
  private aturSikap({ duduk = this.unta.duduk, lari = this.lari }: Partial<Sikap>) {
    if (duduk === this.unta.duduk && lari === this.lari) return
    this.unta.duduk = duduk
    this.lari = lari
    this.opsi.onSikap({ duduk, lari })
  }
  private kesamping() {
    const nilai = [1, -1].map((s) => {
      const a = this.sudutKamera + s * 1.05, x = this.pos.x + Math.sin(a) * 6.5, z = this.pos.z + Math.cos(a) * 6.5
      return tinggi(x, z) + terdekat(x, z).d * 0.3
    })
    this.samping.ya = true
    this.samping.arah = nilai[0] <= nilai[1] ? 1 : -1
  }
  /** Unta duduk dulu, baru `lalu` dijalankan. menepi = sekalian pindah ke tempat yang tidak menghalangi kisahnya. */
  dudukDulu(lalu: () => void, menepi = false) {
    this.sasaran = null
    this.unta.henti()
    if (menepi) this.menepi()
    this.tunggu = { lalu, sejak: this.jam }
  }
  /** Gambar lebih sederhana untuk menghemat baterai. Kalau dimatikan, ketajamannya dicoba lagi dari awal. */
  aturHemat(ya: boolean) {
    if (ya === this.hemat) return
    this.hemat = ya
    this.rasio = ya ? Math.min(1, this.rasioPenuh) : this.rasioPenuh
    this.langit.surya.castShadow = !ya
    this.lambat = 16
    this.ukur()
  }

  /** Mengembalikan isi bab ke keadaan yang sesuai dengan kemajuan. */
  private setelIsi() {
    const n = Math.max(this.selesai, this.beres)
    this.kemah?.setel(n > 4)
    this.kampung?.setel()
    this.padang?.setel(n)
    this.makkah?.setel(n)
  }

  /** Meletakkan unta di jalur, menghadap pos berikutnya. */
  pindahKe(u: number) {
    const p = diJalur(u), t = letakPos[this.selesai]
    this.pos.set(p.x, p.y, p.z)
    this.u = u
    this.laju = 0
    this.sasaran = this.tunggu = null
    this.unta.tegakkan()
    this.lari = false
    this.opsi.onSikap({ duduk: false, lari: false })
    this.arah = t && t.u < u ? -1 : 1
    this.hadap = Math.atan2(p.ax * this.arah, p.az * this.arah)
    this.arahKamera(1)
  }
  mulaiDari(selesai: number) {
    this.mulai = true
    this.beres = 0
    this.pandang = this.karya = null
    this.buangKegiatan(true)
    this.bekas.splice(0).forEach((g) => g.removeFromParent())
    this.atur(selesai, true)
    this.waktu = this.target
    this.pindahKe(selesai ? Math.min(letakPos[selesai - 1].u, 0.985) : 0)
    this.lihatDari.copy(this.kamera.position)
  }

  /** Kembali ke layar judul, misalnya untuk memilih bab lain. */
  keJudul() {
    this.mulai = false
    this.tunggu = null
    this.beres = 0
    this.pandang = this.karya = null
    this.aturDekat(false)
    this.buangKegiatan(true)
    this.bekas.splice(0).forEach((g) => g.removeFromParent())
    this.atur(this.selesai, false)
    this.setelIsi()
    this.opsi.onTangan(null)
    this.angkat = 0
    this.kamera.fov = this.lensa()
    this.pasangLensa()
  }

  mulaiKegiatan(jenis: JenisKegiatan, tingkat: Tingkat) {
    this.buangKegiatan(true)
    this.karya = null
    // Kegiatan yang diulang sebelum kuisnya dijawab dimulai lagi dari awal.
    if (this.beres > this.selesai) { this.beres = 0; this.setelIsi(); this.target = waktuLangit(this.selesai) }
    this.jenis = jenis
    this.sasaran = null
    this.pernah = false
    this.disentuh()
    const { opsi } = this
    this.kegiatan = buatKegiatan[jenis]({
      tingkat, tegak: this.kamera.aspect < 0.8, unta: this.unta, kemah: this.kemah, kampung: this.kampung, padang: this.padang, makkah: this.makkah,
      lapor: {
        maju: opsi.onMaju, ucap: opsi.onUcap,
        bunyi: (b) => { this.angin.ketuk(b); if (b !== 'gosok') getar(b === 'keliru' ? [18, 50, 18] : b === 'selesai' ? 45 : 14) },
        waktu: (t) => { this.waktu = t * 0.6 },
        nama: () => { this.tertulis.mau = 1 },
        selesai: () => opsi.onKegiatanSelesai(),
      },
    })
    this.adegan.add(this.kegiatan.grup)
  }
  akhiriKegiatan(tuntas: boolean) {
    this.tunggu = null
    const menetap = tuntas && !!this.kegiatan?.menetap, k = this.kegiatan
    if (tuntas && k) { const b = k.kenang?.() ?? k.bingkai(); this.karya = { ...b, pusat: b.pusat.clone(), dari: b.dari.clone() } }
    this.buangKegiatan(!menetap)
    // Langitnya ikut maju. Kalau tidak, fajar yang baru diterbitkan pemain kembali menjadi malam selama kisahnya diceritakan.
    if (tuntas) { this.beres = this.selesai + 1; this.target = this.waktuKini() }
    if (tuntas && !menetap && !this.bekas.length) this.setelIsi()
    if (!tuntas) { this.setelIsi(); if (this.selesai <= this.namaDari) this.tertulis = { mau: 0, kini: 0 } }
    this.arahKamera(1, true)
  }
  private buangKegiatan(bersih: boolean) {
    const g = this.kegiatan?.grup
    this.kegiatan?.buang?.()
    this.kegiatan = null
    if (!g) return
    if (bersih) g.removeFromParent()
    else this.bekas.push(g)
  }

  private aturDekat(d: boolean) { if (d !== this.dekat) this.opsi.onDekat((this.dekat = d)) }
  private disentuh() { this.sepi = 0; this.ingat = 0 }

  private ukur() {
    const l = this.kanvas.clientWidth || 1, t = this.kanvas.clientHeight || 1
    this.ukuran = { l, t }
    this.render.setPixelRatio(this.rasio)
    this.render.setSize(l, t, false)
    this.kamera.aspect = l / t
    this.kamera.fov = this.lensa()
    this.pasangLensa()
  }
  /** Layar tegak butuh sudut lebih lebar saat berjalan. Saat kegiatan sudutnya kecil, supaya barang di tepi tidak tampak melar. */
  private lensa() { return this.kamera.aspect >= 1 ? 50 : this.kegiatan || this.pandang ? 56 : 70 }
  /** HP yang direbahkan: tombol di atas dan teks di bawah memakan banyak tinggi layar. */
  private pendek() { return this.kamera.aspect > 1 && this.ukuran.t < 500 }
  private ukuran = { l: 1, t: 1 }

  private bidik(x: number, y: number) {
    const k = this.kanvas.getBoundingClientRect()
    this.sinar.setFromCamera(new T.Vector2(((x - k.left) / k.width) * 2 - 1, 1 - ((y - k.top) / k.height) * 2), this.kamera)
    return this.sinar.ray
  }
  /** Mencari titik tanah yang ditunjuk, lalu menyuruh unta ke titik jalur terdekatnya. Titik di belakang unta memutar pandangan. */
  private tunjuk(x: number, y: number) {
    const s = this.bidik(x, y), v = this.v
    let d = 2
    for (; d < 90; d += Math.max(0.35, d * 0.03)) { s.at(d, v); if (v.y < tinggi(v.x, v.z)) break }
    const n = terdekat(v.x, v.z), jauh = 34 / PANJANG
    // Di lereng, lingkar jalur yang lain bisa tampak dekat. Sasaran dibatasi supaya unta tidak memutar jauh.
    const u = jepit(n.u, this.u - jauh, this.u + jauh)
    const p = diJalur(u), sisi = Math.abs(u - n.u) > 1e-6 ? 0 : sisiJalur(v, p), kitab = letakPos[this.selesai]
    this.pernah = true
    // Unta sudah berdiri di depan kitabnya, jadi tidak perlu berjalan lebih dekat lagi.
    if (this.dekat && kitab && Math.hypot(v.x - kitab.x, v.z - kitab.z) < 2.4) return
    if ((u - this.u) * this.arah * PANJANG < -2.5) {
      const jari = this.kendali.tahan
      // Ketukan beruntun atau jari yang masih menahan tidak membalik pandangan dua kali. Unta terus maju ke arah barunya.
      if (this.jam - this.balikSejak < 1.4 || (jari && jari === this.jariBalik)) return void (this.sasaran = { u: jepit(this.u + (this.arah * 8) / PANJANG, 0, 1), sisi: 0 })
      this.balik()
    }
    this.sasaran = { u, sisi: jepit(sisi, -p.lebar * 0.75, p.lebar * 0.75) }
  }
  private balik() {
    this.arah = -this.arah
    this.balikSejak = this.jam
    this.jariBalik = this.kendali.tahan
  }

  /** Analog menentukan arah dan kecepatan unta selama dipegang. Mengembalikan pengali kecepatannya. */
  private ikutTuas({ x, y }: Titik) {
    this.disentuh()
    const kuat = Math.hypot(x, y)
    if (!kuat || this.tuasHenti) { this.sasaran = null; return 1 }
    this.pernah = true
    // Menarik ke bawah memutar pandangan sekali. Selama masih ditarik, untanya maju ke arah barunya.
    if (y < -0.5 && -y > Math.abs(x)) { if (!this.tuasBalik) this.balik(); this.tuasBalik = true } else if (y > -0.2) this.tuasBalik = false
    const p = diJalur(this.u), maju = this.tuasBalik ? -y : Math.max(0, y), t = letakPos[this.selesai], sisa = t ? (t.u - this.u) * this.arah * PANJANG : 0
    // Kitabnya ada di sisi jalan. Di dekatnya unta dibelokkan pelan-pelan ke sana, jadi anak cukup mendorong lurus ke depan.
    const tuju = !this.dekat && maju > 0.3 && Math.abs(x) < 0.6 && sisa > 0 && sisa < 11
    const sisi = tuju ? sisiJalur(t, diJalur(t.u)) : sisiJalur(this.pos, p) + x * this.arah * 4
    this.sasaran = { u: jepit(this.u + (maju * this.arah * 4.9) / PANJANG, 0, 1), sisi: jepit(sisi, -p.lebar * 0.75, p.lebar * 0.75) }
    return 0.35 + 0.65 * Math.min(1, kuat)
  }
  private jalan(dt: number) {
    const k = this.kendali.arah(), p = diJalur(this.u), jari = this.tuas ? null : this.kendali.tahan
    // Jari yang ditahan terus memandu unta, walaupun tidak bergeser.
    if (jari && this.hitung % 6 === 0) { this.disentuh(); this.tunjuk(jari.x, jari.y) }
    // Panah bawah juga memutar pandangan, sekali setiap ditekan.
    if (k.y < 0 && !this.tombolBalik) this.balik()
    this.tombolBalik = k.y < 0
    if (k.x || k.y) {
      this.pernah = true
      this.disentuh()
      this.sasaran = { u: jepit(this.u + (Math.abs(k.y) * this.arah * 5) / PANJANG, 0, 1), sisi: jepit(sisiJalur(this.pos, p) + k.x * this.arah * 4, -p.lebar * 0.75, p.lebar * 0.75) }
    }
    const kuat = this.tuas ? this.ikutTuas(this.tuas) : 1, pos = letakPos[this.selesai]
    let mau = 0
    // Unta yang duduk berdiri dulu, baru berjalan.
    if (this.sasaran) { this.aturSikap({ duduk: false }); this.unta.henti() }
    if (this.sasaran && this.unta.turun < 0.06) {
      const s = this.sasaran, beda = (s.u - this.u) * PANJANG, akhir = Math.abs(beda) < 5
      const t = akhir ? diSamping(s.u, s.sisi) : diSamping(this.u + (Math.sign(beda) * 5) / PANJANG, s.sisi * 0.6)
      const dx = t.x - this.pos.x, dz = t.z - this.pos.z, d = Math.hypot(dx, dz)
      if (akhir && d < 0.6) { this.sasaran = null; if (!k.x && !k.y) this.aturSikap({ lari: false }) }
      else {
        // Perjalanan turun gunung sengaja lebih cepat, karena tidak ada pos di lereng.
        mau = LAJU * (mendaki(this.u) > 0.5 && this.arah < 0 ? 1.7 : 1) * this.cepat * kuat * (this.lari ? 1.6 : 1) * (akhir ? Math.min(1, 0.35 + d / 3) : 1)
        this.hadap = putarDekat(this.hadap, Math.atan2(dx, dz), 1 - Math.exp(-dt * 7))
        const maju = Math.min(d, this.laju * dt)
        this.pos.x += (dx / d) * maju
        this.pos.z += (dz / d) * maju
      }
    }
    this.laju = campur(this.laju, mau, 1 - Math.exp(-dt * 6))
    this.rintang(dt)
    const b = batasi(this.pos.x, this.pos.z)
    this.pos.x = b.x
    this.pos.z = b.z
    this.u = b.u
    if (pos) {
      const lurus = Math.hypot(pos.x - this.pos.x, pos.z - this.pos.z)
      if (lurus < SAMPAI) {
        // Hanya dihentikan sekali saat sampai, supaya pemain yang memilih "Nanti dulu" bisa berjalan pergi.
        if (!this.dekat) { this.sasaran = null; this.tuasHenti = !!this.tuas; this.aturSikap({ lari: false }); getar(30) }
        this.aturDekat(true)
      } else if (lurus > SAMPAI + 1.5) this.aturDekat(false)
    } else this.aturDekat(false)
  }
  /** Unta mengitari rehal, perkemahan, dan rumah, tidak menembusnya. */
  private rintang(dt: number) {
    const dorong = (x: number, z: number, r: number) => {
      const dx = this.pos.x - x, dz = this.pos.z - z, d = Math.hypot(dx, dz) || 0.01
      if (d >= r) return
      const nx = dx / d, nz = dz / d, sx = Math.sin(this.hadap), sz = Math.cos(this.hadap), geser = Math.sign(nx * sz - nz * sx) || 1
      this.pos.x = x + nx * r + sz * geser * this.laju * dt * 0.8
      this.pos.z = z + nz * r - sx * geser * this.laju * dt * 0.8
    }
    for (let i = 0; i <= this.selesai && i < letakPos.length; i++) dorong(letakPos[i].x, letakPos[i].z, 1.7)
    for (const l of lapang) dorong(l.x, l.z, l.jari)
  }
  /** Unta berjalan sendiri ke tempat menunggu selama kegiatan dan kisah. */
  private parkir(dt: number) {
    const p = this.kegiatan ? this.kegiatan.parkir : this.tepi, k = 1 - Math.exp(-dt * 6)
    const dx = p ? p.x - this.pos.x : 0, dz = p ? p.z - this.pos.z : 0, d = Math.hypot(dx, dz)
    // Unta yang sudah duduk tidak bangun hanya untuk bergeser sedikit.
    const pergi = d > (this.unta.turun > 0.3 ? 0.8 : 0.15), berdiri = this.unta.turun < 0.06
    this.laju = campur(this.laju, pergi && berdiri ? Math.min(this.tunggu ? 8.5 : 6, 1 + d * 2) : 0, k)
    if (!berdiri || !p) return this.aturSikap({ duduk: !pergi })
    if (pergi) {
      const maju = Math.min(d, this.laju * dt)
      this.pos.x += (dx / d) * maju
      this.pos.z += (dz / d) * maju
    }
    const beda = d > 0.7 ? Math.atan2(dx, dz) : p.arah
    this.hadap = putarDekat(this.hadap, beda, k)
    if (!pergi && Math.cos(beda - this.hadap) > 0.99) this.aturSikap({ duduk: true })
    this.u = terdekat(this.pos.x, this.pos.z).u
  }

  private pandu() {
    const t = letakPos[this.selesai]
    if (!t) return
    const lurus = Math.hypot(t.x - this.pos.x, t.z - this.pos.z), jarak = Math.abs(t.u - this.u) * PANJANG
    const arah = jarak < 10 ? t : diJalur(this.u + (Math.sign(t.u - this.u) * 8) / PANJANG)
    const lihat = Math.atan2(this.lihatKe.x - this.lihatDari.x, this.lihatKe.z - this.lihatDari.z)
    const sudut = Math.atan2(arah.x - this.pos.x, arah.z - this.pos.z) - lihat
    this.opsi.onPandu({ sudut: Math.atan2(Math.sin(sudut), Math.cos(sudut)), jarak: Math.max(jarak, lurus) })
  }

  /** Kamera mengikuti dari belakang menurut lengkung jalur. langsung = tanpa peralihan. */
  private arahKamera(k: number, lembut = false) {
    const tegak = this.kamera.aspect < 0.8, jauh = tegak ? 11 : 9
    const sisa = this.arah > 0 ? jauh : Math.min(jauh, Math.max(1, (1 - this.u) * PANJANG - 3))
    // Di lembah yang lebar, kamera ikut bergeser ke sisi unta supaya untanya tidak terdorong ke tepi layar.
    const gunung = mendaki(this.u), p = diJalur(this.u), sisi = sisiJalur(this.pos, p) * 0.7 * (1 - gunung)
    const uq = this.u - (this.arah * sisa) / PANJANG, q = diJalur(uq), v = this.v.set(q.x - q.az * sisi, 0, q.z + q.ax * sisi)
    if (uq < 0) { v.x += q.ax * uq * PANJANG; v.z += q.az * uq * PANJANG }
    // Di lereng, kamera digeser ke sisi luar supaya tidak terhalang tebing.
    const r = Math.hypot(v.x, v.z), luar = gunung * (3.2 + (jauh - sisa) * 1.05)
    v.x += (v.x / r) * luar - this.pos.x
    v.z += (v.z / r) * luar - this.pos.z
    const s = this.samping
    if (this.sasaran || !this.unta.sibuk) s.ya = false
    s.kini = campur(s.kini, s.ya ? s.arah : 0, k)
    const w = Math.abs(s.kini)
    this.sudutKamera = putarDekat(this.sudutKamera, Math.atan2(v.x, v.z) + s.kini * 1.05, k)
    this.jarakKamera = campur(this.jarakKamera, Math.hypot(v.x, v.z) * (1 - 0.32 * w), k)
    const x = this.pos.x + Math.sin(this.sudutKamera) * this.jarakKamera, z = this.pos.z + Math.cos(this.sudutKamera) * this.jarakKamera
    let naik = Math.max((tegak ? 5.2 : 4.1) * (1 - 0.35 * w), tinggi(x, z) + 1.5 - this.pos.y)
    for (const t of [0.3, 0.55, 0.8]) {
      const h = tinggi(campur(this.pos.x, x, t), campur(this.pos.z, z, t)) + 0.5 - this.pos.y - 1.6
      if (h > 0) naik = Math.max(naik, 1.6 + h / t)
    }
    this.naikKamera = campur(this.naikKamera, naik, k)
    this.lihatDari.set(x, this.pos.y + this.naikKamera, z)
    const m = diJalur(this.u + (this.arah * 4) / PANJANG)
    const depan = 0.75 * (1 - 0.8 * w)
    this.v.set(campur(this.pos.x, m.x - m.az * sisi, depan), campur(this.pos.y, m.y, depan) + campur(tegak ? 1.2 : 1.7, 0.8, w), campur(this.pos.z, m.z + m.ax * sisi, depan))
    this.lihatKe.lerp(this.v, k)
    if (k === 1 && !lembut) this.pasangKamera(1)
  }
  private pasangKamera(k: number) {
    this.kamera.position.lerp(this.lihatDari, k)
    this.arahPandang.lerp(this.lihatKe, k)
    this.kamera.lookAt(this.arahPandang)
  }
  private arahPandang = new T.Vector3()

  /** Menempatkan kamera supaya bingkainya muat di layar. */
  private bingkaikan(b: Bingkai, dari: T.Vector3, ke: T.Vector3, rapat = 1) {
    const f = (this.lensa() * Math.PI) / 360, datar = Math.atan(Math.tan(f) * this.kamera.aspect)
    const jarak = Math.max(b.lebar / 2 / Math.tan(datar), b.tinggi / 2 / Math.tan(f)) * rapat
    ke.copy(b.pusat)
    dari.copy(b.pusat).addScaledVector(this.v.copy(b.dari).normalize(), this.pendek() ? jarak * 1.22 : jarak)
    dari.y = Math.max(dari.y, tinggi(dari.x, dari.z) + 1.3)
  }

  /**
   * Mengarahkan kamera ke sebuah pemandangan selama kisah diceritakan. null = kembali mengikuti unta.
   * ke = berapa kali pemandangan yang sama sudah berturut-turut, supaya kameranya mendekat sedikit demi sedikit.
   */
  sorot(jenis: Adegan | null, ke = 0) {
    if (!jenis) {
      if (!this.pandang) return
      this.pandang = this.tepi = this.sudutKitab = null
      this.arahKamera(1, true)
      return this.potong(this.lihatDari)
    }
    this.sasaran = null
    const baru = !this.pandang
    this.pandang = { jenis, ke, dari: new T.Vector3(), lihat: new T.Vector3() }
    if (baru) this.menepi()
    this.hitungPandang()
    this.potong(this.pandang.dari)
  }
  /** Selama kisah, unta menepi di jalur: tidak di depan kitab, tidak di atas hasil kegiatan, dan kalau bisa di luar gambar. */
  private menepi() {
    const p = letakPos[Math.min(this.selesai, letakPos.length - 1)], k = this.karya?.pusat, dari = new T.Vector3(), lihat = new T.Vector3()
    if (this.karya) this.bingkaikan(this.karya, dari, lihat)
    const jarak = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z)
    const nilai = (t: { x: number; z: number }) => {
      const tengah = [0.25, 0.5, 0.75, 1].map((n) => ({ x: campur(this.pos.x, t.x, n), z: campur(this.pos.z, t.z, n) }))
      const injak = tengah.some((m) => (k && jarak(m, k) < 2.4) || jarak(m, p) < 1.8)
      return jarak(t, this.pos) + (jarak(t, p) < 4.7 ? 90 : 0) + (injak ? 40 : 0) + (this.karya && this.untaMasuk(dari, lihat, t) ? 30 : 0)
    }
    if (nilai(this.pos) === 0) return
    // Pelataran gua sempit, jadi untanya selalu menunggu di mulut gua, di tempat yang sama dengan saat dunia hening.
    const t = p.u === 1 ? diSamping(0.97, 2.2) : [4.9, 7, 9.5, 12].flatMap((n) => [-n, n]).map((n) => diSamping(p.u + n / PANJANG, 0)).reduce((a, b) => (nilai(b) < nilai(a) ? b : a))
    this.tepi = { ...t, arah: Math.atan2(p.x - t.x, p.z - t.z) }
  }
  /** Benar kalau unta pemain masuk ke gambar. Unta itu milik pemain, jadi tidak ikut tersorot saat kisahnya menyebut perjalanan atau unta orang lain. */
  private untaMasuk(dari: T.Vector3, lihat: T.Vector3, u: { x: number; z: number } = this.tepi ?? this.pos) {
    const ux = u.x - dari.x, uz = u.z - dari.z, kx = lihat.x - dari.x, kz = lihat.z - dari.z
    const beda = Math.abs(Math.atan2(ux * kz - uz * kx, ux * kx + uz * kz))
    return beda < Math.atan(Math.tan((this.lensa() * Math.PI) / 360) * this.kamera.aspect) + Math.atan(1.8 / Math.max(0.5, Math.hypot(ux, uz)))
  }
  /** Letak unta di perkemahan, dalam ukuran dunia. */
  private untaKemah() {
    if (!this.kemah) return null
    const g = this.kemah.unta.grup, p = g.getWorldPosition(new T.Vector3()), d = g.getWorldDirection(new T.Vector3())
    return { x: p.x, z: p.z, hadap: Math.atan2(d.x, d.z) }
  }
  private bingkaiKitab(p: { x: number; y: number; z: number }, a: number): Bingkai { return { pusat: new T.Vector3(p.x, p.y + 1.5, p.z), dari: new T.Vector3(Math.sin(a), 0.24, Math.cos(a)), lebar: 3.9, tinggi: 4.3 } }
  /** Arah kamera ke kitab: untanya jauh dari tengah gambar, dan tidak ada barang yang menghalangi kitabnya. */
  private pilihSudut(p: { x: number; y: number; z: number; u: number }) {
    const j = diJalur(p.u), depan = Math.atan2(j.x - p.x, j.z - p.z), lain = this.untaKemah(), dari = new T.Vector3(), lihat = new T.Vector3(), kitab = new T.Vector3()
    // Cahaya pelita selalu menghadap kamera, jadi garis pandangnya perlu tahu kameranya.
    this.sinar.camera = this.kamera
    const benda = [...this.bekas, this.kemah?.grup, this.kampung?.grup, this.padang?.grup, this.makkah?.grup].filter((g) => !!g)
    const nilai = (geser: number) => {
      this.bingkaikan(this.bingkaiKitab(p, depan + geser), dari, lihat)
      const kx = p.x - dari.x, kz = p.z - dari.z, jauh = Math.hypot(kx, kz)
      const beda = (u: { x: number; z: number }) => { const ux = u.x - dari.x, uz = u.z - dari.z; return Math.abs(Math.atan2(ux * kz - uz * kx, ux * kx + uz * kz)) - Math.atan(1.7 / Math.max(0.5, Math.hypot(ux, uz))) }
      // Garis pandang ke kiri, tengah, dan kanan kitab, di dua ketinggian.
      const halang = [-0.7, 0, 0.7].some((s) => [0.5, 1.3].some((y) => {
        kitab.set(p.x - (kz / jauh) * s, p.y + y, p.z + (kx / jauh) * s).sub(dari)
        this.sinar.set(dari, this.v.copy(kitab).normalize())
        this.sinar.far = kitab.length() - 0.9
        return this.sinar.intersectObjects(benda, true).length > 0
      }))
      this.sinar.far = Infinity
      // Unta di perkemahan boleh terlihat, asalkan tidak bertumpuk dengan nama di atas kitab.
      return Math.min(beda(this.tepi ?? this.pos), 0.75, lain ? beda(lain) + 0.25 : 9) - Math.abs(geser) * 0.12 - (halang ? 2 : 0)
    }
    return depan + [0.4, -0.4, 0.8, -0.8, 1.15, -1.15].map((g) => [g, nilai(g)]).reduce((a, b) => (b[1] > a[1] + 0.01 ? b : a))[0]
  }
  /** Perpindahan yang jauh langsung dipotong, seperti di film. Kamera yang melesat jauh membuat pusing dan bisa menembus bukit. */
  private potong(ke: T.Vector3) {
    if (!this.tenang.matches && this.kamera.position.distanceTo(ke) < 20) return
    if (this.pandang) { this.lihatDari.copy(this.pandang.dari); this.lihatKe.copy(this.pandang.lihat) }
    this.pasangKamera(1)
  }
  private hitungPandang() {
    const { jenis, ke, dari, lihat } = this.pandang!, p = letakPos[Math.min(this.selesai, letakPos.length - 1)], rapat = 1 - 0.06 * ke
    const tanah = (jeda: number) => { dari.y = Math.max(dari.y, tinggi(dari.x, dari.z) + jeda) }
    if (jenis === 'karya' && this.karya) return this.bingkaikan(this.karya, dari, lihat, rapat)
    if (jenis === 'kampung') {
      // Rumah-rumah yang paling dekat, dilihat dari arah jalan.
      const l = letakRumah().reduce((a, b) => (Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(b.x - p.x, b.z - p.z) ? a : b)), q = terdekat(l.x, l.z), d = Math.hypot(q.x - l.x, q.z - l.z) || 1
      lihat.set(l.x, tinggi(l.x, l.z) + 1.6, l.z)
      dari.set(l.x + ((q.x - l.x) / d) * 21, lihat.y + 5.5, l.z + ((q.z - l.z) / d) * 21)
      return tanah(3)
    }
    if (jenis === 'gunung') {
      const g = letakPos.find((t) => t.u === 1) ?? p, r = Math.hypot(p.x, p.z) || 1
      lihat.set(g.x * 0.6, g.y * 0.62, g.z * 0.6)
      for (const m of [12, 8, 4, 0, -4]) {
        dari.set(p.x + (p.x / r) * m, p.y + 3.6, p.z + (p.z / r) * m)
        tanah(2)
        if (!this.untaMasuk(dari, lihat)) return
      }
      return
    }
    if (jenis === 'lembah') {
      // Dari atas kitab, memandang ke sisa jalan yang paling panjang.
      const arah = p.u < 0.5 && !this.kemah ? 1 : -1, m = diJalur(p.u + (arah * 34) / PANJANG)
      lihat.set(m.x, m.y + 1.5, m.z)
      for (const n of [-9, -4, 0, 4, 8]) {
        const q = diJalur(p.u + (arah * n) / PANJANG)
        dari.set(q.x, q.y + 6.5, q.z)
        tanah(3)
        if (!this.untaMasuk(dari, lihat)) return
      }
      return
    }
    // Kitab dilihat dari sisi jalan. Di dalam gua, kitabnya hanya terlihat utuh dari arah mulut gua.
    const a = (this.sudutKitab ??= p.u < 1 ? this.pilihSudut(p) : this.karya ? Math.atan2(this.karya.dari.x, this.karya.dari.z) : Math.atan2(p.x, p.z))
    this.bingkaikan(this.bingkaiKitab(p, a), dari, lihat, rapat)
  }

  /** Selama kegiatan, gambar digeser ke atas supaya barangnya tidak tertutup teks di bawah layar. */
  private angkatGambar(dt: number) {
    const mau = this.pandang ? (this.pendek() ? 0.16 : 0.13) : !this.kegiatan ? 0 : this.pendek() ? 0.03 : 0.09, lensa = this.lensa(), k = 1 - Math.exp(-dt * 3)
    if (Math.abs(mau - this.angkat) < 0.001 && Math.abs(lensa - this.kamera.fov) < 0.05) return
    this.angkat = campur(this.angkat, mau, k)
    this.kamera.fov = campur(this.kamera.fov, lensa, k)
    this.pasangLensa()
  }
  private pasangLensa() {
    const { l, t } = this.ukuran
    this.kamera.setViewOffset(l, t, 0, this.angkat * t, l, t)
  }
  private angkat = 0

  private keLayar(p: T.Vector3) {
    const v = this.v.copy(p).project(this.kamera), k = this.kanvas.getBoundingClientRect()
    return { x: k.left + ((v.x + 1) / 2) * k.width, y: k.top + ((1 - v.y) / 2) * k.height, tampak: v.z < 1 }
  }
  /** Titik awal dan akhir sentuhan yang benar, dalam piksel. Dipakai petunjuk tangan dan uji otomatis. */
  petunjuk() {
    if (this.tunggu) return null
    const k = this.kanvas.getBoundingClientRect()
    if (!this.kegiatan) {
      const t = letakPos[this.selesai]
      if (!t) return null
      if (Math.hypot(t.x - this.pos.x, t.z - this.pos.z) < 13) return { dari: this.keLayar(new T.Vector3(t.x, t.y + 0.5, t.z)), ke: undefined }
      // Titik di depan unta, agak ke samping supaya tidak tertutup badannya.
      let dari = { x: 0, y: 0, tampak: false }
      for (const [m, sisi] of [[15, 1.9], [15, -1.9], [9, 1.9], [9, -1.9], [5, 1.5], [5, -1.5], [3, 0]]) {
        const u = this.u + (Math.sign(t.u - this.u) * m) / PANJANG, p = diSamping(u, sisi)
        dari = this.keLayar(new T.Vector3(p.x, tinggi(p.x, p.z) + 0.1, p.z))
        if (dari.x > k.left + 50 && dari.x < k.right - 70 && dari.y > k.top + 90 && dari.y < k.bottom - 60) break
      }
      dari.tampak &&= dari.x > k.left && dari.x < k.right && dari.y > k.top + 60 && dari.y < k.bottom
      return { dari, ke: undefined }
    }
    const i = this.kegiatan.isyarat()
    if (!i) return null
    if (i === 'geser-atas') return { dari: { x: k.left + k.width / 2, y: k.top + k.height * 0.7, tampak: true }, ke: { x: k.left + k.width / 2, y: k.top + k.height * 0.38, tampak: true } }
    return { dari: this.keLayar(i.dari), ke: i.ke && this.keLayar(i.ke) }
  }
  private tangan(dt: number) {
    this.sepi += dt
    this.senyap = sedangBicara() ? 0 : this.senyap + dt
    const mulai = this.pernah || (this.kegiatan && this.sepi > 30) ? 7 : 1.6
    const t0 = letakPos[this.selesai], diam = this.main && this.sepi > mulai && this.laju < 0.3
    const tuntun = this.main && !this.kegiatan && !this.tunggu && t0 ? this.opsi.tuntun(this.dekat, !this.dekat && (t0.u - this.u) * this.arah < 0) : null
    const p = diam ? tuntun ?? this.petunjuk() : null
    if (!p || ('tampak' in p.dari && !p.dari.tampak)) return this.opsi.onTangan(null)
    const t = this.tenang.matches ? 0 : ((this.sepi - mulai) % 2.4) / 2.4, g = halus(0.2, 0.8, t)
    const ke = p.ke ?? p.dari
    this.opsi.onTangan({ x: campur(p.dari.x, ke.x, g), y: campur(p.dari.y, ke.y, g), tekan: p.ke ? t > 0.12 && t < 0.86 : t % 0.5 > 0.25 })
    // Petunjuk suara menunggu narator selesai, lalu memberi jeda sebentar.
    if (this.sepi > 7.5 + this.ingat * 14 && this.senyap > 2.5 && this.ingat < 2) {
      this.ingat++
      const id = this.kegiatan ? this.kegiatan.bantu : tuntun ? tuntun.ucap : '02-ayo-jalan'
      if (id) this.opsi.onUcap(id)
    }
  }

  private gambar(ms: number) {
    // Layar 60 Hz melewati satu dari dua gambar.
    if (this.hemat && ms - this.lalu < 30) return
    const dt = Math.min((ms - this.lalu) / 1000, 0.1)
    this.sesuaikan(ms - this.lalu)
    this.lalu = ms
    this.jam += dt
    // Setelah layar diputar, sebagian HP terlambat memberi ukuran yang benar. Karena itu ukurannya juga dicek berkala.
    if (this.hitung % 20 === 0 && (this.kanvas.clientWidth !== this.ukuran.l || this.kanvas.clientHeight !== this.ukuran.t)) this.ukur()
    // Selama kegiatan fajar, langitnya diatur oleh jari pemain.
    if (!(this.kegiatan && this.jenis === 'fajar')) this.waktu += (this.target - this.waktu) * (1 - Math.exp(-dt * 0.7))
    if (this.tunggu) {
      // Berhenti sejenak selama menu terbuka. Batas waktunya hanya untuk berjaga-jaga.
      if (this.main) {
        this.parkir(dt)
        if (this.unta.turun > 0.6 || this.jam - this.tunggu.sejak > 6) { const { lalu } = this.tunggu; this.tunggu = null; lalu() }
      }
    } else if (this.kegiatan) {
      // Kegiatan berhenti sejenak selama menu terbuka.
      if (this.main) this.kegiatan.perbarui(dt, this.jam)
      this.parkir(dt)
    } else if (this.pandang) this.parkir(dt)
    else if (this.main) this.jalan(dt)
    else this.laju = 0
    this.pos.y = campur(this.pos.y, tinggi(this.pos.x, this.pos.z), 1 - Math.exp(-dt * 12))
    this.unta.grup.position.copy(this.pos)
    this.unta.grup.rotation.y = this.hadap
    const { turun } = this.unta, sx = Math.sin(this.hadap) * 0.7, sz = Math.cos(this.hadap) * 0.7
    const miring = turun ? Math.atan((tinggi(this.pos.x + sx, this.pos.z + sz) - tinggi(this.pos.x - sx, this.pos.z - sz)) / 1.4) : 0
    // Bangunnya sedikit lebih cepat kalau pemain sudah ingin berjalan, atau kalau untanya harus menyingkir dari kisah.
    this.unta.gerak(dt, this.laju, this.jam, this.cepat * (this.pandang ? 1.8 : this.sasaran || this.tunggu ? 1.35 : 1), miring)
    this.kemah?.gerak(dt, this.jam)
    this.kampung?.gerak(this.jam, this.waktu)
    this.padang?.gerak(dt, this.jam, this.waktu)
    this.makkah?.gerak(this.jam, this.waktu)

    if (!this.mulai) {
      // Layar judul: kamera bergeser pelan sambil memandang tempat bab ini.
      const a = this.tenang.matches ? 0 : Math.sin(this.jam * 0.07) * 0.05, { dari, ke } = kameraJudul()
      this.kamera.position.set(Math.sin(a) * 150 + dari[0], dari[1], Math.cos(a) * dari[2])
      this.kamera.lookAt(...ke)
    } else {
      if (this.tunggu) {
        // Kameranya memandang unta dari arah kegiatannya nanti, jadi perpindahannya sekali jalan.
        const b = this.kegiatan?.bingkai(), a = this.sudutKamera + 0.5, dari = b ? b.dari.clone().normalize().setY(Math.max(0.3, Math.min(0.5, b.dari.y))) : new T.Vector3(Math.sin(a), 0.4, Math.cos(a))
        this.bingkaikan({ pusat: new T.Vector3(this.pos.x, this.pos.y + 0.9, this.pos.z), dari, lebar: 4.8, tinggi: 4.4 }, this.lihatDari, this.lihatKe)
      } else if (this.kegiatan) this.bingkaikan(this.kegiatan.bingkai(), this.lihatDari, this.lihatKe)
      else if (this.pandang) { this.hitungPandang(); this.lihatDari.copy(this.pandang.dari); this.lihatKe.copy(this.pandang.lihat) }
      else this.arahKamera(1 - Math.exp(-dt * 2.6))
      this.pasangKamera(1 - Math.exp(-dt * (this.kegiatan || this.tunggu ? 2.4 : this.pandang ? 1.7 : 7)))
      this.angkatGambar(dt)
      this.tangan(dt)
      if (this.hitung % 5 === 0) this.pandu()
    }
    this.langit.atur(jepit(this.waktu, 0, 1), this.mulai ? this.pos : this.kamera.position, this.kamera.position)

    const d = this.tenang.matches ? 0.5 : 0.5 + 0.5 * Math.sin(this.jam * 2.4), cincin = this.penanda[this.selesai]?.cincin
    if (cincin) {
      cincin.visible = !this.kegiatan && !this.pandang && !this.tunggu
      cincin.scale.setScalar(1 + d * 0.12)
      ;(cincin.material as T.MeshBasicMaterial).opacity = 0.95 - d * 0.35
    }
    this.gerakNama(dt)
    this.tujuan.visible = !!this.sasaran && !this.kegiatan && !this.tuas
    if (this.sasaran) {
      const t = diSamping(this.sasaran.u, this.sasaran.sisi)
      this.tujuan.position.set(t.x, tinggi(t.x, t.z) + 0.08, t.z)
      this.tujuan.scale.setScalar(0.8 + d * 0.3)
    }
    this.render.render(this.adegan, this.kamera)
  }

  /**
   * Tulisannya selalu menghadap pemain, dan ditulis pelan-pelan saat pertama kali muncul.
   * Unta milik pemain, jadi nama beliau ﷺ tidak boleh tampak di atasnya, walaupun hanya karena kebetulan segaris.
   */
  private gerakNama(dt: number) {
    const t = this.tertulis, k = this.kamera.position
    t.kini = this.tenang.matches ? t.mau : Math.min(t.mau, t.kini + dt / 2.4)
    this.nama.tulis(t.kini)
    const lain = this.untaKemah()
    this.tulisan.forEach((m, i) => {
      if (!m) return
      const p = this.penanda[i].grup, dx = p.position.x - k.x, dz = p.position.z - k.z
      // Selama kegiatan dan saat untanya bersiap duduk, tulisannya disembunyikan, kecuali di kegiatan yang memang menuliskannya. Selama kisah, hanya kitabnya sendiri yang bertuliskan nama.
      const tampil = this.tunggu ? false : this.kegiatan ? this.jenis === 'lentera' : (!this.pandang || (this.pandang.jenis === 'kitab' && i === this.selesai && !(lain && this.segarisUnta(dx, dz, lain, lain.hadap)))) && !this.segarisUnta(dx, dz)
      m.material.opacity = campur(m.material.opacity, tampil ? 1 : 0, 1 - Math.exp(-dt * 9))
      m.visible = t.kini > 0 && m.material.opacity > 0.02
      m.rotation.y = Math.atan2(-dx, -dz) - p.rotation.y
    })
  }

  /** Benar kalau tulisan di arah ini bertumpuk dengan unta di layar. */
  private segarisUnta(dx: number, dz: number, p: { x: number; z: number } = this.pos, hadap = this.hadap) {
    const ux = p.x - this.kamera.position.x, uz = p.z - this.kamera.position.z, unta = Math.hypot(ux, uz), nama = Math.hypot(dx, dz)
    const beda = Math.abs(Math.atan2(ux * dz - uz * dx, ux * dx + uz * dz))
    // Dari belakang unta terlihat sempit, dari samping panjang.
    const badan = campur(0.7, 1.8, Math.abs(Math.sin(hadap - Math.atan2(ux, uz))))
    // Ditambah sedikit jarak, supaya tulisannya sudah hilang sebelum bersentuhan.
    return beda < Math.atan(badan / unta) + Math.atan(LEBAR_NAMA / 2 / nama) + 0.09
  }

  /** Menurunkan ketajaman, lalu mematikan bayangan, kalau perangkat kewalahan. */
  private sesuaikan(ms: number) {
    if (++this.hitung < 60 || ms > 400 || this.hemat) return
    this.lambat = this.lambat * 0.96 + ms * 0.04
    if (this.hitung % 90 || this.lambat < 30) return
    if (this.rasio > 0.8) { this.rasio = Math.max(0.75, this.rasio * 0.8); this.ukur() } else this.langit.surya.castShadow = false
    this.lambat = 16
  }

  buang() {
    this.render.setAnimationLoop(null)
    this.amati.disconnect()
    this.kendali.buang()
    this.angin.buang()
    this.adegan.traverse((o) => {
      if (!(o instanceof T.Mesh || o instanceof T.Points)) return
      o.geometry.dispose()
      if (o instanceof T.SkinnedMesh) o.skeleton.dispose()
      ;[o.material].flat().forEach((m: T.Material) => { (m as T.MeshStandardMaterial).map?.dispose(); m.dispose() })
    })
    this.render.dispose()
    // Kanvasnya diganti baru saat bab berganti, jadi konteks yang lama dilepas supaya memorinya kembali.
    this.render.forceContextLoss()
  }
}
