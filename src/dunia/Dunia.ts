import * as T from 'three'
import { awalBabak, BAB, type NomorBab } from '../data/bab'
import type { IdLihat } from '../data/lihat'
import type { IdNarasi } from '../data/narasi'
import { DI_JALAN, type DiJalan } from '../data/perjalanan'
import { SINGGAH } from '../data/singgah'
import type { Adegan, GambarHalaman, JenisKegiatan } from '../data/skema'
import { getar } from '../layar'
import { sedangBicara } from '../narator'
import type { Tingkat } from '../toko'
import { campur, halus, jepit } from './acak'
import { lingkaran } from './barang'
import { buatBatu, buatCakrawala, buatGua, buatPenanda, buatRumput, buatTanah, buatTepiJalur, buatTumbuhan } from './bentang'
import { buatUnta } from './hewan'
import { buatPandanganHira } from './hira'
import { type Bingkai, buatKegiatan, type Kegiatan, type Maju } from './kegiatan'
import { buatKampung, type Kampung } from './kampung'
import { buatKemah, type Kemah } from './kemah'
import { type AksiUnta, Kendali } from './kendali'
import { buatHalus, type Halus } from './halus'
import { buatJejak, type Jejak } from './jejak'
import { buatLangit } from './langit'
import { buatNama, LEBAR as LEBAR_NAMA, TINGGI as TINGGI_NAMA } from './nama'
import { batasi, bebas, depanGua, diJalur, diSamping, kameraJudul, lapang, letakPos, letakSinggah, luar, mendaki, pakaiMedan, PANJANG, letakRumah, terdekat, tinggi, waktuLangit } from './medan'
import { type Alir, arahJalan, keluarKotak, Peta, SELA } from './peta'
import { buatHijrah, type Hijrah } from './hijrah'
import { buatIrama } from './irama'
import { buatPencatat } from './ukur'
import { buatMakkah, type Makkah } from './makkah'
import { buatPadang, type Padang } from './padang'
import { Angin } from './suara'
import type { Lihat, Tengara } from './tengara'
import { buatWarga, type Warga } from './warga'

type Titik = { x: number; y: number }
/** Letak unta. arah = ke mana ia menghadap; kosong = ke kitab. */
/** Bagian layar yang tidak tertutup judul dan kartu kisah, dalam piksel dari atas. */
export type Ruang = { atas: number; bawah: number }
type Letak = { x: number; z: number; arah?: number }
export type Pandu = { sudut: number; jarak: number }
type Opsi = {
  onDekat: (dekat: boolean) => void
  onPandu: (p: Pandu) => void
  /** Letak petunjuk tangan di layar, atau null kalau disembunyikan. */
  onTangan: (t: { x: number; y: number; tekan: boolean } | null) => void
  /** lalu = kalimat yang menyusul setelah kalimat pertamanya terdengar sampai habis. */ onUcap: (id: IdNarasi, lalu?: IdNarasi) => void
  /** Petunjuk berjalan kalau pemain memakai analog: letaknya di layar, dan kalimat naratornya. geser = arah analog yang benar. null = petunjuknya jalan di depan unta. */
  /** Untanya sampai di titik jalan yang punya kalimat narator. Mengembalikan false kalau belum bisa diucapkan sekarang. */
  onDiJalan: (t: DiJalan) => boolean
  tuntun: (dekat: boolean, geser: Titik) => { dari: Titik; ke?: Titik; ucap: IdNarasi | null } | null
  /** Titik tengah tombol "Sudah pas", untuk petunjuk tangan. */
  tombolPeriksa: () => Titik | null
  onMaju: (m: Maju) => void
  onKegiatanSelesai: () => void
  /** Sudah berapa hari sejak pemain menanam kurma di Bab 4. 0 = belum pernah, atau baru hari ini. */
  umurPohon: number
  /** Dipanggil saat unta diminta duduk, berdiri, atau berlari, supaya tombolnya ikut berganti. */
  onSikap: (s: Sikap) => void
  /** Dipanggil saat pemain menekan tombol V untuk berganti pandangan. */
  onPandangan: () => void
  /** Dipanggil saat pemain menekan tombol M untuk membuka peta. */
  onPeta: () => void
  /** Perangkatnya kewalahan, jadi gambar halusnya dimatikan sendiri. */
  onKewalahan: (ya: boolean) => void
  /** Orang di tepi jalan yang sekarang bisa disapa, atau null. */
  onDekatWarga: (i: number | null) => void
  /** Pemain mengetuk orangnya langsung. */
  onSapa: (i: number) => void
  /** Sesuatu yang bisa dilihat dari dekat, atau null. */
  onDekatLihat: (id: IdLihat | null) => void
}
export type Sikap = { duduk: boolean; lari: boolean }
/** Keempat sudut tulisan nama, dihitung dari titik tengahnya. */
const SUDUT_NAMA = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]] as const
const LAJU = 7
/** Unta yang membawa kantung air berjalan pelan, supaya ibu yang diantar bisa berjalan di depannya. */
const BERBEBAN = 0.3
const ATAS = new T.Vector3(0, 1, 0)
/** Pilihan sudut kamera untuk menyorot Ka'bah atau masjid, dari yang paling diutamakan. */
const SUDUT_TENGARA = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]
/** Ketukan di jalan yang jaraknya kurang dari ini dari kitab, diukur sepanjang jalan, dianggap menuju kitabnya. */
const SEJAJAR = 3.6
const SUDUT_KITAB = [0.4, -0.4, 0.8, -0.8, 1.15, -1.15]
/** Jarak unta dari rehal saat sampai. */
const SAMPAI = 3.6
/** Seberapa jauh sebuah tempat dari tengah jalur, dalam meter. Positif = kanan orang yang mendaki. */
const sisiJalur = (t: { x: number; z: number }, p: ReturnType<typeof diJalur>) => -(t.x - p.x) * p.az + (t.z - p.z) * p.ax
/** Dari punggung unta pandangannya sedikit menunduk, supaya kepala untanya terlihat di depan. */
const TUNDUK = -0.1
/** Selisih dua arah, antara -π dan π. */
const selisih = (dari: number, ke: number) => Math.atan2(Math.sin(ke - dari), Math.cos(ke - dari))
const putarDekat = (dari: number, ke: number, k: number) => dari + selisih(dari, ke) * k
/** Tujuan unta: u di jalur dan sisi dalam meter, atau titik bebas x dan z di babak yang punya pelataran. */
type Sasaran = { u: number; sisi: number; x?: number; z?: number }
const titikSasaran = (s: Sasaran) => (s.x === undefined ? diSamping(s.u, s.sisi) : { x: s.x, z: s.z! })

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
  private hira?: ReturnType<typeof buatPandanganHira>
  /** Kalimat narator yang terdengar di tengah jalan, dan yang sudah terdengar. */
  private diJalan: DiJalan[] = []
  private terucap = new Set<DiJalan>()
  /** Benar di babak pendakian ke Gua Hira. Di sana satu sisi jalannya lereng. */
  private gunung = false
  private padang?: Padang
  private kampung?: Kampung
  private makkah?: Makkah
  private hijrah?: Hijrah
  /** Ka'bah, gua, atau masjid di babak ini. */
  private get tengara(): Tengara | undefined { return this.hijrah?.tengara ?? this.makkah?.tengara ?? this.padang?.tengara }
  /** Yang bisa dilihat dari dekat di babak ini. */
  private get lihatan(): Partial<Record<IdLihat, Lihat>> { return this.hira?.lihat ?? this.tengara?.lihat ?? this.kampung?.lihat ?? this.padang?.lihat ?? this.makkah?.lihat ?? {} }
  /** Benar untuk pos yang kegiatannya dikerjakan di tempat lain, sebelum sampai di kitabnya. */
  private berSinggah: boolean[]
  /** Untanya sedang membawa barang yang harus diantar. pelan = muatannya berat, jadi jalannya pelan dan tidak bisa berlari. */
  private mengantar = false
  private pelan = false
  /** Lingkaran di tempat singgah, pengganti lingkaran di kitab. */
  private tanda = lingkaran(1)
  /** Tempat singgah yang dituju sekarang. Kosong kalau yang dituju sudah kitabnya. */
  private get singgah() { return this.berSinggah[this.selesai] && this.beres <= this.selesai ? letakSinggah[+this.mengantar] : undefined }
  /** Yang dituju pemain sekarang: kitab berikutnya, atau tempat singgah sebelum kitab itu. */
  private get tuju() { return this.singgah ?? letakPos[this.selesai] }
  /** Pos pertama di babak ini. Di dalam kelas ini nomor pos selalu dihitung dari awal babaknya. */
  private awal: number
  /** Untanya berjalan sendiri meninggalkan babak ini, sebelum layarnya berganti. */
  private pergi = false
  /** Orang-orang di jalan dan di sekitar rumah. */
  private warga: Warga
  private dekatWarga: number | null = null
  /** Orang yang baru saja diajak bicara. Ajakan salamnya baru muncul lagi setelah pemain pergi dan kembali. */
  private disapa: number | null = null
  /** Orang yang sedang diajak bicara, dan sudah sampai langkah berapa. */
  private obrolan: { i: number; langkah: number } | null = null
  private tujuan: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>
  private kendali: Kendali
  private kegiatan: Kegiatan | null = null
  private jenis: JenisKegiatan | null = null
  /** Kegiatan yang baru dituntaskan, selama hasilnya masih ada di dunia. */
  private hasil: Kegiatan | null = null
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
  private ruang: Ruang | null = null
  /** Di layar tegak yang kartunya tinggi: seberapa jauh kitabnya dimundurkan dan dinaikkan, supaya nama beliau ﷺ dan kitabnya muat di ruang yang tersisa. */
  private muatKitab() {
    const { l, t } = this.ukuran, r = this.ruang
    if (!r || this.kamera.aspect >= 0.8 || r.bawah > t * 0.625) return null
    // Dari kaki rehal sampai ujung atas nama tingginya 2,2 meter. Tengahnya 0,35 meter di atas titik yang dipandang kamera.
    const atas = r.atas + 8, bawah = r.bawah - 8, meter = l / 4.2, mundur = Math.max(1, (2.2 * meter) / Math.max(60, bawah - atas))
    return { mundur, naik: 0.5 - ((atas + bawah) / 2 + (0.35 * meter) / mundur) / t }
  }
  /** Sama untuk Ka'bah, gua, dan masjid: seberapa jauh arah kameranya digeser supaya unta pemain tidak ikut tersorot. */
  private geserTengara: number | null = null
  /** Pandangan ke jejak unta yang menjauh di padang. Jejaknya dibuat sekali, lalu dihapus setelah kisahnya selesai. */
  private jejakJauh: { dari: T.Vector3; lihat: T.Vector3 } | null = null
  /** Pandangan ke hasil kegiatan terakhir. */
  private karya: Bingkai | null = null

  private pos = new T.Vector3()
  private u = 0
  private laju = 0
  private hadap = 0
  private sasaran: Sasaran | null = null
  /**
   * Peta tempat yang bisa dijelajahi. null = babak ini hanya punya satu jalan. Kalau ada petanya, unta bisa berjalan ke segala arah,
   * dan arah kameranya disimpan sendiri, tidak mengikuti lengkung jalan.
   */
  private peta: Peta | null = null
  /** Rute ke kitab berikutnya, dan rute ke tempat yang diketuk pemain. */
  private ruteKitab: { untuk: (typeof letakPos)[number] | undefined; alir: Alir } | null = null
  private ruteKetuk: Alir | null = null
  /** Letak kamera terhadap unta di babak yang bisa dijelajahi: sudut = arahnya sekarang, mau = arah yang dituju sendiri, belok dan bantu = keadaan analognya, ikut = untanya sedang mengikuti jalan ke kitab. */
  private edar = { sudut: 0, mau: null as number | null, belok: 0, bantu: 0, ikut: false, susul: 1 }
  /** Yang sedang dilihat dari dekat, yang bisa dilihat dari sini, dan yang baru saja dilihat. */
  private amatan: Bingkai | null = null
  private dekatLihat: IdLihat | null = null
  private dilihat: IdLihat | null = null
  /** Arah pandangan di jalur: 1 = ke ujungnya, -1 = ke awalnya. Dari belakang unta ini arah kameranya, dari punggung unta arah hadap untanya. */
  private arah = 1
  /** Kapan kamera terakhir pindah ke belakang unta. */
  private balikSejak = -9
  /** ya = untanya baru saja berjalan ke arah kamera. diam = sudah berapa detik ia berhenti sesudahnya. muka = seberapa jauh ia menghadap kamera, dihaluskan. */
  private hadapKamera = { ya: false, diam: 0, muka: 0 }
  /** Tali kekang dari punggung unta: -1 belok kiri di tempat, 1 belok kanan, 0 lurus. */
  private kekang = 0
  /** Unta melangkah mundur, hanya dari punggungnya. */
  private mundur = false
  /**
   * Siapa yang menentukan arah hadap unta dari punggungnya. 'jalan' = untanya sendiri: ia menghadap jalan atau kitab setelah berhenti.
   * 'lepas' = pemain yang menyetir, jadi arahnya dibiarkan setelah kendalinya dilepas. 'kekang' = pemain memilih arah lain dengan kiri atau kanan, dan maju berarti ke arah itu.
   */
  private kemudi: 'jalan' | 'lepas' | 'kekang' = 'jalan'
  /** Arah dari analog: x ke kanan, y ke depan. null = analognya tidak dipegang. */
  private tuas: Titik | null = null
  /** Unta sedang dijalankan dengan analog atau papan tombol, bukan dengan ketukan. */
  private disetir = false
  /** Benar setelah unta sampai di kitab. Untanya baru jalan lagi kalau analognya dilepas dulu, supaya kitabnya tidak terlewat. */
  private tuasHenti = false
  private lari = false
  /** Kamera bergeser ke samping unta selama pemain menyuruhnya duduk, makan, atau mengelusnya. Dari belakang gerakannya tertutup badan. arah = sisi yang lebih lapang. */
  private samping = { ya: false, arah: 1, kini: 0 }
  /** Unta duduk dulu di tempat menunggunya, baru kegiatan atau kisahnya dimulai. */
  private tunggu: { lalu: () => void; sejak: number } | null = null

  /**
   * Pandangan dari punggung unta. lekat = 0 kameranya di belakang unta, 1 menempel di mata penunggang.
   * arah = ke mana wajah pemain menghadap, tengok = tolehan dari geseran jari, kitab = seberapa jauh pandangannya beralih ke kitab.
   */
  private tunggang = { mau: false, lekat: 0, arah: 0, lereng: 0, kitab: 0, putar: 0, tengok: { y: 0, p: 0 } }
  /** Titik sentuhan terakhir, dan jari yang sedang dipakai untuk berjalan, bukan untuk menengok. */
  private sentuh = { x: 0, y: 0 }
  private jariJalan: object | null = null

  /** Tempat unta duduk saat kegiatannya dibatalkan. Bisa belasan meter dari kitab, jadi selama ia belum pergi dari situ kegiatannya masih bisa dimulai. */
  private batalDi: { x: number; z: number } | null = null

  /** Letak kamera sebelum ditempelkan ke punggung unta. */
  private kejar = new T.Vector3()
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
  private irama = buatIrama()
  /** Arah matahari selama pemain menggesernya di jam matahari. */
  private mentari: T.Vector3 | null = null
  /** Mengetuk atau menahan jari di tanah menjalankan unta. Dimatikan selama analog dipakai, supaya untanya tidak pergi karena sentuhan yang tidak disengaja. */
  private ketukJalan = true
  private hitung = 0
  /** Lama pemain tidak menyentuh apa pun, dan berapa kali sudah diingatkan. */
  private sepi = 0
  private ingat = 0
  private senyap = 0
  private pernah = false
  private rasio: number
  private rasioPenuh: number
  private hemat = false
  private halus: Halus
  private jejak: Jejak
  private mauHalus = false
  /** Perangkatnya tidak kuat, jadi gambar halusnya dimatikan sendiri. */
  private terlaluBerat = false
  private pencatat = buatPencatat()
  /** Pengali kecepatan jalan. Hanya diubah oleh uji otomatis. */
  cepat = 1
  private tenang = matchMedia('(prefers-reduced-motion: reduce)')
  private amati: ResizeObserver
  private sinar = new T.Raycaster()
  private v = new T.Vector3()

  constructor(private kanvas: HTMLCanvasElement, bab: NomorBab, babak: number, private opsi: Opsi) {
    // Semua bagian dunia membaca bentang yang aktif, jadi bentangnya dipasang paling dulu.
    pakaiMedan(bab, babak)
    this.awal = awalBabak(bab, babak)
    this.berSinggah = letakPos.map((_, i) => !!BAB[bab].pos[this.awal + i]?.singgah)
    if (bebas()) this.peta = new Peta()
    const kecil = matchMedia('(pointer: coarse)').matches || innerWidth < 700
    this.render = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' })
    this.render.shadowMap.enabled = true
    this.render.toneMapping = T.ACESFilmicToneMapping
    this.render.toneMappingExposure = 1.12
    this.rasio = this.rasioPenuh = Math.min(devicePixelRatio, kecil ? 1.5 : 2)
    this.langit = buatLangit(this.adegan, kecil ? 1024 : 2048)
    const tanah = buatTanah(kecil ? 150 : 210)
    this.jejak = buatJejak(tanah, this.langit.seragam)
    this.unta.pijak = (x, z, kaki) => {
      this.jejak.pijak(x, z, this.hadap, kaki)
      // Cukup kaki depannya yang berbunyi, dan tidak selama kisah diceritakan.
      if (kaki < 2 && !this.pandang) this.angin.ketuk('langkah')
    }
    this.adegan.add(tanah, this.jejak.mesh, buatCakrawala(), buatTumbuhan(), buatTepiJalur(), this.unta.grup)
    this.diJalan = (DI_JALAN[bab] ?? []).filter((t) => t.babak === babak)
    if (bab === 3) this.adegan.add((this.hira = buatPandanganHira(babak, () => this.selesai)).grup)
    if (bab === 3 && babak === 0) {
      this.gunung = true
      // Pelataran gua dibiarkan kosong dari batu.
      this.adegan.add(buatBatu(kecil ? 130 : 250, (u) => u > 1 - 19 / PANJANG), buatGua())
    } else if (bab === 3) {
      this.kemah = buatKemah()
      this.adegan.add(buatBatu(kecil ? 120 : 230), this.kemah.grup)
    } else if (bab === 2) {
      this.padang = buatPadang()
      this.adegan.add(buatBatu(kecil ? 100 : 190), buatRumput(kecil ? 200 : 380, '#ab9a55'), this.padang.grup)
    } else if (bab === 4) {
      this.makkah = buatMakkah(babak, opsi.umurPohon)
      this.adegan.add(buatBatu(kecil ? 120 : 230), buatRumput(kecil ? 110 : 200), this.makkah.grup)
    } else if (bab === 5) {
      this.hijrah = buatHijrah(babak)
      this.adegan.add(buatBatu(kecil ? 110 : 200), this.hijrah.grup)
      if (babak === 3) this.adegan.add(buatRumput(kecil ? 200 : 380))
    } else {
      this.kampung = buatKampung()
      this.adegan.add(buatBatu(kecil ? 120 : 230), this.kampung.grup)
    }
    this.warga = buatWarga(bab, { babak, kemah: this.kemah, makkah: this.makkah, kampung: this.kampung, padang: this.padang })
    this.adegan.add(this.warga.grup)
    this.penanda = letakPos.map((p) => {
      const j = diJalur(p.u)
      return buatPenanda(p.x, p.z, p.u === 1 ? Math.atan2(p.x, p.z) : Math.atan2(j.x - p.x, j.z - p.z))
    })
    this.namaDari = (BAB[bab].namaDari ?? -1) - this.awal
    this.tulisan = this.penanda.map((p, i) => {
      if (i < this.namaDari) return null
      const t = this.nama.untuk()
      p.grup.add(t)
      return t
    })
    this.penanda.forEach((p) => this.adegan.add(p.grup))
    this.tujuan = new T.Mesh(new T.RingGeometry(0.55, 0.72, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff1d8', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))
    this.tujuan.visible = false
    this.tanda.visible = false
    this.adegan.add(this.tujuan, this.tanda)
    this.halus = buatHalus(this.adegan, this.langit.seragam, kecil)
    this.kendali = new Kendali(kanvas, {
      // Dari punggung unta, menggeser jari berarti menengok. Mengetuk atau menahan jari tetap berarti berjalan ke sana.
      tekan: (x, y) => { this.disentuh(); this.sentuh = { x, y }; if (this.tunggu || this.jeda) return; if (this.kegiatan) this.kegiatan.tekan(this.bidik(x, y)); else if (!this.menunggang) this.sentuhTanah(x, y) },
      geser: (x, y, naik, kanan) => {
        this.disentuh()
        if (this.jeda) return
        if (this.kegiatan && !this.tunggu) this.kegiatan.geser(this.bidik(x, y), naik)
        else if (this.menunggang && this.jariJalan !== this.kendali.tahan) this.tengok(kanan, naik)
        else if (!this.tunggu && this.ketukJalan) this.tunjuk(x, y)
      },
      lepas: (ketuk) => { if (this.tunggu || this.jeda) return; if (this.kegiatan) this.kegiatan.lepas(ketuk); else if (ketuk && this.menunggang && this.main) this.sentuhTanah(this.sentuh.x, this.sentuh.y) },
      langkah: (spasi) => { this.disentuh(); if (this.tunggu || this.jeda) return; if (this.kegiatan) this.kegiatan.langkah(); else if (spasi) this.aksi('duduk'); else if (this.dekatWarga !== null) opsi.onSapa(this.dekatWarga) },
      aksi: (a) => this.aksi(a),
      lari: (ya) => this.aturSikap({ lari: ya }),
      pandangan: () => opsi.onPandangan(),
      peta: () => opsi.onPeta(),
    })
    this.waktu = this.target = waktuLangit(0)
    this.pindahKe(0)
    this.amati = new ResizeObserver(() => this.ukur())
    this.amati.observe(kanvas)
    this.ukur()
    this.render.setAnimationLoop((t) => this.gambar(t))
  }

  /** selesai = jumlah pos yang sudah tuntas di bab ini. main = pemain boleh menyentuh dunia. */
  atur(selesai: number, main: boolean) { this.aturSelesai(Math.max(0, selesai - this.awal), main) }
  private aturSelesai(selesai: number, main: boolean) {
    const maju = selesai !== this.selesai
    this.selesai = selesai
    if (maju) { this.aturDekat(false); this.hadapTujuan() }
    if (this.peta && maju && letakPos[selesai]) this.edar.mau = this.hadapRute() + Math.PI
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

  /** Pandangan langsung menghadap tujuan berikutnya, jadi pemain tidak perlu memutar untanya sendiri. */
  private hadapTujuan() {
    const t = this.tuju
    if (t && Math.abs(t.u - this.u) * PANJANG > 4) this.arah = Math.sign(t.u - this.u)
    this.hadapKamera.ya = false
  }
  /** Waktu langit yang dituju. Selama kisahnya diceritakan langit hanya boleh makin terang: malam baru turun setelah kisahnya selesai. Di pos yang bersinggah, kisahnya baru dimulai di kitab, jadi waktunya belum maju. */
  private waktuKini() {
    const kini = waktuLangit(this.selesai)
    return this.beres > this.selesai && !this.berSinggah[this.selesai] ? Math.max(kini, waktuLangit(this.beres)) : kini
  }
  /** Arah dari analog di layar. null = dilepas, dan untanya berhenti. */
  geserTuas(a: Titik | null) {
    this.tuas = a
    this.disentuh()
    if (a && (a.x || a.y)) return
    this.sasaran = null
    this.tuasHenti = false
    // Jempol yang baru menyentuh tengah analog belum berarti berhenti, jadi larinya tidak dibatalkan.
    if (!a) this.aturSikap({ lari: false })
  }
  /** Yang bisa dilakukan unta lewat tombol di seberang analog. */
  aksi(a: AksiUnta) {
    if (!this.main || this.kegiatan || this.tunggu || this.jeda) return
    this.disentuh()
    this.pernah = true
    if (a !== 'lari' && this.laju < 0.6 && !this.samping.ya && !this.menunggang) this.kesamping()
    if (a === 'duduk') { this.sasaran = null; this.unta.henti(); this.aturSikap({ duduk: !this.unta.duduk, lari: false }) }
    else if (a === 'lari') this.aturSikap({ lari: !this.lari })
    else if (a === 'elus') this.unta.elus(this.samping.ya ? this.samping.arah : Math.sign(Math.sin(this.sudutKamera - this.hadap)) || 1)
    // Unta merumput sambil berdiri diam atau duduk, tidak sambil berjalan.
    else if (this.laju < 0.6) this.unta.rumput()
  }
  private aturSikap({ duduk = this.unta.duduk, lari = this.lari }: Partial<Sikap>) {
    if (this.mengantar && this.pelan) lari = false
    if (duduk === this.unta.duduk && lari === this.lari) return
    this.unta.duduk = duduk
    this.lari = lari
    this.opsi.onSikap({ duduk, lari })
  }
  /** ya = dunia dilihat dari punggung unta. Kegiatan dan kisah tetap memakai kameranya sendiri. */
  aturTunggang(ya: boolean) {
    // Pemain memandang ke arah hadap untanya, bukan ke arah kamera sebelumnya.
    if (ya && this.hadapKamera.ya) this.balik()
    this.tunggang.mau = ya
    this.samping.ya = false
  }
  private get menunggang() { return this.tunggang.mau && this.mulai && !this.amatan && (!!this.tunggu || (!this.kegiatan && !this.pandang)) }
  private tengok(kanan: number, naik: number) {
    const { tengok } = this.tunggang
    this.pernah = true
    tengok.y = jepit(tengok.y - kanan * 2, -2.2, 2.2)
    tengok.p = jepit(tengok.p + naik * 1.3, -0.55, 0.5)
  }
  private kesamping() {
    const nilai = [1, -1].map((s) => {
      const a = this.sudutKamera + s * 1.05, x = this.pos.x + Math.sin(a) * 6.5, z = this.pos.z + Math.cos(a) * 6.5
      return tinggi(x, z) + (this.peta ? Math.max(0, luar(x, z)) : terdekat(x, z).d) * 0.3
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
    this.pulihkan()
  }
  /** Ketajaman, bayangan, dan gambar halusnya dicoba lagi dari awal. */
  private pulihkan() {
    this.rasio = this.hemat ? Math.min(1, this.rasioPenuh) : this.rasioPenuh
    this.langit.surya.castShadow = !this.hemat
    this.irama.ulang()
    this.ukur()
    this.aturBerat(false)
  }
  private aturBerat(ya: boolean) {
    this.terlaluBerat = ya
    this.opsi.onKewalahan(ya)
    this.pasangHalus()
  }
  /** Tekstur, debu, dan awan. Selama mode hemat menyala, semuanya mati. */
  aturHalus(ya: boolean) {
    if (ya === this.mauHalus) return
    this.mauHalus = ya
    // Dinyalakan lagi oleh pemain, jadi dicoba lagi dengan gambar yang penuh.
    if (ya) this.pulihkan()
    else this.pasangHalus()
  }
  aturKetukJalan(ya: boolean) { this.ketukJalan = ya; if (!ya) this.jariJalan = null }
  /** Letak dan arah hadap unta pemain, untuk ditandai di peta. */
  get letakUnta() { const { x, y, z } = this.pos; return { x, y, z, hadap: this.hadap } }
  private get halusNyala() { return this.mauHalus && !this.hemat && !this.terlaluBerat }
  private pasangHalus() {
    this.halus.atur(this.halusNyala, this.tenang.matches)
    this.langit.aturHalus(this.halusNyala)
  }

  /** Bercakap-cakap dengan orang di tepi jalan. langkah: 0 = pemain memberi salam, 1 = ia menjawab, 2 = ia berbicara. null = selesai. */
  mengobrol(o: { i: number; langkah: number } | null) {
    this.obrolan = o
    if (o) this.disapa = o.i
    this.sasaran = null
    this.tuasHenti = !!this.tuas
    this.unta.henti()
    this.aturSikap({ lari: false })
    this.disentuh()
  }

  /** Pemain sedang bercakap-cakap atau melihat sesuatu dari dekat, jadi untanya berdiri menunggu. */
  private get jeda() { return !!this.obrolan || !!this.amatan }
  /** Melihat Ka'bah, sumur, atau masjid dari dekat. 'hasil' = hasil kegiatan terakhir, selama pesannya dibacakan. null = selesai melihat. */
  mengamati(id: IdLihat | 'hasil' | null) {
    const l = id && id !== 'hasil' ? this.lihatan[id] : undefined
    this.amatan = id === 'hasil' ? this.karya : typeof l?.bingkai === 'function' ? l.bingkai(this.letakUnta, this.kamera.aspect < 0.8) : l?.bingkai ?? null
    this.untaIkut = !!l?.unta
    if (id && id !== 'hasil') this.dilihat = id
    this.sasaran = null
    this.tuasHenti = !!this.tuas
    this.unta.henti()
    this.aturSikap({ lari: false })
    this.disentuh()
    const { dari, ke } = this.sudutAmatan
    if (this.amatan) {
      // Arahnya digeser sedikit kalau unta pemain menghalangi. Kalau tetap menghalangi, untanya tidak digambar dulu.
      const b = this.amatan, putar = (g: number) => this.bingkaikan({ ...b, dari: b.dari.clone().applyAxisAngle(ATAS, g) }, dari, ke)
      this.geserAmatan = (!this.untaIkut && [0, 0.3, -0.3, 0.6, -0.6].find((g) => { putar(g); return !this.untaMasuk(dari, ke, this.pos) })) || 0
      putar(this.geserAmatan)
      this.potong(dari)
    } else this.arahKamera(1, true)
  }
  private sudutAmatan = { dari: new T.Vector3(), ke: new T.Vector3() }
  private geserAmatan = 0
  /** Unta pemainnya termasuk yang sedang dilihat, jadi tetap digambar. */
  private untaIkut = false

  /** Mengembalikan isi bab ke keadaan yang sesuai dengan kemajuan. */
  private setelIsi() {
    const n = Math.max(this.selesai, this.beres)
    this.kemah?.setel(n > 0)
    if (!this.mengantar) { this.kampung?.setel(n > 0); this.padang?.rehat?.setel(n > 0); this.warga.aturIbu(n > 0 ? 'pulang' : 'tunggu') }
    this.padang?.setel(n)
    this.makkah?.setel(n)
    this.hijrah?.setel(n)
    // Selama kisahnya diceritakan, bangunannya mengikuti kalimat narator, jadi tidak disetel ulang.
    if (!this.pandang) this.tengara?.bangun?.(+(this.selesai >= (this.tengara.jadi ?? 0)), true)
  }

  /** Meletakkan unta di jalur, menghadap pos berikutnya. */
  pindahKe(u: number) {
    const p = diJalur(u), t = this.tuju
    this.pos.set(p.x, p.y, p.z)
    this.u = u
    this.laju = 0
    this.sasaran = this.tunggu = this.obrolan = this.amatan = null
    this.unta.tegakkan()
    this.jejak.hapus()
    this.lari = this.tuasHenti = false
    this.kemudi = 'jalan'
    this.opsi.onSikap({ duduk: false, lari: false })
    this.arah = t && t.u < u ? -1 : 1
    this.hadapKamera = { ya: false, diam: 0, muka: 0 }
    this.hadap = this.peta ? this.hadapRute() : Math.atan2(p.ax * this.arah, p.az * this.arah)
    this.edar = { sudut: this.hadap + Math.PI, mau: null, belok: 0, bantu: 0, ikut: false, susul: 1 }
    this.arahKamera(1)
  }
  mulaiDari(selesaiBab: number) {
    const selesai = Math.max(0, selesaiBab - this.awal)
    this.mulai = true
    this.pergi = this.mengantar = false
    this.terucap.clear()
    this.beres = this.tunggang.lekat = 0
    this.pandang = this.karya = null
    this.buangKegiatan(true)
    this.bekas.splice(0).forEach((g) => g.removeFromParent())
    this.hasil = null
    this.aturSelesai(selesai, true)
    this.waktu = this.target
    this.pindahKe(selesai ? Math.min(letakPos[selesai - 1].u, 1 - 4 / PANJANG) : 0)
    this.lihatDari.copy(this.kamera.position)
  }

  /** Semua pos di babak ini sudah tuntas, jadi untanya berjalan sendiri ke ujung jalan. */
  berangkat() {
    this.pergi = true
    this.kemudi = 'jalan'
    this.arah = 1
    this.sasaran = { u: 1, sisi: 0 }
    if (this.peta) { const { x, z } = diJalur(1); Object.assign(this.sasaran, { x, z }); this.ruteKetuk = this.keKitab() }
  }

  /** Kembali ke layar judul, misalnya untuk memilih bab lain. */
  keJudul() {
    this.mulai = this.pergi = this.mengantar = false
    this.tunggu = this.obrolan = this.amatan = null
    this.beres = 0
    this.pandang = this.karya = null
    this.aturDekat(false)
    this.buangKegiatan(true)
    this.bekas.splice(0).forEach((g) => g.removeFromParent())
    this.hasil = null
    this.aturSelesai(this.selesai, false)
    this.setelIsi()
    this.opsi.onTangan(null)
    this.angkat = this.kesisi = this.tunggang.lekat = 0
    this.kamera.fov = this.lensaKini()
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
      tingkat, tegak: this.kamera.aspect < 0.8, unta: this.unta, kemah: this.kemah, kampung: this.kampung, padang: this.padang, makkah: this.makkah, hijrah: this.hijrah,
      lapor: {
        maju: opsi.onMaju, ucap: opsi.onUcap,
        bunyi: (b) => { this.angin.ketuk(b); if (b !== 'gosok' && b !== 'teguk') getar(b === 'keliru' ? [18, 50, 18] : b === 'selesai' ? 45 : 14) },
        waktu: (t) => { this.waktu = t * 0.6 },
        mentari: (t, arah) => { this.waktu = t; this.mentari = arah },
        nama: () => { this.tertulis.mau = 1 },
        selesai: () => opsi.onKegiatanSelesai(),
      },
    })
    this.adegan.add(this.kegiatan.grup)
    this.halus.tambah(this.kegiatan.grup)
    this.warga.dampingi(jenis, this.kegiatan.bingkai())
    if (jenis === 'antar') this.warga.aturIbu('sampai')
  }
  /** Pemain menyatakan jawabannya sudah pas. */
  periksa() { this.disentuh(); this.kegiatan?.periksa?.() }
  akhiriKegiatan(tuntas: boolean) {
    this.tunggu = null
    this.batalDi = !tuntas && this.kegiatan && this.dekat ? { x: this.pos.x, z: this.pos.z } : null
    const alur = this.jenis && SINGGAH[this.jenis]
    if (tuntas && this.kegiatan && alur?.lanjut) {
      // Barangnya sudah di unta. Kegiatannya berlanjut dengan berjalan mengantarnya, dan baru tuntas setelah diturunkan.
      this.buangKegiatan(true)
      this.mengantar = true
      this.pelan = !!alur.pelan
      this.warga.aturIbu('ikut')
      this.aturDekat(false)
      this.hadapTujuan()
      return this.arahKamera(1, true)
    }
    if (tuntas && alur) this.mengantar = false
    const menetap = tuntas && !!this.kegiatan?.menetap, k = this.kegiatan
    if (tuntas && k) { const b = k.kenang?.() ?? k.bingkai(); this.karya = { ...b, pusat: b.pusat.clone(), dari: b.dari.clone() } }
    this.buangKegiatan(!menetap)
    this.hasil = menetap ? k : null
    // Langitnya ikut maju. Kalau tidak, fajar yang baru diterbitkan pemain kembali menjadi malam selama kisahnya diceritakan.
    if (tuntas) { this.beres = this.selesai + 1; this.target = this.waktuKini() }
    if (tuntas && !menetap && !this.bekas.length) this.setelIsi()
    if (tuntas && alur) { this.aturDekat(false); this.hadapTujuan() }
    if (!tuntas) { this.setelIsi(); if (this.selesai <= this.namaDari) this.tertulis = { mau: 0, kini: 0 } }
    this.arahKamera(1, true)
  }
  private buangKegiatan(bersih: boolean) {
    const g = this.kegiatan?.grup
    this.kegiatan?.buang?.()
    this.kegiatan = this.mentari = null
    this.warga.pulangkan()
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
    this.kamera.fov = this.lensaKini()
    this.pasangLensa()
  }
  /** Layar tegak butuh sudut lebih lebar saat berjalan. Saat kegiatan sudutnya kecil, supaya barang di tepi tidak tampak melar. */
  private lensa() { return this.kamera.aspect >= 1 ? 50 : this.kegiatan || this.pandang ? 56 : 70 }
  /** Dari punggung unta sudutnya lebih lebar, seperti mata sungguhan yang melihat ke sekeliling. */
  private lensaKini() { return this.menunggang ? (this.kamera.aspect >= 1 ? 62 : 76) : this.lensa() }
  /** HP yang direbahkan: tombol di atas dan teks di bawah memakan banyak tinggi layar. */
  private pendek() { return this.kamera.aspect > 1 && this.ukuran.t < 500 }
  private ukuran = { l: 1, t: 1 }

  private bidik(x: number, y: number) {
    const k = this.kanvas.getBoundingClientRect()
    this.sinar.setFromCamera(new T.Vector2(((x - k.left) / k.width) * 2 - 1, 1 - ((y - k.top) / k.height) * 2), this.kamera)
    return this.sinar.ray
  }
  /** Orang yang sudah dekat bisa disapa dengan mengetuknya. Selain itu, ketukannya berarti berjalan ke sana. */
  private sentuhTanah(x: number, y: number) {
    const orang = this.warga.kena(this.bidik(x, y))
    if (orang !== null && orang === this.dekatWarga) this.opsi.onSapa(orang)
    else if (this.ketukJalan) this.tunjuk(x, y)
  }
  /** Mencari titik tanah yang ditunjuk, lalu menyuruh unta ke titik jalur terdekatnya. */
  private tunjuk(x: number, y: number) {
    const s = this.bidik(x, y), v = this.v
    let d = 2
    for (; d < 90; d += Math.max(0.35, d * 0.03)) { s.at(d, v); if (v.y < tinggi(v.x, v.z) || lapang.some((l) => l.kotak && v.y < tinggi(l.x, l.z) + l.kotak.t && keluarKotak(l, v, 0.1))) break }
    if (this.peta) return this.tunjukBebas(v)
    const n = terdekat(v.x, v.z), jauh = 34 / PANJANG
    // Di lereng, lingkar jalur yang lain bisa tampak dekat. Sasaran dibatasi supaya unta tidak memutar jauh.
    const u = jepit(n.u, this.u - jauh, this.u + jauh)
    const p = diJalur(u), sisi = Math.abs(u - n.u) > 1e-6 ? 0 : sisiJalur(v, p), kitab = this.tuju
    this.pernah = true
    // Unta sudah berdiri di depan kitabnya, jadi tidak perlu berjalan lebih dekat lagi.
    if (this.dekat && !this.batalDi && kitab && Math.hypot(v.x - kitab.x, v.z - kitab.z) < 2.4) return
    this.mundur = false
    this.kemudi = 'jalan'
    if (this.menunggang && (u - this.u) * this.arah * PANJANG < -2.5) this.balik()
    // Ketukan di jalan yang sejajar dengan kitabnya berarti menuju kitab itu. Kalau tidak, untanya bisa lewat di sisi jalan yang lain tanpa sampai.
    const sejajar = kitab && !this.dekat && !this.batalDi && Math.abs(u - kitab.u) * PANJANG < SEJAJAR
    this.sasaran = { u, sisi: jepit(sejajar ? sisiJalur(kitab, diJalur(kitab.u)) : sisi, -p.lebar * 0.75, p.lebar * 0.75) }
  }
  /** Menuju titik yang diketuk, lewat jalan mana pun yang bisa dilalui. */
  private tunjukBebas({ x, z }: { x: number; z: number }) {
    const kitab = this.tuju, peta = this.peta!, dekatKitab = !!kitab && Math.hypot(x - kitab.x, z - kitab.z) < 2.4
    this.pernah = true
    if (this.dekat && !this.batalDi && dekatKitab) return
    const t = dekatKitab ? kitab : peta.bisa(x, z), lama = this.sasaran
    this.mundur = false
    this.kemudi = 'jalan'
    this.edar.mau = null
    // Jari yang ditahan hampir tidak berpindah, jadi rutenya tidak perlu dihitung lagi.
    if (lama?.x !== undefined && !this.disetir && Math.hypot(lama.x - t.x, lama.z! - t.z) < 0.8) return
    this.sasaran = { u: 0, sisi: 0, x: t.x, z: t.z }
    this.ruteKetuk = peta.lurus(this.pos, t) ? null : peta.ke(t.x, t.z)
  }
  /** Rute ke kitab berikutnya, atau ke ujung jalan kalau semua kitabnya sudah dibaca. */
  private keKitab() {
    const t = this.tuju
    if (!this.ruteKitab || this.ruteKitab.untuk !== t) { const { x, z } = t ?? diJalur(1); this.ruteKitab = { untuk: t, alir: this.peta!.ke(x, z) } }
    return this.ruteKitab.alir
  }
  /** Arah berjalan yang membawa unta ke kitab berikutnya. */
  private hadapRute(jauh = 12) { const t = this.peta!.langkah(this.keKitab(), this.pos, jauh); return Math.atan2(t.x - this.pos.x, t.z - this.pos.z) }
  private balik() {
    // Di babak yang bisa dijelajahi, kameranya hanya pindah ke belakang unta.
    if (this.peta) this.edar.mau = this.hadap + Math.PI
    this.arah = -this.arah
    this.balikSejak = this.jam
    this.hadapKamera.ya = false
  }
  /** Seberapa searah untanya dengan pandangan di jalur: 1 = memunggungi kamera, -1 = menghadap kamera. */
  private searah(p = diJalur(this.u)) { return this.peta ? Math.cos(this.hadap - this.edar.sudut - Math.PI) : Math.cos(this.hadap - Math.atan2(p.ax * this.arah, p.az * this.arah)) }

  /**
   * Analog atau papan tombol menentukan arah dan kecepatan unta selama ditahan. Mengembalikan pengali kecepatannya.
   * Dari belakang unta, arahnya sama dengan arah di layar: ditarik ke bawah, untanya berbalik dan berjalan ke arah kamera, sedangkan kameranya tidak berputar.
   * Dari punggung unta, kiri dan kanan menjadi tali kekang, dan ke bawah berarti mundur pelan. Setelah dilepas, untanya tetap menghadap arah yang dipilih pemain.
   */
  private ikutArah({ x: ax, y: ay }: Titik) {
    this.disentuh()
    const kuat = Math.min(1, Math.hypot(ax, ay))
    this.kekang = 0
    if (this.tuasHenti) { this.sasaran = null; return 1 }
    this.pernah = true
    const x = ax / Math.hypot(ax, ay), y = ay / Math.hypot(ax, ay), naik = this.menunggang
    this.mundur = naik && y < 0 && Math.abs(x) <= 0.85
    if (naik && Math.abs(x) > 0.85) { this.sasaran = null; this.kemudi = 'kekang'; this.kekang = x * (0.4 + 0.6 * kuat); return 1 }
    if (this.kemudi === 'jalan') this.kemudi = 'lepas'
    if (this.peta) { this.arahBebas(x, y, kuat); return 0.35 + 0.65 * kuat }
    const p = diJalur(this.u), t = this.tuju, sisa = t ? (t.u - this.u) * this.arah * Math.sign(y) * PANJANG : 0
    // Kitabnya ada di sisi jalan. Di dekatnya unta dibelokkan pelan-pelan ke sana, jadi anak cukup mendorong lurus.
    // Kalau pemain sudah menghadap ke arah lain, unta berjalan ke sana, bukan kembali ke arah jalannya. Selisih yang kecil tetap diluruskan, supaya anak tidak perlu mengoreksi terus.
    const serong = naik && this.kemudi === 'kekang' ? halus(0.35, 0.9, Math.acos(jepit(this.searah(p), -1, 1))) : 0
    if (!serong && this.kemudi === 'kekang') this.kemudi = 'lepas'
    const tuju = serong < 0.5 && !this.dekat && Math.abs(y) > 0.3 && Math.abs(x) < 0.6 && sisa > 0 && sisa < 11
    const sisi = tuju ? sisiJalur(t, diJalur(t.u)) : sisiJalur(this.pos, p) + x * this.arah * 4 + y * serong * (Math.cos(this.hadap) * p.ax - Math.sin(this.hadap) * p.az) * 4.9
    const muat = jepit(sisi, -p.lebar * 0.75, p.lebar * 0.75)
    // Di tepi jalan unta tidak berhenti, tetapi menyusuri tepinya.
    const lurus = campur(1, Math.min(1, Math.max(0, this.searah(p)) + Math.abs(sisi - muat) / 4.9), serong)
    this.sasaran = { u: jepit(this.u + (y * this.arah * 4.9 * lurus) / PANJANG, 0, 1), sisi: muat }
    return 0.35 + 0.65 * kuat
  }
  /** Analog di babak yang bisa dijelajahi: arahnya sama dengan arah di layar, atau terhadap badan unta kalau dilihat dari punggungnya. */
  private arahBebas(x: number, y: number, kuat: number) {
    const e = this.edar, naik = this.menunggang, miring = Math.abs(x)
    e.mau = null
    let a = naik ? (this.mundur ? this.hadap + Math.PI : this.hadap - x * 0.55 * kuat) : e.sudut + Math.PI - Math.atan2(x, y)
    e.belok = miring
    e.bantu = 0
    // Selama analognya ditarik ke bawah, kameranya diam. Kalau ikut berputar, arah bawahnya juga berubah, dan untanya berputar-putar.
    e.susul = naik ? 1 : halus(-0.5, -0.1, y)
    if (!this.mundur) {
      const b = this.luruskan(a, naik ? miring * 2 : miring)
      a = this.hindari(b.a)
      e.bantu = b.w
    }
    this.sasaran = { u: 0, sisi: 0, x: this.pos.x + Math.sin(a) * 5, z: this.pos.z + Math.cos(a) * 5 }
  }
  /**
   * Dorongan yang hampir searah dengan kitab atau dengan jalannya diluruskan ke sana, jadi anak cukup mendorong ke depan dan untanya ikut membelok bersama jalan.
   * Kalau pemain sengaja mendorong ke arah lain, misalnya ke cabang jalan di pertigaan, arahnya dituruti.
   */
  private luruskan(a: number, miring: number) {
    const p = this.pos, t = this.tuju, ke = (x: number, z: number) => Math.atan2(x - p.x, z - p.z), jauh = t ? Math.hypot(t.x - p.x, t.z - p.z) : Infinity
    const e = this.edar, jalan = arahJalan(p), utama = jalan.some((j) => j.utama), calon: { b: number; batas: number; rute?: true }[] = []
    if (miring > 0.45) e.ikut = false
    if (t && jauh < 11 && !this.dekat && !this.batalDi) calon.push({ b: ke(t.x, t.z), batas: 0.95, rute: true })
    // Selama pemain terus mendorong ke depan di jalan utama, untanya tetap di jalan ke kitab, juga di tikungan yang tajam dan di pertigaan.
    // Di cabang dan di pelataran pemain sudah memilih arahnya sendiri, jadi untanya tidak ditarik kembali ke kitab.
    else if (t && jauh > 8) calon.push({ b: this.hadapRute(10), batas: !utama ? 0.32 : e.ikut ? 1.6 : 0.95, rute: true })
    for (const j of jalan) for (const s of [1, -1]) calon.push({ b: ke(j.x + j.ax * s * 7, j.z + j.az * s * 7), batas: 0.85 })
    const beda = (c: (typeof calon)[number]) => Math.abs(selisih(a, c.b)) - (c.rute ? (e.ikut ? 9 : 0.15) : 0)
    const pilih = calon.filter((c) => Math.abs(selisih(a, c.b)) < c.batas).sort((x, y) => beda(x) - beda(y))[0]
    if (!pilih) { e.ikut = false; return { a, w: 0 } }
    if (miring < 0.3) e.ikut = !!pilih.rute && utama
    const d = selisih(a, pilih.b), w = halus(pilih.batas, pilih.batas * 0.65, Math.abs(d)) * halus(0.6, 0.25, miring)
    return { a: a + d * w, w }
  }
  /** Di depan dinding, orang, dan tepi tempat yang bisa dijalani, unta tidak berhenti, tetapi menyusurinya. */
  private hindari(a: number) {
    const orang = [...this.warga.halang()], muat = (b: number) => [1.4, 3].every((d) => {
      const x = this.pos.x + Math.sin(b) * d, z = this.pos.z + Math.cos(b) * d
      return luar(x, z) < 0.05 && !lapang.some((l) => (l.kotak ? !!keluarKotak(l, { x, z }, SELA - 0.05) : Math.hypot(x - l.x, z - l.z) < l.jari - 0.05)) && !orang.some((o) => Math.hypot(x - o.x, z - o.z) < o.r)
    })
    if (muat(a)) return a
    const sisi = selisih(a, this.hadap) >= 0 ? 1 : -1
    for (let g = 0.2; g < 2; g += 0.2) for (const s of [sisi, -sisi]) if (muat(a + g * s)) return a + g * s
    return a
  }
  private jalan(dt: number) {
    const tombol = this.kendali.arah(), p = diJalur(this.u), jari = this.tuas || !this.ketukJalan ? null : this.kendali.tahan, t = this.tunggang, sebelum = this.hadap
    // Jempol yang diam di tengah analog sama dengan tidak menyetir.
    const setir = [this.tuas, tombol].find((a) => a && (a.x || a.y)) ?? null
    // Jari yang ditahan terus memandu unta, walaupun tidak bergeser.
    if (jari && this.menunggang && !jari.jauh && performance.now() - jari.sejak > 260) this.jariJalan = jari
    if (jari && this.hitung % 6 === 0 && (!this.menunggang || this.jariJalan === jari)) { this.disentuh(); this.tunjuk(jari.x, jari.y) }
    if (!setir) { this.kekang = 0; this.tuasHenti = false }
    const kuat = setir ? this.ikutArah(setir) : 1, pos = this.tuju
    // Melepas tombol papan tombol menghentikan unta, sama seperti melepas analog.
    if (this.disetir && !setir) this.sasaran = null
    this.disetir = !!setir
    let mau = 0
    // Unta yang duduk berdiri dulu, baru berjalan.
    if (this.sasaran || this.kekang) { this.aturSikap({ duduk: false }); this.unta.henti() }
    if (this.kekang && this.unta.turun < 0.06) {
      // Unta berputar di tempat selama kekangnya ditarik ke samping. Setelah lewat separuh, jalan di belakangnya menjadi jalan di depannya.
      t.putar = campur(t.putar, -this.kekang * 1.7 * this.cepat, 1 - Math.exp(-dt * 5))
      this.hadap += t.putar * dt
    }
    if (this.menunggang && this.kemudi === 'kekang' && !this.peta && this.searah(p) < -0.15) this.balik()
    if (this.sasaran && this.unta.turun < 0.06) {
      const s = this.sasaran, beda = (s.u - this.u) * PANJANG, akhir = this.peta ? !setir && Math.hypot(titikSasaran(s).x - this.pos.x, titikSasaran(s).z - this.pos.z) < 5 : Math.abs(beda) < 5
      const t = this.peta ? (this.ruteKetuk && !setir ? this.peta.langkah(this.ruteKetuk, this.pos, 7) : titikSasaran(s)) : akhir ? diSamping(s.u, s.sisi) : diSamping(this.u + (Math.sign(beda) * 5) / PANJANG, s.sisi * 0.6)
      const dx = t.x - this.pos.x, dz = t.z - this.pos.z, d = Math.hypot(dx, dz)
      if (akhir && d < 0.6) { this.sasaran = null; if (!setir) this.aturSikap({ lari: false }) }
      else {
        const mundur = this.mundur && this.menunggang, ke = Math.atan2(dx, dz) + (mundur ? Math.PI : 0)
        // Unta membelok dengan kecepatan terbatas dan melambat selama membelok, jadi ia berbalik sambil melangkah, tidak berputar seketika.
        const sisa = this.belok(ke, dt, this.menunggang ? 2.2 : 3.6)
        // Perjalanan turun gunung sengaja lebih cepat, karena tidak ada pos di lereng.
        mau = mundur ? LAJU * 0.3 * this.cepat * kuat : LAJU * (mendaki(this.u) > 0.5 && beda < 0 ? 1.7 : 1) * this.cepat * kuat * (this.lari ? 1.6 : 1) * (akhir ? Math.min(1, 0.35 + d / 3) : 1)
        mau *= Math.max(0.12, Math.cos(sisa)) * (this.mengantar && this.pelan ? BERBEBAN : 1)
        // Jauh dari sasarannya, unta melangkah hampir searah badannya, sehingga jalannya melengkung.
        const maju = Math.min(d, this.laju * dt), a = d < 2.5 ? ke : this.hadap + jepit(sisa, -0.35, 0.35), tanda = mundur ? -1 : 1
        this.pos.x += Math.sin(a) * maju * tanda
        this.pos.z += Math.cos(a) * maju * tanda
      }
    }
    if (this.menunggang && this.kemudi === 'jalan' && !this.sasaran && !this.kekang && !this.unta.sibuk) {
      // Unta yang sampai di kitab, selesai menunggu, atau dijalankan dengan ketukan menghadap ke jalan berikutnya. Di depan kitab ia menyerong, supaya kitab dan namanya tidak tertutup kepalanya.
      const jalur = this.peta ? this.hadapRute() : Math.atan2(p.ax * this.arah, p.az * this.arah), kitab = this.dekat && pos ? Math.atan2(pos.x - this.pos.x, pos.z - this.pos.z) : null
      this.belok(kitab === null ? jalur : kitab + (Math.sin(jalur - kitab) >= 0 ? 0.62 : -0.62), dt, 1.5)
    }
    if (this.hadap === sebelum) t.putar *= Math.exp(-dt * 9)
    this.laju = campur(this.laju, mau, 1 - Math.exp(-dt * 6))
    if (!this.menunggang) this.susulKamera(dt, !!(setir || jari))
    else if (this.peta) Object.assign(this.edar, { sudut: this.hadap + Math.PI, mau: null })
    this.rintang(dt)
    const b = batasi(this.pos.x, this.pos.z)
    this.pos.x = b.x
    this.pos.z = b.z
    this.u = b.u
    if (pos) {
      const lurus = Math.hypot(pos.x - this.pos.x, pos.z - this.pos.z)
      if (lurus < SAMPAI) {
        // Hanya dihentikan sekali saat sampai, supaya pemain yang memilih "Nanti dulu" bisa berjalan pergi.
        if (!this.dekat) { this.sasaran = null; this.kemudi = 'jalan'; this.kekang = 0; this.tuasHenti = !!setir; this.aturSikap({ lari: false }); getar(30) }
        this.aturDekat(true)
      } else if (lurus > SAMPAI + 1.5 && !(this.batalDi && Math.hypot(this.pos.x - this.batalDi.x, this.pos.z - this.batalDi.z) < 3)) {
        this.batalDi = null
        this.aturDekat(false)
      }
    } else this.aturDekat(false)
    if (this.hitung % 6) return
    const orang = this.warga.dekat(this.pos)
    if (orang === null) this.disapa = null
    this.aturDekatWarga(this.dekat || orang === this.disapa ? null : orang)
    this.cariLihat()
  }
  /** Kalimat narator yang menunggu di titik jalan ini, misalnya ajakan bertakbir di tanjakan. Hanya selama untanya berjalan, dan tidak lagi setelah tempatnya jauh terlewat. */
  private ucapDiJalan() {
    if (!this.main || this.dekat || this.laju < 0.8) return
    const t = this.diJalan.find((t) => !this.terucap.has(t) && t.selesai === this.awal + this.selesai && this.u >= t.u && this.u < t.u + 0.13)
    if (t && this.opsi.onDiJalan(t)) this.terucap.add(t)
  }
  /** Mencari sesuatu di dekat unta yang bisa dilihat dari dekat. Yang baru dilihat tidak ditawarkan lagi sebelum pemain pergi dari situ. */
  private cariLihat() {
    let min = Infinity, id: IdLihat | null = null
    for (const [k, l] of Object.entries(this.lihatan) as [IdLihat, Lihat][]) {
      // Dibandingkan dengan jangkauannya, supaya sumur yang kecil tidak kalah dari Ka'bah di dekatnya.
      const d = Math.hypot(l.tempat.x - this.pos.x, l.tempat.z - this.pos.z) / l.jangkau
      if (d < min && d < 1 && l.ada?.() !== false) { min = d; id = k }
    }
    if (id !== this.dilihat) this.dilihat = null
    const kini = this.dekat || id === this.dilihat ? null : id
    if (kini !== this.dekatLihat) this.opsi.onDekatLihat((this.dekatLihat = kini))
  }
  /**
   * Selama unta berjalan ke arah kamera, kameranya hanya mundur menjaga jarak. Setelah pemain melepas kendalinya dan untanya berdiri sebentar,
   * kameranya baru pindah pelan ke belakang unta. Dengan begitu "ke atas" di analog selalu berarti menjauhi kamera.
   */
  private susulKamera(dt: number, dipegang: boolean) {
    const h = this.hadapKamera
    if (this.sasaran) { h.ya = this.searah() < -0.25; h.diam = 0 } else if (dipegang || this.dekat || this.unta.sibuk) h.diam = 0
    else if (h.ya && (h.diam += dt * this.cepat) > 0.7) this.balik()
  }
  private aturDekatWarga(i: number | null) { if (i !== this.dekatWarga) this.opsi.onDekatWarga((this.dekatWarga = i)) }
  /** Memutar unta dengan kecepatan terbatas, supaya pemain di punggungnya tidak pusing. Mengembalikan sisa sudutnya. */
  private belok(ke: number, dt: number, maks: number) {
    const t = this.tunggang
    let sisa = Math.atan2(Math.sin(ke - this.hadap), Math.cos(ke - this.hadap))
    // Berbalik penuh bisa lewat kiri atau kanan. Yang sudah dimulai diteruskan. Kalau belum, dipilih sisi jalan yang lebih lapang.
    if (Math.abs(sisa) > 2.6) {
      const p = diJalur(this.u), kanan = this.peta ? sisa < 0 : sisiJalur(this.pos, p) * Math.cos(this.hadap - Math.atan2(p.ax, p.az)) > 0
      const lewat = Math.abs(t.putar) > 0.15 ? Math.sign(t.putar) : kanan ? 1 : -1
      if (lewat !== Math.sign(sisa)) sisa += lewat * Math.PI * 2
    }
    const mau = Math.sign(sisa) * Math.min(maks * this.cepat, Math.abs(sisa) * 4)
    t.putar = campur(t.putar, mau, 1 - Math.exp(-dt * 7))
    this.hadap += t.putar * dt
    return sisa
  }
  /** Unta mengitari rehal, perkemahan, dan rumah, tidak menembusnya. */
  private rintang(dt: number) {
    const dorong = (x: number, z: number, r: number) => {
      const dx = this.pos.x - x, dz = this.pos.z - z, d = Math.hypot(dx, dz) || 0.01
      if (d >= r) return
      const mundur = this.mundur && this.menunggang ? -1 : 1, nx = dx / d, nz = dz / d, sx = Math.sin(this.hadap) * mundur, sz = Math.cos(this.hadap) * mundur, geser = Math.sign(nx * sz - nz * sx) || 1
      this.pos.x = x + nx * r + sz * geser * this.laju * dt * 0.8
      this.pos.z = z + nz * r - sx * geser * this.laju * dt * 0.8
    }
    for (let i = 0; i <= this.selesai && i < letakPos.length; i++) dorong(letakPos[i].x, letakPos[i].z, 1.7)
    // Kantung airnya berjajar di tanah, jadi untanya mengitarinya.
    if (this.singgah && !this.mengantar) dorong(this.singgah.x, this.singgah.z, 1.9)
    for (const l of lapang) {
      const k = l.kotak && keluarKotak(l, this.pos)
      if (k) { this.pos.x = k.x; this.pos.z = k.z } else if (!l.kotak) dorong(l.x, l.z, l.jari)
    }
    for (const o of this.warga.halang()) dorong(o.x, o.z, o.r)
  }
  /** Unta berjalan sendiri ke tempat menunggu selama kegiatan dan kisah. */
  private parkir(dt: number) {
    this.mundur = false
    this.kemudi = 'jalan'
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
    const t = this.tuju
    if (!t) return
    const lurus = Math.hypot(t.x - this.pos.x, t.z - this.pos.z), jarak = this.peta ? this.peta.jarak(this.keKitab(), this.pos) : Math.abs(t.u - this.u) * PANJANG
    const arah = this.peta ? this.peta.langkah(this.keKitab(), this.pos, 9) : jarak < 10 ? t : diJalur(this.u + (Math.sign(t.u - this.u) * 8) / PANJANG)
    const mata = this.menunggang ? this.kamera.getWorldDirection(this.v) : this.v.subVectors(this.lihatKe, this.lihatDari), lihat = Math.atan2(mata.x, mata.z)
    const sudut = Math.atan2(arah.x - this.pos.x, arah.z - this.pos.z) - lihat
    this.opsi.onPandu({ sudut: Math.atan2(Math.sin(sudut), Math.cos(sudut)), jarak: Math.max(jarak, lurus) })
  }

  /** Kamera mengikuti dari belakang menurut lengkung jalur. langsung = tanpa peralihan. */
  private arahKamera(k: number, lembut = false) {
    if (this.peta) return this.arahKameraBebas(k, lembut)
    // Saat pindah ke belakang unta, kameranya berangkat pelan supaya tidak menyentak. Yang dipandang tetap mengikuti untanya.
    const kl = k
    if (k < 1) k *= halus(-0.15, 2, this.jam - this.balikSejak)
    // Kalau untanya berjalan ke arah kamera, jaraknya ditambah dan yang dipandang adalah tanah di depan untanya, supaya tujuannya terlihat.
    const h = this.hadapKamera
    h.muka = campur(h.muka, h.ya ? 1 : 0, kl)
    const tegak = this.kamera.aspect < 0.8, jauh = (tegak ? 11 : 9) + h.muka * 2.5
    const sisa = this.arah > 0 ? jauh : Math.min(jauh, Math.max(1, (1 - this.u) * PANJANG - 3))
    // Di lembah yang lebar, kamera ikut bergeser ke sisi unta supaya untanya tidak terdorong ke tepi layar.
    const gunung = mendaki(this.u), p = diJalur(this.u), sisi = sisiJalur(this.pos, p) * (tegak ? 0.9 : 0.7) * (1 - gunung)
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
    const depan = campur(0.75 * (1 - 0.8 * w), -0.6, h.muka)
    this.v.set(campur(this.pos.x, m.x - m.az * sisi, depan), campur(this.pos.y, m.y, depan) + campur(tegak ? 1.2 : 1.7, 0.8, w), campur(this.pos.z, m.z + m.ax * sisi, depan))
    this.lihatKe.lerp(this.v, kl)
    if (k === 1 && !lembut) this.pasangKamera(1)
  }
  /**
   * Kamera di babak yang bisa dijelajahi. Selama analognya didorong ke samping, kameranya berputar pelan menyusul unta, jadi pemain bisa mengelilingi sebuah tempat.
   * Kalau untanya berjalan ke arah kamera, kameranya tidak berputar. Setelah analognya dilepas, arahnya dibiarkan.
   */
  private arahKameraBebas(k: number, lembut: boolean) {
    const e = this.edar, h = this.hadapKamera, s = this.samping, tegak = this.kamera.aspect < 0.8, p = this.pos, laju = Math.min(1, k * this.cepat)
    const beda = selisih(e.sudut, this.hadap + Math.PI), depan = halus(2.5, 1.8, Math.abs(beda))
    if (e.mau !== null) { const d = selisih(e.sudut, e.mau); e.sudut += d * (k === 1 ? 1 : laju * halus(-0.15, 1.4, this.jam - this.balikSejak)); if (Math.abs(d) < 0.02) e.mau = null }
    else if (this.sasaran && this.disetir) e.sudut += Math.sin(beda) * depan * e.susul * laju * campur(campur(0.62, 0.3, e.belok), 0.85, e.bantu)
    else if (this.sasaran) e.sudut += beda * laju * 0.5
    h.muka = campur(h.muka, h.ya ? 1 : 0, k)
    if (this.sasaran || !this.unta.sibuk) s.ya = false
    s.kini = campur(s.kini, s.ya ? s.arah : 0, k)
    const w = Math.abs(s.kini), a = (this.sudutKamera = e.sudut + s.kini * 1.05), sx = Math.sin(a), sz = Math.cos(a), penuh = ((tegak ? 11 : 9) + h.muka * 2.5) * (1 - 0.32 * w)
    // Kameranya mendekat kalau di belakang unta ada bangunan, supaya tidak masuk ke dalamnya.
    let jauh = penuh
    for (let d = 1.5; d < penuh; d += 0.5) if (this.dalamBangunan(p.x + sx * d, p.z + sz * d, p.y + (tegak ? 5 : 4))) { jauh = Math.max(3, d - 0.7); break }
    this.jarakKamera = campur(this.jarakKamera, jauh, jauh < this.jarakKamera ? Math.min(1, k * 3.5) : k)
    const j = this.jarakKamera, x = p.x + sx * j, z = p.z + sz * j
    let naik = Math.max((tegak ? 5.2 : 4.1) * (1 - 0.35 * w) + jepit(1 - j / penuh, 0, 1) * 1.6, tinggi(x, z) + 1.5 - p.y)
    for (const t of [0.3, 0.55, 0.8]) { const n = tinggi(campur(p.x, x, t), campur(p.z, z, t)) + 0.5 - p.y - 1.6; if (n > 0) naik = Math.max(naik, 1.6 + n / t) }
    this.naikKamera = campur(this.naikKamera, naik, k)
    this.lihatDari.set(x, p.y + this.naikKamera, z)
    const m = campur(3 * (1 - 0.8 * w), -2.4, h.muka)
    this.lihatKe.lerp(this.v.set(p.x - sx * m, p.y + campur(tegak ? 1.2 : 1.7, 0.8, w), p.z - sz * m), k)
    if (k === 1 && !lembut) this.pasangKamera(1)
  }
  /** Benar kalau titik ini di dalam rumah, Ka'bah, atau masjid yang lebih tinggi dari kameranya. */
  private dalamBangunan(x: number, z: number, y: number) { return lapang.some((l) => (l.kotak ? tinggi(l.x, l.z) + l.kotak.t > y && !!keluarKotak(l, { x, z }, 0.8) : !!l.rumah && Math.hypot(x - l.x, z - l.z) < l.jari - 1.5)) }
  private pasangKamera(k: number) {
    this.kejar.lerp(this.lihatDari, k)
    this.arahPandang.lerp(this.lihatKe, k)
    this.kamera.position.copy(this.kejar)
    this.kamera.lookAt(this.arahPandang)
  }
  private arahPandang = new T.Vector3()
  private mata = new T.Vector3()

  /** Menempelkan kamera ke mata pemain di punggung unta. Ayunan langkahnya terasa, tetapi kecil supaya tidak membuat pusing. */
  private naiki(dt: number) {
    const t = this.tunggang, { unta, mata } = this, goyang = this.tenang.matches ? 0 : 1, k = 1 - Math.exp(-dt * 5), jalan = this.laju > 0.6, jari = this.kendali.tahan
    if (!this.menunggang) {
      // Kameranya berangkat dari tempatnya sekarang, tidak kembali dulu ke belakang unta.
      if (t.lekat) { this.kejar.copy(this.kamera.position); this.arahPandang.copy(this.kejar).addScaledVector(this.kamera.getWorldDirection(this.v), 9); t.lekat = 0 }
      return
    }
    if (!t.lekat) { t.arah = this.hadap; t.tengok = { y: 0, p: 0 }; t.kitab = 0 }
    t.lekat = goyang ? Math.min(1, t.lekat + dt / 0.9) : 1
    // Begitu untanya berjalan, pandangannya kembali ke depan.
    if (jalan && !(jari && jari !== this.jariJalan)) { const s = Math.exp(-dt * 1.8); t.tengok.y *= s; t.tengok.p *= s }
    // Yang dipandang saat berhenti: orang yang diajak bicara, atau kitab yang sudah di depan mata.
    const orang = this.obrolan && this.warga.letak(this.obrolan.i), pos = orang ?? this.tuju, kitab = !!orang || (this.dekat && !jalan && !!pos && this.kemudi !== 'kekang'), j = diJalur(this.u + (this.arah * 9) / PANJANG)
    t.kitab = campur(t.kitab, kitab ? 1 : 0, 1 - Math.exp(-dt * 2.4))
    if (this.peta) j.y = tinggi(this.pos.x + Math.sin(this.hadap) * 9, this.pos.z + Math.cos(this.hadap) * 9)
    t.lereng = campur(t.lereng, Math.atan((j.y - this.pos.y) / 9) * 0.75 * Math.max(0, this.searah()), 1 - Math.exp(-dt * 2))
    t.arah = putarDekat(t.arah, this.hadap, k)
    const kesana = pos ? Math.atan2(Math.sin(Math.atan2(pos.x - this.pos.x, pos.z - this.pos.z) - t.arah), Math.cos(Math.atan2(pos.x - this.pos.x, pos.z - this.pos.z) - t.arah)) : 0
    const a = t.arah + t.tengok.y + (orang ? kesana * 0.92 : jepit(kesana, -0.8, 0.8) * 0.55) * t.kitab + unta.menoleh * 0.5 - unta.merumput * 0.3
    const p = jepit(TUNDUK + t.lereng * (1 - t.kitab) + t.tengok.p - 0.12 * t.kitab - unta.merumput * 0.5 - Math.abs(unta.menoleh) * 0.16 - unta.condong * 0.4 * goyang, -1.2, 0.9)
    unta.mata(mata, goyang)
    const w = halus(0, 1, t.lekat), ke = this.v.set(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)).multiplyScalar(9).add(mata)
    this.kamera.position.lerpVectors(this.kejar, mata, w)
    this.kamera.lookAt(ke.lerp(this.arahPandang, 1 - w))
    this.kamera.rotateZ(-unta.oleng * 0.5 * goyang * w)
  }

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
   * ke = berapa kali pemandangan yang sama sudah berturut-turut, supaya kameranya mendekat sedikit demi sedikit. halaman = gambar yang tampil di halaman kitabnya.
   */
  sorot(jenis: Adegan | null, ke = 0, ruang: Ruang | null = null, halaman: GambarHalaman | null = null) {
    this.ruang = ruang
    this.penanda[this.selesai]?.gambar(halaman)
    if (!jenis) {
      if (!this.pandang) return
      if (this.jejakJauh) this.jejak.hapus()
      this.pandang = this.tepi = this.sudutKitab = this.geserTengara = this.jejakJauh = null
      this.arahKamera(1, true)
      return this.potong(this.lihatDari)
    }
    this.sasaran = null
    const baru = !this.pandang
    this.pandang = { jenis, ke, dari: new T.Vector3(), lihat: new T.Vector3() }
    // Selama kisahnya berjalan, masjidnya dibangun sedikit demi sedikit di setiap kalimat. Ka'bah di Bab 2 langsung tampak jadi.
    if (jenis === 'tengara') this.tengara?.bangun?.(Math.min(1, (ke + 1) / 3), this.tenang.matches)
    // Kembali ke kalimat sebelumnya berarti Ka'bahnya belum dibangun lagi.
    else if (this.tengara?.sekaligus && this.selesai < this.tengara.jadi!) this.tengara.bangun!(0)
    if (baru) this.menepi()
    this.hitungPandang()
    this.potong(this.pandang.dari)
  }
  /** Selama kisah, unta menepi di jalur: tidak di depan kitab, tidak di atas hasil kegiatan, dan kalau bisa di luar gambar. */
  private menepi() {
    const p = letakPos[Math.min(this.selesai, letakPos.length - 1)], k = this.karya?.pusat, dari = new T.Vector3(), lihat = new T.Vector3()
    if (this.karya) this.bingkaikan(this.karya, dari, lihat)
    // Dari sudut mana pun Ka'bah atau masjidnya disorot, setidaknya ada satu sudut yang tidak memuat untanya.
    const tengara = this.peta && this.tengara, a = new T.Vector3(), b = new T.Vector3()
    const terlihat = (t: { x: number; z: number }) => !!tengara && SUDUT_TENGARA.every((g) => { this.bingkaiTengara(tengara, g, a, b); return this.untaMasuk(a, b, t) })
    const jarak = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z)
    // Begitu juga dengan kitabnya. Tanpa ini, kepala untanya mengintip di tepi layar rebah.
    const j = diJalur(p.u), depan = Math.atan2(j.x - p.x, j.z - p.z), luarGambar = this.setengahLebar()
    const kitabBersih = (t: Letak) => p.u === 1 || SUDUT_KITAB.some((g) => { this.bingkaikan(this.bingkaiKitab(p, depan + g), a, b); return this.sudutUnta(a, p, t) > luarGambar })
    const nilai = (t: Letak) => {
      const tengah = [0.25, 0.5, 0.75, 1].map((n) => ({ x: campur(this.pos.x, t.x, n), z: campur(this.pos.z, t.z, n) }))
      const injak = tengah.some((m) => (k && jarak(m, k) < 2.4) || jarak(m, p) < 1.8)
      return jarak(t, this.pos) + (jarak(t, p) < 4.7 ? 90 : 0) + (injak ? 40 : 0) + (this.karya && this.untaMasuk(dari, lihat, t) ? 30 : 0) + (terlihat(t) ? 30 : 0) + (kitabBersih(t) ? 0 : 25)
    }
    if (nilai({ x: this.pos.x, z: this.pos.z, arah: this.hadap }) === 0) return
    // Pelataran gua sempit, jadi untanya selalu menunggu di mulut gua, di tempat yang sama dengan saat dunia hening.
    const keliling = this.peta && Array.from({ length: 48 }, (_, i) => { const a = i * 1.257, r = 5.2 + i * 0.24; return { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r } }).filter((t) => luar(t.x, t.z) < -0.7 && !lapang.some((l) => (l.kotak ? keluarKotak(l, t) : Math.hypot(l.x - t.x, l.z - t.z) < l.jari)))
    const ke = (t: { x: number; z: number }) => ({ ...t, arah: Math.atan2(p.x - t.x, p.z - t.z) })
    if (keliling?.length || p.u === 1) { this.tepi = ke(keliling?.length ? keliling.reduce((a, b) => (nilai(b) < nilai(a) ? b : a)) : depanGua()); return }
    const urut = [4.9, 7, 9.5, 12, 15].flatMap((n) => [-n, n]).map((n) => ke(diSamping(p.u + n / PANJANG, 0))).map((t) => ({ t, n: nilai(t) })).sort((a, b) => a.n - b.n).map(({ t }) => t)
    // Sudut yang bebas dari unta belum tentu bebas dari tenda. Jadi tempatnya dicoba bersama sudut kitab yang nanti benar-benar dipakai.
    const cocok = (t: ReturnType<typeof ke>) => { this.tepi = t; this.bingkaikan(this.bingkaiKitab(p, this.pilihSudut(p)), a, b); return this.sudutUnta(a, p, t) > luarGambar }
    this.tepi = ((this.kemah || this.makkah) && urut.slice(0, 6).find(cocok)) || urut[0]
  }
  /** Benar kalau unta pemain masuk ke gambar. Unta itu milik pemain, jadi tidak ikut tersorot saat kisahnya menyebut perjalanan atau unta orang lain. */
  private untaMasuk(dari: T.Vector3, lihat: T.Vector3, u: { x: number; z: number } = this.tepi ?? this.pos) {
    // Tundukan kameranya ikut dihitung. Kalau hanya dari arah mendatar, unta di tepi gambar disangka sudah di luar.
    const kx = lihat.x - dari.x, ky = lihat.y - dari.y, kz = lihat.z - dari.z, datar = Math.hypot(kx, kz) || 1e-6, px = u.x - dari.x, pz = u.z - dari.z
    const dalam = (px * kx + (tinggi(u.x, u.z) + 1.2 - dari.y) * ky + pz * kz) / Math.hypot(datar, ky), samping = Math.abs(px * kz - pz * kx) / datar
    return samping < dalam * Math.tan((this.lensa() * Math.PI) / 360) * this.kamera.aspect + 1.8
  }
  /** Setengah lebar gambar, dalam radian, ditambah sedikit jarak aman. */
  private setengahLebar() { return Math.atan(Math.tan((this.lensa() * Math.PI) / 360) * this.kamera.aspect) + 0.05 }
  /** Seberapa jauh unta pemain dari tengah gambar, dalam radian. Yang dihitung ekor, badan, leher, dan kepalanya, karena kepalanya 2 meter di depan badannya. Unta yang menepi menghadap ke kitab. */
  private sudutUnta(dari: { x: number; z: number }, kitab: { x: number; z: number }, u: Letak) {
    const a = u.arah ?? Math.atan2(kitab.x - u.x, kitab.z - u.z), kx = kitab.x - dari.x, kz = kitab.z - dari.z
    return Math.min(...[-1.1, 0.2, 1.3, 2.1].map((m) => { const x = u.x + Math.sin(a) * m - dari.x, z = u.z + Math.cos(a) * m - dari.z; return Math.abs(Math.atan2(x * kz - z * kx, x * kx + z * kz)) - Math.atan(0.75 / Math.max(0.4, Math.hypot(x, z))) }))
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
    const j = diJalur(p.u), depan = Math.atan2(j.x - p.x, j.z - p.z), kemah = this.untaKemah(), lain = kemah ?? this.hijrah?.penanda?.tempat.titik(0, 0), /** Kambing, barang perkemahan, dan unta musafir juga tidak boleh tampak di belakang nama. */ ramai = lapang.find((l) => l.nama === 'kandang' || l.nama === 'kemah' || l.nama === 'rehat'), dari = new T.Vector3(), lihat = new T.Vector3(), kitab = new T.Vector3()
    // Cahaya pelita selalu menghadap kamera, jadi garis pandangnya perlu tahu kameranya.
    this.sinar.camera = this.kamera
    const benda = [...this.bekas, this.kemah?.grup, this.kampung?.grup, this.padang?.grup, this.makkah?.grup, this.hijrah?.grup].filter((g) => !!g)
    // Unta yang sudah di luar gambar tidak perlu lebih jauh lagi. Layar rebah lebih lebar, jadi batasnya ikut lebar layar.
    const luarGambar = Math.max(0.75, this.setengahLebar()), unta = this.tepi ?? { x: this.pos.x, z: this.pos.z, arah: this.hadap }
    /** Titik-titik di sepanjang tali jemuran. Talinya terlalu tipis untuk garis pandang di bawah, jadi diperiksa menurut letaknya. */
    const tali = this.bekas.flatMap((g) => (g.userData.tali ?? []) as { x: number; z: number }[])
    const rumah = letakRumah()
    const nilai = (geser: number) => {
      this.bingkaikan(this.bingkaiKitab(p, depan + geser), dari, lihat)
      const kx = p.x - dari.x, kz = p.z - dari.z, jauh = Math.hypot(kx, kz)
      const beda = (u: { x: number; z: number }, r = 1.7) => { const ux = u.x - dari.x, uz = u.z - dari.z; return Math.abs(Math.atan2(ux * kz - uz * kx, ux * kx + uz * kz)) - Math.atan(r / Math.max(0.5, Math.hypot(ux, uz))) }
      const jemuran = tali.some((t) => { const maju = ((t.x - dari.x) * kx + (t.z - dari.z) * kz) / jauh; return maju > 0 && maju < jauh + 1 && beda(t, 0.1) < Math.atan(1.9 / jauh) })
      // Garis pandang ke kiri, tengah, dan kanan kitab, di dua ketinggian.
      const halang = [-0.7, 0, 0.7].some((s) => [0.5, 1.3].some((y) => {
        kitab.set(p.x - (kz / jauh) * s, p.y + y, p.z + (kx / jauh) * s).sub(dari)
        this.sinar.set(dari, this.v.copy(kitab).normalize())
        this.sinar.far = kitab.length() - 0.9
        return this.sinar.intersectObjects(benda, true).length > 0
      }))
      this.sinar.far = Infinity
      // Unta di perkemahan dan batu penanda jalan boleh terlihat, asalkan tidak bertumpuk dengan nama di atas kitab. Kalau bertumpuk, namanya disembunyikan.
      return Math.min(this.sudutUnta(dari, p, unta), luarGambar, lain ? beda(lain) + 0.25 : 9) - Math.abs(geser) * 0.12 - (halang ? 2 : 0) - (jemuran ? 1 : 0) - (kemah && this.segarisUnta(kx, kz, kemah, kemah.hadap, dari) ? 1.5 : 0) - (ramai && beda(ramai, ramai.jari) < Math.atan(1.7 / jauh) ? 1 : 0)
        // Rumah tidak boleh persis di belakang kitab dan nama beliau ﷺ. Makin dekat rumahnya, makin dihindari.
        - Math.max(0, ...rumah.map((l) => (beda(l, 4.4) < Math.atan(1.8 / jauh) ? 0.95 * jepit(1.35 - Math.hypot(l.x - dari.x, l.z - dari.z) / 90, 0, 1) : 0)))
    }
    // Kitab di depan perkemahan dilihat dari samping, karena dari jalan tendanya selalu ada di belakang nama.
    const sudut = kemah && Math.hypot(ramai!.x - p.x, ramai!.z - p.z) < 12 ? [...SUDUT_KITAB, 1.5, -1.5, 1.8, -1.8] : this.makkah ? [...SUDUT_KITAB, 1.5, -1.5] : SUDUT_KITAB
    return depan + sudut.map((g) => [g, nilai(g)]).reduce((a, b) => (b[1] > a[1] + 0.01 ? b : a))[0]
  }
  /** Perpindahan yang jauh langsung dipotong, seperti di film. Kamera yang melesat jauh membuat pusing dan bisa menembus bukit. */
  private potong(ke: T.Vector3) {
    if (!this.tenang.matches && this.kamera.position.distanceTo(ke) < 20) return
    if (this.pandang) { this.lihatDari.copy(this.pandang.dari); this.lihatKe.copy(this.pandang.lihat) }
    else if (this.amatan) { this.lihatDari.copy(this.sudutAmatan.dari); this.lihatKe.copy(this.sudutAmatan.ke) }
    this.pasangKamera(1)
    if (this.menunggang) { Object.assign(this.tunggang, { lekat: 1, arah: this.hadap, kitab: 0, tengok: { y: 0, p: 0 } }); this.kamera.fov = this.lensaKini() }
  }
  private bingkaiTengara(t: Tengara, putar: number, dari: T.Vector3, lihat: T.Vector3, rapat = 1) {
    const b = t.bingkai()
    this.bingkaikan({ ...b, dari: b.dari.clone().applyAxisAngle(ATAS, putar) }, dari, lihat, rapat)
  }
  /** Pandangan dari dekat kitab ke bagian padang yang paling lapang: tanpa rumah, tanpa bangunan, dan tanpa unta pemain. */
  private pandangPadang(p: { x: number; z: number }, naik: number) {
    const titik = (a: number, maju: number, sisi = 0) => new T.Vector3(p.x + Math.sin(a) * maju + Math.cos(a) * sisi, 0, p.z + Math.cos(a) * maju - Math.sin(a) * sisi)
    const pandangan = (a: number) => { const dari = titik(a, 4), lihat = titik(a, 17); dari.y = tinggi(dari.x, dari.z) + naik; lihat.y = tinggi(lihat.x, lihat.z) + 0.6; return { dari, lihat } }
    // Tenda dan unta musafir juga dihindari, supaya untanya tidak disangka unta yang sedang dicari di kisah Arafah.
    const rumah = lapang.filter((l) => l.rumah || l.nama === 'rehat'), nilai = (a: number) => {
      let n = 0
      for (let m = 5; m <= 45; m += 2.5, n++) { const q = titik(a, m); if (luar(q.x, q.z) > 34 || lapang.some((l) => Math.hypot(l.x - q.x, l.z - q.z) < l.jari + 1)) break }
      const { dari, lihat } = pandangan(a)
      return n - (this.untaMasuk(dari, lihat) ? 40 : 0) - 20 * rumah.filter((l) => { const x = l.x - dari.x, z = l.z - dari.z; return (x * Math.sin(a) + z * Math.cos(a)) / Math.hypot(x, z) > 0.72 }).length
    }
    const a = Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2).reduce((x, y) => (nilai(y) > nilai(x) ? y : x))
    return { ...pandangan(a), a, titik }
  }
  /** Mencetak jejak seekor unta yang menjauh ke padang, dan mengarahkan kamera ke sana. Untanya sendiri tidak ada. */
  private buatJejakJauh(p: { x: number; z: number }) {
    const { dari, lihat, a, titik } = this.pandangPadang(p, 2.3), belok = (m: number) => Math.sin(m * 0.13) * 0.06 * m
    this.jejak.hapus()
    // Yang jauh dicetak lebih dulu, karena jejak yang lama lebih pudar.
    for (let m = 46, i = 0; m > 4.6; m -= 0.5, i++) { const q = titik(a, m, belok(m) + (i % 2 ? 0.26 : -0.26)); this.jejak.pijak(q.x, q.z, a + Math.atan(belok(m + 0.5) - belok(m - 0.5)), i % 4) }
    return { dari, lihat }
  }
  private hitungPandang() {
    const { jenis, ke, dari, lihat } = this.pandang!, p = letakPos[Math.min(this.selesai, letakPos.length - 1)], rapat = 1 - 0.06 * ke
    const tanah = (jeda: number) => { dari.y = Math.max(dari.y, tinggi(dari.x, dari.z) + jeda) }
    if (jenis === 'karya' && this.karya) return this.bingkaikan(this.karya, dari, lihat, rapat)
    if (jenis === 'jejak') {
      this.jejakJauh ??= this.buatJejakJauh(p)
      dari.copy(this.jejakJauh.dari)
      lihat.copy(this.jejakJauh.lihat)
      return tanah(1.6)
    }
    if (jenis === 'padang') {
      const q = this.pandangPadang(p, 5.5)
      dari.copy(q.dari)
      lihat.copy(q.lihat)
      return tanah(3)
    }
    if ((jenis === 'tengara' || jenis === 'bahan') && this.tengara) {
      const { tengara } = this, putar = (g: number) => this.bingkaiTengara(tengara, g, dari, lihat, rapat)
      this.geserTengara ??= SUDUT_TENGARA.find((g) => { putar(g); return !this.untaMasuk(dari, lihat) }) ?? 0
      return putar(this.geserTengara)
    }
    if (jenis === 'kampung') {
      // Rumah-rumah yang paling dekat, dilihat dari arah pintunya, yaitu dari jalan di depannya.
      const l = letakRumah().reduce((a, b) => (Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(b.x - p.x, b.z - p.z) ? a : b)), q = l.ke ? { x: l.ke[0], z: l.ke[1] } : diSamping(l.u, 0), d = Math.hypot(q.x - l.x, q.z - l.z) || 1
      lihat.set(l.x, tinggi(l.x, l.z) + 1.6, l.z)
      dari.set(l.x + ((q.x - l.x) / d) * 21, lihat.y + 5.5, l.z + ((q.z - l.z) / d) * 21)
      return tanah(3)
    }
    if (jenis === 'warga') {
      const b = this.warga.bingkaiRumah(p)
      if (b) { this.bingkaikan(b, dari, lihat, rapat); return tanah(1.2) }
    }
    if (jenis === 'gunung' && p.u === 1) {
      // Kitabnya ada di dalam gua, jadi yang diperlihatkan mulut guanya dari luar. Arahnya digeser kalau untanya ikut terlihat.
      const a = Math.atan2(p.x, p.z), pusat = new T.Vector3(p.x - Math.sin(a) * 4, p.y + (this.kamera.aspect > 1.2 ? 2.2 : 2.9), p.z - Math.cos(a) * 4)
      for (const g of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
        this.bingkaikan({ pusat, dari: new T.Vector3(Math.sin(a + g), 0.1, Math.cos(a + g)), lebar: 9, tinggi: 11.5 }, dari, lihat, rapat)
        if (!this.untaMasuk(dari, lihat)) return
      }
      return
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
      // Dari atas kitab, memandang ke sisa jalan yang paling panjang. Di kaki gunung selalu ke lembah, bukan ke lerengnya.
      const arah = p.u < 0.5 && !this.gunung ? 1 : -1, m = diJalur(p.u + (arah * 34) / PANJANG)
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
    this.bingkaikan(jenis === 'lembaran' ? { pusat: new T.Vector3(p.x, p.y + 1.12, p.z), dari: new T.Vector3(Math.sin(a), 0.8, Math.cos(a)), lebar: 1.9, tinggi: 2.1 } : this.bingkaiKitab(p, a), dari, lihat, jenis === 'kitab' ? rapat * (this.muatKitab()?.mundur ?? 1) : rapat)
  }

  /** Selama kegiatan, gambar digeser ke atas supaya barangnya tidak tertutup teks di bawah layar. */
  private angkatGambar(dt: number) {
    const lebar = this.kamera.aspect > 1.2
    const mau = this.amatan ? (this.pendek() ? 0 : !this.untaIkut ? 0.12 : lebar ? 0.04 : 0.24) : this.obrolan ? (this.pendek() ? 0 : this.menunggang ? 0.1 : 0.19) : this.menunggang ? 0 : this.pandang ? (this.pendek() ? 0.16 : (this.pandang.jenis === 'kitab' && this.muatKitab()?.naik) || 0.13 + 0.6 * Math.max(0, 0.625 - (this.ruang?.bawah ?? Infinity) / this.ukuran.t)) : !this.kegiatan ? 0 : this.pendek() ? 0.03 : 0.09, lensa = this.lensaKini(), k = 1 - Math.exp(-dt * 3)
    // Kalau kartunya ada di kanan, yang dilihat digeser ke kiri. Begitu di HP rebah, dan saat unta pemain ikut dilihat di layar lebar.
    const sisi = !this.jeda ? 0 : this.pendek() ? 0.23 : this.untaIkut && lebar ? 0.17 : 0
    if (Math.abs(mau - this.angkat) < 0.001 && Math.abs(sisi - this.kesisi) < 0.001 && Math.abs(lensa - this.kamera.fov) < 0.05) return
    this.kesisi = campur(this.kesisi, sisi, k)
    this.angkat = campur(this.angkat, mau, k)
    this.kamera.fov = campur(this.kamera.fov, lensa, k)
    this.pasangLensa()
  }
  private pasangLensa() {
    const { l, t } = this.ukuran
    this.kamera.setViewOffset(l, t, this.kesisi * l, this.angkat * t, l, t)
  }
  private angkat = 0
  private kesisi = 0

  private keLayar(p: T.Vector3) {
    const v = this.v.copy(p).project(this.kamera), k = this.kanvas.getBoundingClientRect()
    return { x: k.left + ((v.x + 1) / 2) * k.width, y: k.top + ((1 - v.y) / 2) * k.height, tampak: v.z < 1 }
  }
  /** Tidak tertutup tombol. Di HP tegak tombol pandangan ada di baris kedua, dan kitab yang jauh bisa tepat di belakangnya. */
  private bebas(q: Titik) { return document.elementFromPoint(q.x, q.y) === this.kanvas }
  /** Titik awal dan akhir sentuhan yang benar, dalam piksel. Dipakai petunjuk tangan dan uji otomatis. */
  petunjuk() {
    if (this.tunggu) return null
    const k = this.kanvas.getBoundingClientRect()
    if (!this.kegiatan) {
      const t = this.tuju
      if (!t) return null
      if (Math.hypot(t.x - this.pos.x, t.z - this.pos.z) < 13) {
        const dari = this.keLayar(new T.Vector3(t.x, t.y + 0.5, t.z))
        // Setelah berkeliling, atau di jalan yang menikung, kitab yang dekat pun bisa berada di luar layar.
        if (dari.tampak && dari.x > k.left + 30 && dari.x < k.right - 30 && dari.y > k.top + 60 && dari.y < k.bottom - 30 && this.bebas(dari)) return { dari, ke: undefined }
        const lain = this.peta ? this.tunjukSisi(k) : this.tunjukSejajar(k, t)
        if (this.peta || lain.tampak) return { dari: lain, ke: undefined }
      }
      // Titik di depan unta, agak ke samping supaya tidak tertutup badannya.
      let dari = { x: 0, y: 0, tampak: false }
      for (const [m, sisi] of [[15, 1.9], [15, -1.9], [9, 1.9], [9, -1.9], [5, 1.5], [5, -1.5], [3, 0]]) {
        // Tidak melewati kitabnya.
        let p = diSamping(this.u + (Math.sign(t.u - this.u) * Math.min(m, Math.max(3, Math.abs(t.u - this.u) * PANJANG))) / PANJANG, sisi)
        if (this.peta) { const q = this.peta.langkah(this.keKitab(), this.pos, m), d = Math.hypot(q.x - this.pos.x, q.z - this.pos.z) || 1; p = { x: q.x - ((q.z - this.pos.z) / d) * sisi, z: q.z + ((q.x - this.pos.x) / d) * sisi } }
        dari = this.keLayar(new T.Vector3(p.x, tinggi(p.x, p.z) + 0.1, p.z))
        // Kalau di titik itu ada orang yang bisa disapa, ketukannya membuka percakapan, bukan berjalan. Jadi dicari titik lain.
        if (this.dekatWarga !== null && this.warga.kena(this.bidik(dari.x, dari.y)) === this.dekatWarga) continue
        if (dari.x > k.left + 50 && dari.x < k.right - 70 && dari.y > k.top + 90 && dari.y < k.bottom - 60 && this.bebas(dari)) break
      }
      dari.tampak &&= dari.x > k.left && dari.x < k.right && dari.y > k.top + 60 && dari.y < k.bottom && this.bebas(dari)
      if (!this.peta && !dari.tampak) dari = this.tunjukTanah(k, t)
      if (this.peta && !dari.tampak) dari = this.tunjukSisi(k)
      return { dari, ke: undefined }
    }
    const i = this.kegiatan.isyarat()
    if (!i) return null
    if (i === 'geser-atas') return { dari: { x: k.left + k.width / 2, y: k.top + k.height * 0.7, tampak: true }, ke: { x: k.left + k.width / 2, y: k.top + k.height * 0.38, tampak: true } }
    if (i === 'periksa') { const t = this.opsi.tombolPeriksa(); return t && { dari: { x: t.x, y: t.y, tampak: true }, ke: undefined } }
    return { dari: this.keLayar(i.dari), ke: i.ke && this.keLayar(i.ke) }
  }
  /** Kitabnya di luar layar, di jalan biasa: yang ditunjuk jalan di sebelah kitab itu. Ketukan di sana membawa unta ke kitabnya. */
  private tunjukSejajar(k: DOMRect, t: { x: number; z: number; u: number }) {
    const sisi = sisiJalur(t, diJalur(t.u))
    for (const s of [0.6, 0.3, 0, -0.3]) for (const m of [SEJAJAR - 0.6, 0, 0.6 - SEJAJAR]) {
      const p = diSamping(t.u + (Math.sign(this.arah) * m) / PANJANG, sisi * s), q = this.keLayar(new T.Vector3(p.x, tinggi(p.x, p.z) + 0.1, p.z))
      if (q.tampak && q.x > k.left + 40 && q.x < k.right - 40 && q.y > k.top + 90 && q.y < k.bottom - 60 && this.bebas(q)) return q
    }
    return { x: 0, y: 0, tampak: false }
  }
  /** Dari punggung unta, jalan yang menikung bisa keluar dari layar. Ketukan di luar jalan membawa unta ke titik jalan terdekatnya, jadi yang ditunjuk tanah mana pun yang membuatnya maju. */
  private tunjukTanah(k: DOMRect, t: { u: number }) {
    const mata = this.kamera.getWorldDirection(this.v), depan = Math.atan2(mata.x, mata.z)
    for (const jauh of [6, 9, 13, 4]) for (const g of [0, 0.2, -0.2, 0.4, -0.4]) {
      const x = this.pos.x + Math.sin(depan + g) * jauh, z = this.pos.z + Math.cos(depan + g) * jauh
      if ((terdekat(x, z).u - this.u) * Math.sign(t.u - this.u) * PANJANG < 1.5) continue
      const q = this.keLayar(new T.Vector3(x, tinggi(x, z) + 0.1, z))
      if (q.tampak && q.x > k.left + 40 && q.x < k.right - 40 && q.y > k.top + 90 && q.y < k.bottom - 40 && this.bebas(q)) return q
    }
    return { x: 0, y: 0, tampak: false }
  }
  /** Kitabnya di luar layar: yang ditunjuk tanah di sisi unta, ke arah kitabnya. Setelah diketuk, untanya membelok ke sana dan kameranya ikut. */
  private tunjukSisi(k: DOMRect) {
    const depan = this.menunggang ? this.hadap : this.edar.sudut + Math.PI, s = Math.sign(selisih(depan, this.hadapRute())) || 1
    let dari = { x: 0, y: 0, tampak: false }
    for (const g of [1.25, 0.95, 0.65, 0.35]) {
      const t = this.peta!.bisa(this.pos.x + Math.sin(depan + s * g) * 5.5, this.pos.z + Math.cos(depan + s * g) * 5.5)
      if (Math.hypot(t.x - this.pos.x, t.z - this.pos.z) < 2.5) continue
      dari = this.keLayar(new T.Vector3(t.x, tinggi(t.x, t.z) + 0.1, t.z))
      dari.tampak &&= dari.x > k.left + 40 && dari.x < k.right - 40 && dari.y > k.top + 90 && dari.y < k.bottom - 40 && this.bebas(dari)
      if (dari.tampak) break
    }
    return dari
  }
  /** Arah analog yang membawa unta ke kitab. */
  private geserKeKitab(u: number): Titik {
    if (this.dekat) return { x: 0, y: 1 }
    if (!this.peta) return (u - this.u) * this.arah >= 0 ? { x: 0, y: 1 } : this.menunggang ? { x: 1, y: 0 } : { x: 0, y: -1 }
    const d = selisih(this.menunggang ? this.hadap : this.edar.sudut + Math.PI, this.hadapRute(9))
    return Math.abs(d) < 0.6 ? { x: 0, y: 1 } : this.menunggang ? { x: -Math.sign(d), y: 0 } : { x: -Math.sin(d), y: Math.cos(d) }
  }
  private tangan(dt: number) {
    this.sepi += dt
    this.senyap = sedangBicara() ? 0 : this.senyap + dt
    if (this.jeda) return this.opsi.onTangan(null)
    const mulai = this.kegiatan?.sabar ?? (this.kegiatan?.segera ? 0.7 : this.pernah || (this.kegiatan && this.sepi > 30) ? 7 : 1.6)
    const t0 = this.tuju, diam = this.main && this.sepi > mulai && this.laju < 0.3
    const tuntun = this.main && !this.kegiatan && !this.tunggu && t0 ? this.opsi.tuntun(this.dekat, this.geserKeKitab(t0.u)) : null
    const p = diam ? tuntun ?? this.petunjuk() : null
    if (!p || ('tampak' in p.dari && !p.dari.tampak)) return this.opsi.onTangan(null)
    const t = this.tenang.matches ? 0 : ((this.sepi - mulai) % 2.4) / 2.4, g = halus(0.2, 0.8, t)
    const ke = p.ke ?? p.dari
    this.opsi.onTangan({ x: campur(p.dari.x, ke.x, g), y: campur(p.dari.y, ke.y, g), tekan: p.ke ? t > 0.12 && t < 0.86 : t % 0.5 > 0.25 })
    // Petunjuk suara menunggu narator selesai, lalu memberi jeda sebentar.
    if (this.sepi > 7.5 + this.ingat * 14 && this.senyap > 2.5 && this.ingat < 2) {
      this.ingat++
      const id = this.kegiatan ? this.kegiatan.bantu : tuntun ? tuntun.ucap : '02-ayo-jalan'
      if (id) this.opsi.onUcap(id, this.kegiatan?.ulangi?.())
    }
  }

  private gambar(ms: number) {
    // Layar 60 Hz melewati satu dari dua gambar.
    if (this.hemat && ms - this.lalu < 30) return
    const dt = Math.min((ms - this.lalu) / 1000, 0.1)
    const langkah = this.hemat ? 'gambar' : this.irama.catat(ms - this.lalu, this.halusNyala || this.rasio > 0.8 || this.langit.surya.castShadow)
    this.hitung++
    this.pencatat?.catat(ms - this.lalu, this.rasio, this.halusNyala, this.irama.batas)
    this.lalu = ms
    if (langkah === 'lewati') return
    if (langkah === 'turunkan') this.turunkan()
    this.jam += dt
    // Setelah layar diputar, sebagian HP terlambat memberi ukuran yang benar. Karena itu ukurannya juga dicek berkala.
    if (this.hitung % 20 === 0 && (this.kanvas.clientWidth !== this.ukuran.l || this.kanvas.clientHeight !== this.ukuran.t)) this.ukur()
    // Selama kegiatan fajar dan jam matahari, langitnya diatur oleh jari pemain.
    const langit = this.kegiatan?.suasana ?? (this.pandang ? this.hasil?.suasana : undefined) ?? this.target
    if (!(this.kegiatan && (this.jenis === 'fajar' || this.jenis === 'waktu'))) this.waktu += (langit - this.waktu) * (1 - Math.exp(-dt * 0.7))
    this.hasil?.kisahkan?.(this.pandang?.jenis === 'karya' ? this.pandang.ke : -1, dt)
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
    else if (this.jeda) this.laju = campur(this.laju, 0, 1 - Math.exp(-dt * 6))
    else if (this.main || this.pergi) { this.jalan(dt); if (this.hitung % 6 === 0) this.ucapDiJalan() }
    else this.laju = 0
    this.pos.y = campur(this.pos.y, tinggi(this.pos.x, this.pos.z) + ((this.kegiatan ?? this.hasil)?.tumpuan?.(this.pos.x, this.pos.z) ?? 0), 1 - Math.exp(-dt * 12))
    this.unta.grup.position.copy(this.pos)
    this.unta.grup.visible = !this.amatan || this.untaIkut || !this.untaMasuk(this.lihatDari, this.lihatKe, this.pos)
    this.unta.grup.rotation.y = this.hadap
    const { turun } = this.unta, sx = Math.sin(this.hadap) * 0.7, sz = Math.cos(this.hadap) * 0.7
    const miring = turun ? Math.atan((tinggi(this.pos.x + sx, this.pos.z + sz) - tinggi(this.pos.x - sx, this.pos.z - sz)) / 1.4) : 0
    // Bangunnya sedikit lebih cepat kalau pemain sudah ingin berjalan, atau kalau untanya harus menyingkir dari kisah.
    // Unta yang berputar di tempat tetap melangkahkan kakinya.
    const putar = this.main && !this.tunggu && !this.kegiatan && !this.pandang && !this.jeda ? Math.abs(this.tunggang.putar) * 0.7 : 0
    this.unta.gerak(dt, this.mundur && this.menunggang ? -Math.max(this.laju, putar) : Math.max(this.laju, putar), this.jam, this.cepat * (this.pandang ? 1.8 : this.sasaran || this.tunggu ? 1.35 : 1), miring)
    this.kemah?.gerak(dt, this.jam)
    this.kampung?.gerak(this.jam, this.waktu)
    // Selama kisahnya diceritakan, tidak ada unta lain di padang.
    if (this.padang?.rehat) this.padang.rehat.unta.grup.visible = !this.pandang
    this.padang?.gerak(dt, this.jam, this.waktu)
    this.makkah?.gerak(this.jam, this.waktu)
    this.hijrah?.gerak(dt, this.jam, this.waktu)
    this.warga.gerak(dt, this.jam, {
      // Selama kisah, dan selama malam, tidak ada siapa-siapa. Kecuali kalimatnya memang tentang penduduk Makkah.
      tampak: this.amatan || (this.kegiatan && this.jenis === 'waktu') ? 'kosong' : this.pandang ? (this.pandang.jenis === 'warga' ? 'rumah' : 'kosong') : this.waktu < 0.4 ? 'kosong' : 'semua',
      kamera: this.kamera.position, unta: this.pos, pemain: this.menunggang ? this.kamera.position : this.unta.letakKepala(this.wajah),
      main: this.main && this.mulai, bicara: this.hitung % 8 ? this.bicara : (this.bicara = sedangBicara()), obrolan: this.obrolan,
    })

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
      else if (this.obrolan && !this.menunggang) this.bingkaiObrolan()
      else if (this.amatan) this.bingkaikan({ ...this.amatan, dari: this.amatan.dari.clone().applyAxisAngle(ATAS, this.geserAmatan) }, this.lihatDari, this.lihatKe)
      else if (this.pandang) { this.hitungPandang(); this.lihatDari.copy(this.pandang.dari); this.lihatKe.copy(this.pandang.lihat) }
      else this.arahKamera(1 - Math.exp(-dt * 2.6))
      this.pasangKamera(1 - Math.exp(-dt * (this.kegiatan || this.tunggu || this.jeda ? 2.4 : this.pandang ? 1.7 : 7)))
      this.naiki(dt)
      this.angkatGambar(dt)
      // `lookAt` memutar kamera tanpa memperbarui matriksnya, padahal letak petunjuk tangan dan pemeriksaan tepi layar untuk tulisan nama memakainya.
      this.kamera.updateMatrixWorld()
      this.tangan(dt)
      if (this.hitung % 5 === 0) this.pandu()
    }
    this.langit.atur(jepit(this.waktu, 0, 1), this.mulai ? this.pos : this.kamera.position, this.kamera.position, this.mentari)
    if (this.halusNyala) {
      if (!this.tenang.matches) this.langit.gerak(this.jam)
      this.halus.gerak(this.mulai ? this.pos : this.kamera.position, this.langit.seragam.sinar.value, this.ukuran.t * this.rasio, this.kamera.fov)
    }

    const d = this.tenang.matches ? 0.5 : 0.5 + 0.5 * Math.sin(this.jam * 2.4), cincin = this.penanda[this.selesai]?.cincin
    if (cincin) {
      const s = this.singgah, tampak = !this.kegiatan && !this.pandang && !this.tunggu && !this.amatan
      cincin.visible = tampak && !s
      cincin.scale.setScalar(1 + d * 0.12)
      ;(cincin.material as T.MeshBasicMaterial).opacity = 0.95 - d * 0.35
      this.tanda.visible = tampak && !!s
      if (s) { this.tanda.position.set(s.x, s.y + 0.06, s.z); this.tanda.scale.setScalar((this.mengantar ? 1.7 : 2.3) + d * 0.2) }
    } else this.tanda.visible = false
    this.gerakNama(dt)
    this.tujuan.visible = !!this.sasaran && !this.kegiatan && !this.disetir
    if (this.sasaran) {
      const t = titikSasaran(this.sasaran)
      this.tujuan.position.set(t.x, tinggi(t.x, t.z) + 0.08, t.z)
      this.tujuan.scale.setScalar(0.8 + d * 0.3)
    }
    this.render.render(this.adegan, this.kamera)
  }

  private wajah = new T.Vector3()
  private bicara = false
  /** Unta pemain dan orang yang diajak bicara terlihat bersama, dari arah jalan. */
  private bingkaiObrolan() {
    const tegak = this.kamera.aspect < 0.8, ke = tegak ? 0.9 : 0.62, o = this.warga.letak(this.obrolan!.i), dx = o.x - this.pos.x, dz = o.z - this.pos.z, d = Math.hypot(dx, dz) || 1, k = this.kejar
    // Dari dua sisi yang mungkin, dipilih yang lebih dekat ke tempat kameranya sekarang.
    const sisi = Math.sign((k.x - o.x) * dz - (k.z - o.z) * dx) || 1, dari = new T.Vector3((dz / d) * sisi - (dx / d) * 0.75, 0.22, -(dx / d) * sisi - (dz / d) * 0.75)
    this.bingkaikan({ pusat: new T.Vector3(campur(this.pos.x, o.x, ke), o.y - 0.25, campur(this.pos.z, o.z, ke)), dari, lebar: tegak ? 4 : d * 0.8 + 2.6, tinggi: 4.6 }, this.lihatDari, this.lihatKe)
  }

  /**
   * Tulisannya selalu menghadap pemain, dan ditulis pelan-pelan saat pertama kali muncul.
   * Unta milik pemain, jadi nama beliau ﷺ tidak boleh tampak di atasnya, walaupun hanya karena kebetulan segaris.
   */
  private gerakNama(dt: number) {
    const t = this.tertulis, k = this.kamera.position
    t.kini = this.tenang.matches ? t.mau : Math.min(t.mau, t.kini + dt / 2.4)
    this.nama.tulis(t.kini)
    const lain = this.untaKemah() ?? this.padang?.rehat?.letakUnta
    this.tulisan.forEach((m, i) => {
      if (!m) return
      const p = this.penanda[i].grup, dx = p.position.x - k.x, dz = p.position.z - k.z
      // Selama kegiatan dan saat untanya bersiap duduk, tulisannya disembunyikan, kecuali di kegiatan yang memang menuliskannya. Selama kisah, hanya kitabnya sendiri yang bertuliskan nama.
      const tampil = this.tunggu || this.amatan ? false : this.kegiatan ? this.jenis === 'lentera' : (!this.pandang || (this.pandang.jenis === 'kitab' && i === this.selesai)) && !(lain && (this.pandang || this.padang) && this.segarisUnta(dx, dz, lain, lain.hadap)) && !this.segarisUnta(dx, dz) && this.muatDiLayar(m, dx, dz) && !this.warga.segaris(k, dx, dz, LEBAR_NAMA)
      m.material.opacity = campur(m.material.opacity, tampil ? 1 : 0, 1 - Math.exp(-dt * (tampil ? 9 : 24)))
      m.visible = t.kini > 0 && m.material.opacity > 0.02
      m.rotation.y = Math.atan2(-dx, -dz) - p.rotation.y
    })
  }

  /** Nama beliau ﷺ hanya tampil kalau muat utuh. Di luar kisah ia sudah memudar sebelum menyentuh tepi layar, karena kameranya terus bergerak. */
  private muatDiLayar(m: T.Object3D, dx: number, dz: number) {
    const v = this.v, jauh = Math.hypot(dx, dz) || 1, batas = this.pandang ? 1 : this.menunggang ? 0.86 : 0.9, atas = this.pandang ? 1 : 0.94
    return SUDUT_NAMA.every(([s, t]) => {
      m.getWorldPosition(v)
      v.x += (dz / jauh) * LEBAR_NAMA * s
      v.y += TINGGI_NAMA * t
      v.z -= (dx / jauh) * LEBAR_NAMA * s
      v.project(this.kamera)
      return v.z < 1 && Math.abs(v.x) < batas && Math.abs(v.y) < atas
    })
  }
  /** Benar kalau tulisan di arah ini bertumpuk dengan unta di layar. */
  private segarisUnta(dx: number, dz: number, p: { x: number; z: number } = this.pos, hadap = this.hadap, dari: { x: number; z: number } = this.kamera.position) {
    // Dari punggung unta, yang terlihat hanya kepala dan lehernya.
    const naik = p === this.pos && this.tunggang.lekat === 1, u = naik ? this.unta.letakKepala(this.v) : p
    const ux = u.x - dari.x, uz = u.z - dari.z, unta = Math.hypot(ux, uz), nama = Math.hypot(dx, dz)
    const beda = Math.abs(Math.atan2(ux * dz - uz * dx, ux * dx + uz * dz))
    // Dari belakang unta terlihat sempit, dari samping panjang.
    const badan = naik ? 0.24 : campur(0.7, 1.8, Math.abs(Math.sin(hadap - Math.atan2(ux, uz))))
    const separuh = Math.atan(LEBAR_NAMA / 2 / nama)
    // Ditambah sedikit jarak, supaya tulisannya sudah hilang sebelum bersentuhan.
    return beda < Math.atan(badan / unta) + separuh + 0.09
  }

  /** Satu langkah lebih ringan, karena perangkatnya kewalahan. Urutannya: ketajaman dikurangi sedikit, lalu gambar halusnya dimatikan, baru ketajaman dan bayangannya. */
  private turunkan() {
    if (this.rasio <= 1 && this.halusNyala) this.aturBerat(true)
    else if (this.rasio > 0.8) { this.rasio = Math.max(0.75, this.rasio * 0.8); this.ukur() }
    else this.langit.surya.castShadow = false
  }

  buang() {
    this.render.setAnimationLoop(null)
    this.amati.disconnect()
    this.kendali.buang()
    this.angin.buang()
    this.pencatat?.buang()
    this.halus.buang()
    this.jejak.buang()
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
