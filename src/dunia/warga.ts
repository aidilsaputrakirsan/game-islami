import * as T from 'three'
import type { NomorBab } from '../data/bab'
import type { JenisKegiatan } from '../data/skema'
import { PENDAMPING, SAPAAN } from '../data/warga'
import { jepit, pengacak } from './acak'
import { benda, gabung } from './benda'
import { type Kampung, setempat } from './kampung'
import type { Bingkai } from './kegiatan'
import type { Kemah } from './kemah'
import type { Makkah } from './makkah'
import { diJalur, diSamping, letakRumah, letakSinggah, PANJANG, terdekat, tinggi } from './medan'
import type { Padang } from './padang'
import { bahanOrang, buatOrang, BUSANA, type Gaya, type NamaBusana, type Orang } from './orang'

type Titik = { x: number; z: number }
type Anggota = {
  o: Orang
  /** Arah hadapnya saat tidak ada apa-apa. */
  arah: number
  gaya: Gaya
  teman?: Anggota
  /** Ruas jalan yang ditempuhnya bolak-balik. */
  rute?: T.Vector3[]
  ke: number
  jeda: number
  /** Nomornya di SAPAAN kalau ia bisa disapa. */
  sapa?: number
  /** Orang di sekitar rumah. Hanya mereka yang tampak saat kisahnya menyebut penduduk Makkah. */
  rumah?: boolean
  kerudung?: boolean
  /** Musafir yang kantungnya terjatuh di Bab 2. senang = sisa detik melambai setelah kantungnya kembali. */
  musafir?: { senang: number; duduk?: true }
  /** Sisa waktu melambai, dan apakah pemain sudah pernah dilihatnya di dekat situ. */
  lambai: number
  kenal: boolean
}
/** Yang perlu diketahui warga setiap saat. */
export type Suasana = {
  /** semua = kehidupan biasa, rumah = hanya warga yang diam di sekitar rumah, kosong = tidak ada siapa-siapa. */
  tampak: 'semua' | 'rumah' | 'kosong'
  kamera: T.Vector3
  /** Letak unta pemain, dan titik yang dipandang orang saat melihat pemain. */
  unta: T.Vector3
  pemain: T.Vector3
  /** Pemain sedang bermain, jadi orang-orang boleh menanggapinya. */
  main: boolean
  /** Narator atau warga sedang bicara. */
  bicara: boolean
  obrolan: { i: number; langkah: number } | null
}

/**
 * Tempat orang yang bisa disapa: letaknya di jalur, seberapa jauh ke samping, dan apa yang ada di dekatnya.
 * Semuanya jauh dari kitab, supaya tulisan nama beliau ﷺ tidak pernah tampak seperti nama orang itu.
 */
export const LETAK_SAPA: Record<NomorBab, { /** Babak tempat ia berada. Kosong = babak pertama. */ babak?: number; u: number; sisi: number; hiasan: 'tikar' | 'tempayan' | 'kurma' | 'batu' | 'roti' | 'bekal' | 'ikan'; teman?: NamaBusana }[]> = {
  1: [{ u: 0.62, sisi: -6, hiasan: 'tikar', teman: 'ridaMerah' }, { babak: 1, u: 0.6, sisi: -6.4, hiasan: 'tempayan' }],
  2: [{ u: 0.67, sisi: -6.1, hiasan: 'kurma', teman: 'gamisCokelat' }, { babak: 1, u: 0.3, sisi: 6, hiasan: 'batu' }],
  3: [{ u: 0.33, sisi: 5.6, hiasan: 'roti' }, { babak: 1, u: 0.47, sisi: -5.8, hiasan: 'bekal' }],
  4: [{ babak: 1, u: 0.45, sisi: 5.8, hiasan: 'kurma' }, { babak: 2, u: 0.24, sisi: 5.8, hiasan: 'batu', teman: 'gamisNila' }],
  5: [{ babak: 2, u: 0.6, sisi: -6.4, hiasan: 'ikan' }, { babak: 3, u: 0.755, sisi: 5.8, hiasan: 'kurma' }],
}
/** Orang yang berjalan di tepi jalan: dari u, ke u, dan seberapa jauh dari tengah jalan. Selalu di sisi yang berseberangan dengan kitab. */
export const PEJALAN: Record<NomorBab, { babak?: number; dari: number; ke: number; sisi: number; busana: NamaBusana; teman?: NamaBusana }[]> = {
  1: [{ dari: 0.14, ke: 0.28, sisi: 8.8, busana: 'gamisNila' }, { babak: 1, dari: 0.86, ke: 0.96, sisi: -8.8, busana: 'gembala' }],
  2: [{ dari: 0.14, ke: 0.26, sisi: -8.8, busana: 'ridaHijau' }, { babak: 1, dari: 0.74, ke: 0.9, sisi: 8.8, busana: 'gamisPutih' }, { babak: 2, dari: 0.5, ke: 0.62, sisi: 9, busana: 'gembala' }],
  // Di bawah Gunung Hira tidak ada pejalan, dan di lembahnya selalu berdua. Satu laki-laki yang berjalan sendirian di sana bisa disangka beliau ﷺ.
  3: [{ babak: 1, dari: 0.7, ke: 0.8, sisi: 8.8, busana: 'gembala', teman: 'gamisZaitun' }],
  4: [
    // Di Makkah pejalannya juga selalu berdua, dengan alasan yang sama seperti di Bab 3.
    { dari: 0.14, ke: 0.24, sisi: -8.6, busana: 'ridaMerah', teman: 'gamisZaitun' }, { dari: 0.55, ke: 0.65, sisi: 8.8, busana: 'gembala', teman: 'ridaHijau' },
    { babak: 1, dari: 0.08, ke: 0.18, sisi: -8.8, busana: 'gamisCokelat', teman: 'ridaMerah' }, { babak: 1, dari: 0.7, ke: 0.82, sisi: 8.8, busana: 'gamisNila', teman: 'gembala' },
    { babak: 2, dari: 0.62, ke: 0.74, sisi: -8.8, busana: 'gembala', teman: 'gamisCokelat' },
  ],
  5: [
    { dari: 0.22, ke: 0.36, sisi: 8.6, busana: 'gamisNila' }, { dari: 0.42, ke: 0.54, sisi: 8.8, busana: 'gembala' },
    { babak: 2, dari: 0.14, ke: 0.28, sisi: 8.8, busana: 'gamisCokelat' },
    { babak: 3, dari: 0.2, ke: 0.28, sisi: -8.8, busana: 'gembala' }, { babak: 3, dari: 0.4, ke: 0.52, sisi: 8.8, busana: 'gamisNila' },
  ],
}
/** Letak pendamping terhadap bingkai kegiatannya: ke kanan (bagian dari lebar bingkai) dan ke belakang (meter). */
const LETAK_DAMPING: Partial<Record<JenisKegiatan, { kanan: number; belakang: number; gaya: Gaya; duduk?: boolean }>> = {
  nasab: { kanan: 0.34, belakang: 1.7, gaya: 'kerja', duduk: true },
  kambing: { kanan: 0.29, belakang: 1.7, gaya: 'diam' },
  giring: { kanan: 0.17, belakang: 3.5, gaya: 'diam' },
  timbang: { kanan: 0.13, belakang: 2.1, gaya: 'diam' },
  dinding: { kanan: -0.41, belakang: -1.05, gaya: 'diam' },
  bekal: { kanan: 0.3, belakang: 2.2, gaya: 'diam' },
  jalan: { kanan: 0.4, belakang: 2.6, gaya: 'diam' },
  perahu: { kanan: 0.47, belakang: 3.9, gaya: 'diam' },
  air: { kanan: 0.42, belakang: 1.4, gaya: 'simak' },
  tanam: { kanan: 0, belakang: 2.5, gaya: 'kerja', duduk: true },
  ikat: { kanan: 0, belakang: 2.5, gaya: 'simak', duduk: true },
  penanda: { kanan: 0.31, belakang: 1.9, gaya: 'diam' },
  teduh: { kanan: 0.17, belakang: 0.5, gaya: 'simak', duduk: true },
  bata: { kanan: 0, belakang: 2.3, gaya: 'kerja', duduk: true },
  bagi: { kanan: 0, belakang: 2.4, gaya: 'simak', duduk: true },
}
/** Yang sedang dilakukan ibu pembawa air: menunggu di jalan, ikut berjalan di samping unta, berdiri di depan rumahnya, atau sudah pulang. */
export type TugasIbu = 'tunggu' | 'ikut' | 'sampai' | 'pulang'
/** Dari jarak ini orang di tepi jalan bisa disapa. */
export const JARAK_SAPA = 7.6
const putarDekat = (dari: number, ke: number, k: number) => dari + Math.atan2(Math.sin(ke - dari), Math.cos(ke - dari)) * k
const menghadap = (a: Titik, b: Titik) => Math.atan2(b.x - a.x, b.z - a.z)

/**
 * Warga biasa di sekitar jalan dan rumah. Mereka menghilang selama kisah diceritakan dan selama hari gelap,
 * supaya tidak ada yang disangka tokoh di dalam kisah.
 */
export function buatWarga(bab: NomorBab, { babak = 0, kemah, makkah, kampung, padang }: { babak?: number; kemah?: Kemah; makkah?: Makkah; kampung?: Kampung; padang?: Padang } = {}) {
  const grup = new T.Group(), bahan = bahanOrang(), semua: Anggota[] = [], hiasan = new T.Group(), r = pengacak(bab * 13 + 5)
  let benih = bab * 100
  const tambah = (busana: NamaBusana, p: Titik, arah: number, lain: Partial<Anggota> & { duduk?: boolean; tongkat?: boolean } = {}) => {
    const { duduk, tongkat, ...isi } = lain, o = buatOrang(BUSANA[busana], benih++, bahan, { duduk, tongkat })
    o.grup.position.set(p.x, tinggi(p.x, p.z), p.z)
    o.grup.rotation.y = arah
    grup.add(o.grup)
    const a: Anggota = { o, arah, gaya: 'diam', ke: 0, jeda: 0, lambai: 0, kenal: false, ...isi }
    semua.push(a)
    return a
  }
  /** Dua orang yang bercakap-cakap. */
  const berdua = (a: NamaBusana, pa: Titik, b: NamaBusana, pb: Titik, lain: Parameters<typeof tambah>[3] = {}) => {
    const x = tambah(a, pa, menghadap(pa, pb), { gaya: 'bicara', ...lain }), y = tambah(b, pb, menghadap(pb, pa), { gaya: 'bicara', ...lain })
    x.teman = y
    y.teman = x
    return [x, y] as const
  }
  const taruh = (o: T.Object3D, p: Titik, naik = 0, putar = r() * 6) => { o.position.set(p.x, tinggi(p.x, p.z) + naik, p.z); o.rotation.y = putar; hiasan.add(o) }

  // Kehidupan di sekitar rumah: ada yang mengobrol, mengambil air, duduk di tikar, dan lewat.
  // Di jalan yang sepi di Bab 1, hanya ada ibu pembawa air.
  if (!kampung?.singgah) letakRumah().forEach((l, i) => {
    const { titik, putar } = setempat(l), rumah = true, lain = i % 2 === 1
    if (lain) {
      const tikar = benda.tikar(2.1, 1.3, ['#3f6f86', '#8d5a43'][(i >> 1) % 2], '#e8dcc0')
      taruh(tikar, titik(2.3, 4.9), 0.05, putar)
      berdua('gamisCokelat', titik(1.75, 4.9), 'ridaHijau', titik(2.95, 4.95), { duduk: true, rumah })
      berdua('jilbabTua', titik(-3.7, 4.4), 'jilbabBata', titik(-2.75, 4.75), { rumah, kerudung: true })
    } else {
      berdua('gamisPutih', titik(-3.4, 5.2), 'gamisZaitun', titik(-2.3, 5.6), { rumah })
      tambah('jilbabNila', titik(-0.45, 3), putar + Math.PI - 0.2, { gaya: 'kerja', rumah })
    }
    const a = titik(6.4, 6.3), b = titik(-6, 7.4)
    tambah(lain ? 'gembalaTua' : 'ridaMerah', a, menghadap(a, b), { rute: [a, titik(0.4, 6.9), b], rumah })
  })

  for (const p of PEJALAN[bab]) {
    if ((p.babak ?? 0) !== babak) continue
    const n = Math.max(2, Math.round(((p.ke - p.dari) * PANJANG) / 5)), rute = (sisi: number) => Array.from({ length: n + 1 }, (_, i) => { const q = diSamping(p.dari + ((p.ke - p.dari) * i) / n, sisi); return new T.Vector3(q.x, tinggi(q.x, q.z), q.z) })
    const berangkat = (busana: NamaBusana, r: T.Vector3[]) => tambah(busana, r[0], menghadap(r[0], r[1]), { rute: r, tongkat: false })
    berangkat(p.busana, rute(p.sisi))
    if (p.teman) berangkat(p.teman, rute(p.sisi + Math.sign(p.sisi) * 1.2))
  }

  LETAK_SAPA[bab].forEach((l, i) => {
    if ((l.babak ?? 0) !== babak) return
    const p = diSamping(l.u, l.sisi), j = diJalur(l.u), arah = Math.atan2(j.x - p.x, j.z - p.z), luar = Math.sign(l.sisi)
    /** Titik di dekatnya: maju sepanjang jalan, dan menjauh dari jalan. */
    const dekat = (maju: number, jauh: number) => diSamping(l.u + maju / PANJANG, l.sisi + luar * jauh)
    const teman = l.hiasan === 'tikar' ? dekat(-1.3, 0.5) : dekat(-1.25, 0.15)
    const a = tambah(SAPAAN[bab][i].busana, p, arah, { sapa: i, gaya: l.teman ? 'bicara' : l.hiasan === 'tempayan' ? 'kerja' : 'diam' })
    if (l.teman) { const b = tambah(l.teman, teman, menghadap(teman, p), { gaya: 'bicara', duduk: l.hiasan === 'tikar' }); a.teman = b; b.teman = a }
    if (l.hiasan === 'tikar') taruh(benda.tikar(1.9, 1.3, '#3f6f86', '#e8dcc0'), teman, 0.05, arah)
    if (l.hiasan === 'tempayan') for (const [m, x, s] of [[0.95, 0.5, 0.72], [1.55, 0.05, 0.6]]) { const o = benda.tempayan(); o.scale.setScalar(s); taruh(o, dekat(m, x)) }
    if (l.hiasan === 'kurma') for (const [m, x] of [[1.05, -0.1], [1.75, 0.35], [1.25, 0.75]]) { const o = benda.kurma(); o.scale.setScalar(0.85); taruh(o, dekat(m, x)) }
    if (l.hiasan === 'ikan') for (const [m, x] of [[1.05, 0], [1.8, 0.4]]) taruh(benda.ikan(), dekat(m, x))
    if (l.hiasan === 'batu') for (const [m, x, s] of [[1.2, 0.3, 0.8], [1.95, 0.6, 1], [1.5, 1.1, 0.65]]) { const o = benda.batu(); o.scale.setScalar(s); taruh(o, dekat(m, x)) }
    if (l.hiasan === 'roti') { taruh(benda.tikar(1.5, 1.1, '#8d5a43', '#e8dcc0'), dekat(1.35, 0.1), 0.05, arah); for (const m of [1, 1.7]) taruh(benda.roti(), dekat(m, 0.1), 0.08) }
    if (l.hiasan === 'bekal') { taruh(benda.buntalan('#7d5a43'), dekat(0.95, 0.3)); const o = benda.buntalan('#6c7b67'); o.scale.setScalar(0.8); taruh(o, dekat(1.6, 0.6)) }
  })

  // Perkemahan di Bab 3, serta lembah kecil dan kebun di Bab 4, juga ada penghuninya.
  if (kemah) {
    const a = kemah.titik(-6.7, -1.8), b = kemah.titik(-1.7, -3.7)
    tambah('gamisCokelat', a, menghadap(a, kemah.titik(0, 2)))
    tambah('gembalaTua', b, menghadap(b, kemah.titik(0.4, 0)), { duduk: true })
  }
  if (makkah?.lembah) {
    const { titik } = makkah.lembah.tempat, a = titik(4.7, 1.5), b = titik(-1.1, -3.6)
    tambah('gembala', a, menghadap(a, titik(2.5, 1.9)), { tongkat: true })
    tambah('gamisZaitun', b, menghadap(b, titik(0, 2)), { duduk: true })
  }
  if (makkah?.kebun) {
    // Suami istri yang merawat kebunnya. Satu atau dua laki-laki di kebun ini bisa disangka Rasulullah ﷺ, karena kisahnya tentang Thaif.
    const { titik } = makkah.kebun.tempat, c = titik(-5, -4.4), e = titik(-6.3, -3.4)
    tambah('gamisCokelat', c, menghadap(c, titik(-3.7, -2.6)), { gaya: 'kerja' })
    tambah('jilbabBata', e, menghadap(e, titik(-4.2, -3)), { gaya: 'kerja' })
  }
  if (hiasan.children.length) grup.add(gabung(hiasan))
  const letakIbu = kampung?.singgah?.ibu, ibu = letakIbu && tambah(PENDAMPING.kantung!.busana, letakIbu.tunggu, letakIbu.tunggu.arah, { gaya: 'simak' })
  for (const m of padang?.rehat?.musafir ?? []) tambah(m.busana, m, m.arah, { duduk: m.duduk, musafir: m })
  let tugas: TugasIbu = 'tunggu', pulang = false

  let kini = 0, saring: 'semua' | 'rumah' = 'semua'
  let damping: { a: Anggota; bahan: T.MeshStandardMaterial; pudar: number; pergi: boolean } | null = null
  const sapaan = semua.filter((a) => a.sapa !== undefined).sort((a, b) => a.sapa! - b.sapa!)
  const kepala = (a: Anggota, v: T.Vector3) => v.copy(a.o.grup.position).setY(a.o.grup.position.y + a.o.mata), lihat = new T.Vector3()
  const bersihkan = () => {
    if (!damping) return
    damping.a.o.grup.removeFromParent()
    damping.a.o.grup.traverse((o) => { if (o instanceof T.SkinnedMesh) { o.geometry.dispose(); o.skeleton.dispose() } })
    damping.bahan.dispose()
    damping = null
  }

  function hidupkan(a: Anggota, dt: number, jam: number, s: Suasana) {
    const { o } = a, g = o.grup, p = g.position, jarak = Math.hypot(s.unta.x - p.x, s.unta.z - p.z)
    let gaya = a.gaya, arah = a.arah, pandang: T.Vector3 | null = null, laju = 0
    if (a.teman) {
      // Bergantian bicara. Yang satu berisyarat, yang lain menyimak.
      const giliran = Math.floor(jam / 4.6 + (a.arah > a.teman.arah ? 0 : 1)) % 2 === 0
      gaya = giliran ? 'bicara' : 'simak'
      pandang = kepala(a.teman, lihat)
    }
    if (a.rute) {
      const tuju = a.rute[a.ke], dx = tuju.x - p.x, dz = tuju.z - p.z, d = Math.hypot(dx, dz)
      if (a.jeda > 0) a.jeda -= dt
      else if (d < 0.25) {
        a.ke++
        // Di ujung rutenya ia berhenti sebentar, lalu kembali lewat jalan yang sama.
        if (a.ke >= a.rute.length) { a.rute.reverse(); a.ke = 1; a.jeda = 3 + (a.arah % 1) * 2 }
      } else if (!(s.main && jarak < 2.8)) {
        laju = 1.05
        arah = a.arah = Math.atan2(dx, dz)
        // Ia melambat selama masih berputar, supaya tidak berjalan miring.
        const lurus = jepit(Math.cos(arah - g.rotation.y), 0, 1), maju = Math.min(d, laju * lurus * dt)
        p.x += (dx / d) * maju
        p.z += (dz / d) * maju
        p.y = tinggi(p.x, p.z)
      }
    }
    const diajak = s.obrolan && a.sapa === s.obrolan.i
    if (diajak) {
      gaya = s.obrolan!.langkah === 0 ? 'simak' : s.obrolan!.langkah === 1 ? 'sapa' : s.bicara ? 'bicara' : 'diam'
      pandang = s.pemain
      arah = menghadap(p, s.unta)
    } else if (s.main && jarak < 7.5) {
      // Orang yang dilewati menoleh, dan melambai sekali.
      if (!a.kenal) { a.kenal = true; a.lambai = 2 }
      if (a.lambai > 0) { a.lambai -= dt; gaya = laju ? gaya : 'sapa' }
      if (a.lambai > 0 || !a.teman) pandang = s.pemain
      if (a.sapa !== undefined) arah = putarDekat(arah, menghadap(p, s.unta), 0.6)
    } else if (jarak > 13) a.kenal = false
    if (a.musafir) {
      // Yang berdiri berbicara mewakili temannya. Yang baru menerima kantungnya melambai.
      const m = a.musafir, dekat = s.main && jarak < 12
      m.senang = Math.max(0, m.senang - dt)
      if (m.senang) gaya = 'sapa'
      else if (dekat && s.bicara && !m.duduk) gaya = Math.floor(jam / 3.2) % 2 ? 'bicara' : 'tunjuk'
      if (dekat) pandang = s.bicara && !m.duduk ? s.kamera : s.pemain
      arah = a.arah
    }
    o.gaya = gaya
    o.laju = laju
    o.lihat = pandang
    if (!o.duduk) g.rotation.y = putarDekat(g.rotation.y, arah, 1 - Math.exp(-dt * 3.2))
    o.gerak(dt, jam)
  }

  /** Ibu pembawa airnya berjalan di samping unta yang membawa airnya, sedikit di depan, di sisi yang sama dengan rumahnya. */
  function gerakIbu(a: Anggota, dt: number, jam: number, s: Suasana) {
    const { o } = a, g = o.grup, p = g.position
    let tuju: Titik & { arah?: number } = tugas === 'sampai' ? letakIbu!.sampai : letakIbu!.tunggu
    if (tugas === 'ikut') {
      const n = terdekat(s.unta.x, s.unta.z), j = diJalur(n.u), sisi = -(s.unta.x - j.x) * j.az + (s.unta.z - j.z) * j.ax
      // Ia berjalan di depan sebagai penunjuk jalan, jadi tetap terlihat dari punggung unta. Mendekati rumahnya, ia langsung ke tikarnya.
      const u = n.u + 3.4 / PANJANG
      tuju = u < letakSinggah[1].u ? diSamping(u, Math.max(-6.8, sisi - 1.8)) : letakIbu!.sampai
    }
    const dx = tuju.x - p.x, dz = tuju.z - p.z, d = Math.hypot(dx, dz), jarak = Math.hypot(s.unta.x - p.x, s.unta.z - p.z)
    // Kalau pemain sudah jauh sekali, ia tidak perlu berlari mengejar.
    if (d > 14) p.set(tuju.x, tinggi(tuju.x, tuju.z), tuju.z)
    const jalan = d > (o.laju > 0.2 ? 0.12 : 0.5) && d <= 14, arah = jalan ? Math.atan2(dx, dz) : tugas === 'ikut' ? menghadap(p, s.unta) : tuju.arah!
    o.laju = jalan ? Math.min(3.4, 0.5 + d * 1.8) : 0
    if (jalan) {
      const maju = Math.min(d, o.laju * Math.max(0.25, Math.cos(arah - g.rotation.y)) * dt)
      p.x += (dx / d) * maju
      p.z += (dz / d) * maju
      p.y = tinggi(p.x, p.z)
    }
    if (s.main && jarak < 9 && !a.kenal) { a.kenal = true; a.lambai = 2 }
    if (a.lambai > 0) a.lambai -= dt
    const dekat = s.main && jarak < 9
    o.gaya = a.lambai > 0 && !jalan ? 'sapa' : s.bicara && dekat && !jalan ? (Math.floor(jam / 3.2) % 2 ? 'bicara' : 'tunjuk') : jalan ? 'diam' : a.gaya
    o.lihat = jalan || !dekat ? null : s.bicara ? s.kamera : s.pemain
    g.rotation.y = putarDekat(g.rotation.y, arah, 1 - Math.exp(-dt * 6))
    o.gerak(dt, jam)
  }

  return {
    grup, semua, sapaan,
    /** Mengatur ibu pembawa air. Kalau misinya diulang dari awal, ia langsung kembali ke tempatnya menunggu. */
    aturIbu(t: TugasIbu) {
      if (!ibu || t === tugas) return
      tugas = t
      if (t !== 'tunggu') return
      const { x, z, arah } = letakIbu!.tunggu
      ibu.o.grup.position.set(x, tinggi(x, z), z)
      ibu.o.grup.rotation.y = arah
      ibu.kenal = false
    },
    letakIbu: () => (ibu && tugas !== 'pulang' ? { ...ibu.o.grup.position, tampak: ibu.o.grup.visible && kini > 0.9 } : null),
    /** Benda diam di dekat orangnya, supaya unta mengitarinya. */
    *halang(): Generator<Titik & { r: number }> {
      if (kini < 0.3 || saring === 'rumah') return
      for (const a of semua) if (a.sapa !== undefined || a.rute || (a === ibu && tugas === 'tunggu')) yield { x: a.o.grup.position.x, z: a.o.grup.position.z, r: 1.35 }
    },
    /** Nomor orang terdekat yang bisa disapa dari sini. */
    dekat(p: Titik): number | null {
      if (kini < 0.9 || saring === 'rumah') return null
      const a = sapaan.find((x) => Math.hypot(x.o.grup.position.x - p.x, x.o.grup.position.z - p.z) < JARAK_SAPA)
      return a?.sapa ?? null
    },
    /** Orang yang ditunjuk jari, kalau ia bisa disapa. */
    kena(sinar: T.Ray): number | null {
      if (kini < 0.9 || saring === 'rumah') return null
      const a = sapaan.find((x) => sinar.distanceSqToPoint(kepala(x, lihat).setY(lihat.y - 0.55)) < 0.75 ** 2)
      return a?.sapa ?? null
    },
    letak: (i: number) => kepala(sapaan.find((a) => a.sapa === i)!, new T.Vector3()),
    /** Benar kalau ada orang yang tampak bertumpuk dengan tulisan nama di arah ini. */
    segaris(kamera: T.Vector3, dx: number, dz: number, lebar: number) {
      if (kini < 0.05) return false
      const nama = Math.hypot(dx, dz)
      return semua.some((a) => {
        if (!a.o.grup.visible) return false
        const ux = a.o.grup.position.x - kamera.x, uz = a.o.grup.position.z - kamera.z, d = Math.hypot(ux, uz)
        if (d > nama + 14) return false
        return Math.abs(Math.atan2(ux * dz - uz * dx, ux * dx + uz * dz)) < Math.atan(0.45 / d) + Math.atan(lebar / 2 / nama) + 0.03
      })
    },
    /** Bingkai ke dua orang yang mengobrol di dekat rumah, untuk kalimat tentang penduduk Makkah. */
    bingkaiRumah(p: Titik): Bingkai | null {
      const ada = semua.filter((a) => a.rumah && a.teman && a.gaya === 'bicara' && !a.kerudung)
      if (!ada.length) return null
      const a = ada.reduce((x, y) => (Math.hypot(x.o.grup.position.x - p.x, x.o.grup.position.z - p.z) < Math.hypot(y.o.grup.position.x - p.x, y.o.grup.position.z - p.z) ? x : y)), b = a.teman!
      const pusat = a.o.grup.position.clone().lerp(b.o.grup.position, 0.5), l = letakRumah().reduce((x, y) => (Math.hypot(x.x - pusat.x, x.z - pusat.z) < Math.hypot(y.x - pusat.x, y.z - pusat.z) ? x : y)), { putar } = setempat(l)
      return { pusat: pusat.add(new T.Vector3(Math.cos(putar) * 1.6, 1.5, -Math.sin(putar) * 1.6)), dari: new T.Vector3(Math.sin(putar + 0.3), 0.2, Math.cos(putar + 0.3)), lebar: 7.4, tinggi: 4.6 }
    },
    /** Memanggil orang yang menemani sebuah kegiatan. */
    dampingi(jenis: JenisKegiatan, b: Bingkai) {
      bersihkan()
      const siapa = PENDAMPING[jenis], l = LETAK_DAMPING[jenis]
      if (!siapa || !l) return
      const d = Math.hypot(b.dari.x, b.dari.z) || 1, fx = b.dari.x / d, fz = b.dari.z / d
      const p = { x: b.pusat.x + fz * b.lebar * l.kanan - fx * l.belakang, z: b.pusat.z - fx * b.lebar * l.kanan - fz * l.belakang }
      const sendiri = bahanOrang(), o = buatOrang(BUSANA[siapa.busana], 900 + jenis.length * 7, sendiri, { duduk: l.duduk }), arah = Math.atan2(b.pusat.x + b.dari.x * 2.2 - p.x, b.pusat.z + b.dari.z * 2.2 - p.z)
      o.grup.position.set(p.x, tinggi(p.x, p.z), p.z)
      o.grup.rotation.y = arah
      sendiri.opacity = 0
      grup.add(o.grup)
      damping = { a: { o, arah, gaya: l.gaya, ke: 0, jeda: 0, lambai: 0, kenal: true }, bahan: sendiri, pudar: 0, pergi: false }
    },
    pulangkan() { if (damping) damping.pergi = true },
    gerak(dt: number, jam: number, s: Suasana) {
      // Saringannya hanya berganti selagi tidak ada yang tampak, supaya orangnya tidak hilang tiba-tiba.
      if (kini === 0 && s.tampak !== 'kosong') saring = s.tampak
      // Begitu juga ibu pembawa airnya: setelah airnya sampai ia hilang bersama yang lain, dan tidak muncul lagi.
      if (kini === 0 || tugas !== 'pulang') pulang = tugas === 'pulang'
      const mau = s.tampak === saring
      kini = jepit(kini + (mau ? dt : -dt) / 0.45, 0, 1)
      bahan.opacity = kini
      for (const a of semua) {
        const p = a.o.grup.position, d = Math.hypot(p.x - s.kamera.x, p.z - s.kamera.z)
        // Saat kisah, orang yang lewat disembunyikan karena bisa berjalan tepat di depan kamera.
        const ya = kini > 0 && d < 100 && !(a === ibu && pulang) && (saring === 'semua' || (!!a.rumah && !a.rute))
        a.o.grup.visible = ya
        if (!ya) continue
        a.o.badan.castShadow = kini > 0.6 && d < 60
        // Yang jauh tidak perlu digerakkan, karena gerakannya tidak terlihat.
        if (a === ibu) gerakIbu(a, dt, jam, s)
        else if (d < 62 || a.rute) hidupkan(a, dt, jam, s)
      }
      if (!damping) return
      damping.pudar = jepit(damping.pudar + ((damping.pergi || !mau ? -1 : 1) * dt) / 0.5, 0, 1)
      damping.bahan.opacity = damping.pudar
      if (damping.pergi && !damping.pudar) return bersihkan()
      const { a } = damping
      a.o.badan.castShadow = damping.pudar > 0.6
      a.o.gaya = s.bicara ? (Math.floor(jam / 3.2) % 2 ? 'bicara' : 'tunjuk') : a.gaya
      if (a.o.duduk && a.o.gaya === 'tunjuk') a.o.gaya = 'bicara'
      a.o.lihat = s.bicara ? s.kamera : null
      a.o.gerak(dt, jam)
    },
  }
}
export type Warga = ReturnType<typeof buatWarga>
