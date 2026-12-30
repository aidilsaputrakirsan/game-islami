import { useCallback, useEffect, useRef, useState } from 'react'
import { aturKeras, bangunkan } from './audio'
import { LIHAT } from './data/lihat'
import { type IdNarasi, kalimat, NARASI, teksNarasi } from './data/narasi'
import type { NomorBab } from './data/bab'
import { DASAR_UCAPAN } from './data/perjalanan'
import { SINGGAH } from './data/singgah'
import type { Adegan, GambarHalaman, JenisKegiatan } from './data/skema'
import { PENDAMPING, SUARA_WARGA } from './data/warga'
import { Dunia, type Ruang } from './dunia/Dunia'
import type { Maju } from './dunia/kegiatan'
import { aturGetar, bisaKunciRebah, getar, layarPenuh, layarSentuh, useTegak } from './layar'
import { diam, sedangBicara, siapkanNarasi, ucapkan } from './narator'
import { babKini, bercerita, tanggal, umurPohon, umurTersedia, useBab, useToko } from './toko'
import { Aksi, Analog } from './ui/Analog'
import { Bintang } from './ui/Bintang'
import { Tombol } from './ui/Dialog'
import { Ikon } from './ui/Ikon'
import { Kisah } from './ui/Kisah'
import { Lihat } from './ui/Lihat'
import { Obrolan } from './ui/Obrolan'
import { Panel } from './ui/Panel'
import { PilihBab } from './ui/PilihBab'
import { PilihUmur } from './ui/PilihUmur'
import { Potret } from './ui/Potret'
import { TEPI, TEPI_MAIN } from './ui/tepi'
import { Tirai } from './ui/Tirai'
import { Watermark } from './ui/Watermark'

/** Ikonnya kecil, tetapi daerah sentuhnya diperluas untuk jari anak. */
const TombolGerigi = ({ gaya }: { gaya: string }) => (
  <button type="button" aria-label="Pengaturan" onClick={() => useToko.getState().buka('setelan')} className={`pointer-events-auto relative grid size-11 shrink-0 place-items-center rounded-full before:absolute before:-inset-y-2 before:inset-x-0 hover:bg-lapis ${gaya}`}><Ikon g="gerigi" /></button>
)
const gantiPandangan = () => { const { setelan, atur } = useToko.getState(); atur({ tunggang: !setelan.tunggang }) }
/** Titik tengah sebuah tombol di layar, untuk petunjuk tangan. */
function tengah(id: string) {
  const k = document.getElementById(id)?.getBoundingClientRect()
  return k && { x: k.left + k.width / 2, y: k.top + k.height / 2, jauh: k.height * 0.36 }
}

function Judul({ siap, mulai }: { siap: boolean; mulai: (ulang?: boolean) => void }) {
  const selesai = useToko((s) => s.selesai), jumlah = useBab().pos.length, tegak = useTegak()
  return (
    <main className={`pointer-events-none absolute inset-0 flex flex-col justify-end select-none [--tepi:1.25rem] md:justify-center md:[--tepi:1.5rem] md:pl-14 pendek:justify-center pendek:pl-[max(var(--tepi),env(safe-area-inset-left))] pendek:[--tepi:0.75rem] ${TEPI}`}>
      {/* Daftar babnya bisa digulir kalau layarnya pendek, jadi tombol mulai selalu terlihat. Di HP rebah daftarnya pindah ke kiri. */}
      <div className="pointer-events-auto flex max-h-full max-w-lg flex-col rounded-2xl bg-lembar p-5 md:p-7 pendek:grid pendek:max-w-3xl pendek:grid-cols-[1.75fr_1fr] pendek:grid-rows-[auto_1fr] pendek:gap-x-5 pendek:p-4">
        <div className="flex items-center justify-between gap-3 pendek:col-start-2">
          <h1 className="font-judul text-4xl leading-none md:text-5xl pendek:text-4xl">Jejak Sirah</h1>
          <TombolGerigi gaya="-my-1 bg-lapis hover:bg-garis" />
        </div>
        <div className="gulir mt-3 min-h-0 flex-1 pb-5 pendek:col-start-1 pendek:row-span-2 pendek:row-start-1 pendek:mt-0"><PilihBab /></div>
        <div className="pendek:col-start-2 pendek:self-end">
          {umurTersedia().length > 1 && <div className="mb-4 pendek:mb-3"><p className="mb-1.5 font-bold">Siapa yang bermain?</p><PilihUmur /></div>}
          {/* Di HP rebah kolomnya sempit, jadi tombolnya ditumpuk supaya tulisannya tidak terbelah dua. */}
          <div className="flex gap-2.5 pendek:flex-col">
            <Tombol disabled={!siap} onClick={() => mulai()}>{!siap ? 'Menyiapkan medan…' : selesai === 0 ? 'Mulai perjalanan' : selesai === jumlah ? 'Kunjungi lagi' : `Lanjutkan dari bacaan ${selesai + 1}`}</Tombol>
            {siap && selesai > 0 && <Tombol jenis="kedua" kecil onClick={() => mulai(true)}>Ulangi dari awal</Tombol>}
          </div>
          {layarSentuh && tegak && !bisaKunciRebah && <p className="mt-3 flex items-center gap-2 text-sm text-samar"><span className="text-fajar"><Ikon g="putarHp" /></span>Putar HP ke samping supaya lebih luas.</p>}
        </div>
      </div>
    </main>
  )
}

/** Bacaan (dari 0) yang langitnya malam di tiap bab. */
const MALAM: Partial<Record<NomorBab, number[]>> = { 3: [0], 4: [6, 7, 8, 9], 5: [1] }

/** Teguran untuk barang yang salah. Setelah pemain memperbaikinya, teksnya kembali ke permintaan awal supaya tidak menyuruh hal yang sudah lewat. */
const TEGURAN = /-(lain|lain-nama|lebih|kurang|berat|cukup|batu|biarkan)$/

/** Kalimat kedua ajakannya, menyusul setelah yang pertama terdengar sampai habis. Kebaikan diatur sendiri, karena kalimatnya menurut umur. */
const SUSULAN: Partial<Record<JenisKegiatan, IdNarasi>> = { pungut: 'b2-61-kantung-ciri', kembali: 'b2-64-kantung-satu', malam: 'b4-73-malam-kantung' }

/** Kemajuan kegiatan: hitungan per barang, atau titik-titik. */
function Kemajuan({ m }: { m: Maju }) {
  if (m.rincian) return (
    // Lebih dari empat dibuat rapat dan satu baris di HP rebah, supaya baris keduanya tidak menutupi kegiatannya.
    <ul className={`flex flex-wrap justify-center gap-2 ${m.rincian.length > 4 ? 'pendek:w-max pendek:flex-nowrap pendek:gap-1' : ''}`}>
      {m.rincian.map((r) => (
        <li key={r.nama} className={`rounded-xl px-4 py-2 font-bold tabular-nums ${m.rincian!.length > 4 ? 'pendek:px-2 pendek:py-1.5' : ''} ${r.isi === r.butuh ? 'bg-fajar text-diatas-fajar' : 'bg-lembar'}`}>{r.nama} {r.butuh > 1 ? `${r.isi}/${r.butuh}` : r.isi ? '✓' : ''}</li>
      ))}
    </ul>
  )
  if (m.total > 5) return null
  return (
    <ol className="flex gap-2 rounded-xl bg-lembar px-4 py-3" aria-label={`${m.isi} dari ${m.total} selesai`}>
      {Array.from({ length: m.total }, (_, i) => <li key={i} className={`size-5 rounded-full border-2 border-fajar ${i < m.isi ? 'bg-fajar' : ''}`} />)}
    </ol>
  )
}

export function App() {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const dunia = useRef<Dunia | null>(null)
  const panah = useRef<SVGSVGElement>(null)
  const jarak = useRef<HTMLSpanElement>(null)
  const tangan = useRef<HTMLDivElement>(null)
  const [siap, setSiap] = useState(false)
  const { mulai, panel, selesai, dekat, suara, setelan, tanpa3d, tingkat, kegiatan, maju, teks, sebagian, dikerjakan, sikap, bersiap, dekatWarga, obrolan, dekatLihat, melihat, antar, pesan, bab: nomorBab, babak, pindah, masuk, buka } = useToko()
  const bab = useBab(), jumlah = bab.pos.length, pos = bab.pos[selesai]

  /** Anak 5–7 tahun mengandalkan suara. Setelah kalimatnya terdengar sampai habis, teksnya mengecil menjadi ikon pengeras. */
  const [teksKecil, setTeksKecil] = useState(false)
  const ucap = useCallback((id: IdNarasi, lalu?: () => void, paksa = false, sebagian: number[] | null = null) => {
    const s = useToko.getState()
    useToko.setState({ teks: id, sebagian })
    setTeksKecil(false)
    // Tulisan zikirnya dibiarkan sebentar, supaya anak sempat menirukan.
    ucapkan(id, paksa || s.suara, (terdengar) => { setTeksKecil(terdengar && s.suara && s.tingkat === 'kecil' && !DASAR_UCAPAN[id]?.arab); lalu?.() }, sebagian)
  }, [])
  const ajakan = useRef<IdNarasi | null>(null)
  const diberiTahu = useRef(false)
  /** Memberi salam kepada orang di tepi jalan. Tidak wajib, dan tidak mengubah kemajuan. */
  const sapa = useCallback((i: number | null) => {
    const s = useToko.getState()
    if (i === null || s.obrolan || s.melihat || s.pesan || s.panel || s.kegiatan || s.bersiap) return
    getar(14)
    diberiTahu.current = true
    useToko.setState({ obrolan: { i, langkah: 0 }, teks: null })
  }, [])
  /** Melihat Ka'bah, sumur, atau masjid dari dekat. Juga tidak wajib. */
  const lihat = useCallback(() => {
    const s = useToko.getState()
    if (!s.dekatLihat || s.obrolan || s.melihat || s.pesan || s.panel || s.kegiatan || s.bersiap) return
    getar(14)
    useToko.setState({ melihat: s.dekatLihat, teks: null })
  }, [])

  // Dunia 3D dibuat ulang setiap kali bab atau babaknya diganti, karena bentang alamnya berbeda.
  useEffect(() => {
    let tunggu = 0, d: Dunia | null = null
    const buat = () => {
      const d = new Dunia(kanvas.current!, nomorBab, babak, {
        onDekat: (dekat) => useToko.setState({ dekat }),
        // Panah dan tangan diperbarui langsung tanpa merender ulang React.
        onPandu: (p) => {
          if (panah.current) panah.current.style.transform = `rotate(${-p.sudut}rad)`
          if (jarak.current) jarak.current.textContent = `${Math.round(p.jarak)} m`
        },
        onTangan: (t) => {
          const el = tangan.current
          if (!el) return
          el.style.opacity = t ? '1' : '0'
          if (t) { el.style.translate = `${t.x - 14}px ${t.y - 6}px`; el.style.scale = t.tekan ? '0.86' : '1' }
        },
        onUcap: (id, lalu) => ucap(id, lalu && (() => { const s = useToko.getState(); if (s.kegiatan && !s.panel) ucap(lalu) })),
        onSikap: (sikap) => useToko.setState({ sikap }),
        onPandangan: gantiPandangan,
        umurPohon: umurPohon(useToko.getState().tanam),
        onPeta: () => useToko.getState().buka('peta'),
        onKewalahan: (kewalahan) => useToko.setState({ kewalahan }),
        onDekatWarga: (dekatWarga) => {
          useToko.setState({ dekatWarga })
          // Sekali saja, anak diberi tahu bahwa yang berkendara memberi salam lebih dulu.
          const s = useToko.getState()
          if (dekatWarga === null || diberiTahu.current || s.tingkat !== 'kecil' || sedangBicara()) return
          diberiTahu.current = true
          ucap('05-salam-dulu')
        },
        onSapa: (i) => sapa(i),
        onDekatLihat: (dekatLihat) => useToko.setState({ dekatLihat }),
        onDiJalan: (t) => {
          const sela = () => { const s = useToko.getState(); return !s.kegiatan && !s.panel && !s.obrolan && !s.melihat && !s.pesan && !s.bersiap && !s.pindah }
          if (!sela() || sedangBicara()) return false
          ucap(t.ucap, () => { if (sela()) ucap(t.lalu) })
          return true
        },
        tuntun: (dekat, geser) => {
          const a = tengah('analog')
          if (!a) return null
          const b = dekat && tengah('aksi')
          return b ? { dari: b, ucap: null } : { dari: a, ke: { x: a.x + geser.x * a.jauh, y: a.y - geser.y * a.jauh }, ucap: geser.y > 0 ? '04-analog' : null }
        },
        tombolPeriksa: () => tengah('periksa') ?? null,
        onMaju: (maju) => useToko.setState((s) => ({
          maju,
          // Pemain yang lebih besar mencari sendiri. Petunjuk lama dihapus saat kebaikannya berganti.
          teks: s.kegiatan === 'kebaikan' && s.tingkat !== 'kecil' && s.maju && s.maju.label !== maju.label ? null : s.kegiatan !== 'kebaikan' && s.teks && TEGURAN.test(s.teks) ? ajakan.current : s.teks,
        })),
        onKegiatanSelesai: () => {
          const { kegiatan } = useToko.getState()
          // Orang yang dibantu menanggapinya sendiri, jadi naratornya tidak ikut memuji.
          const alur = kegiatan && SINGGAH[kegiatan], sahut = alur?.sahut
          if (kegiatan !== 'hening' && sahut !== null) ucap(sahut ?? '03-bagus')
          if (kegiatan === 'tanam') useToko.setState((s) => ({ tanam: s.tanam ?? tanggal() }))
          // Pemain diberi waktu melihat hasil pekerjaannya dan mendengar pujiannya sampai habis sebelum haditsnya dibuka.
          const batas = performance.now() + (sahut ? 9000 : 4500)
          const bukaHadits = () => {
            if (useToko.getState().kegiatan !== kegiatan) return
            if (useToko.getState().panel) { tunggu = window.setTimeout(bukaHadits, 300); return }
            if (kegiatan !== 'hening' && sedangBicara() && performance.now() < batas) { tunggu = window.setTimeout(bukaHadits, 150); return }
            d.akhiriKegiatan(true)
            // Setelah dimuat, barangnya diantar dulu. Setelah sampai, yang dibuka pesannya. Kisahnya menunggu di kitab.
            if (alur?.lanjut) useToko.setState({ kegiatan: null, maju: null, antar: true })
            else useToko.setState((s) => ({ kegiatan: null, maju: null, antar: false, dikerjakan: s.selesai, ...(alur || babKini().pos[s.selesai]?.pesan ? { pesan: true, teks: null } : { panel: 'baca' as const }) }))
          }
          tunggu = window.setTimeout(bukaHadits, kegiatan === 'hening' ? 0 : 1900)
        },
      })
      dunia.current = d
      useToko.setState({ kewalahan: false })
      d.atur(useToko.getState().selesai, false)
      d.aturHemat(useToko.getState().setelan.hemat)
      d.aturHalus(useToko.getState().setelan.halus)
      d.aturTunggang(useToko.getState().setelan.tunggang)
      d.aturKetukJalan(!useToko.getState().setelan.analog)
      // Babaknya berganti di tengah permainan, jadi untanya langsung menunggu di awal jalan yang baru.
      const s = useToko.getState()
      if (s.mulai) { d.mulaiDari(s.selesai); d.atur(s.selesai, !s.panel && !s.pindah); d.angin.nyala(s.suara) }
      if (import.meta.env.MODE !== 'production') Object.assign(window, { __dunia: d, __toko: useToko })
      return d
    }
    setSiap(false)
    // Ditunda sebentar, supaya pilihan babnya tampil lebih dulu sebelum browser sibuk membuat medan.
    const awal = window.setTimeout(() => {
      try { d = buat() } catch (e) {
        console.warn('Tampilan 3D tidak tersedia:', e)
        useToko.setState({ tanpa3d: true })
      }
      setSiap(true)
    }, 40)
    return () => { clearTimeout(awal); clearTimeout(tunggu); d?.buang(); dunia.current = null }
  }, [ucap, sapa, nomorBab, babak])

  const jelajah = mulai && !panel, berjalan = jelajah && !kegiatan && !bersiap && !obrolan && !melihat && !pesan && !pindah
  const [judulPenuh, setJudulPenuh] = useState(true)
  useEffect(() => {
    if (!berjalan) return
    setJudulPenuh(true)
    if (tanpa3d) return
    const t = setTimeout(() => setJudulPenuh(false), 5000)
    return () => clearTimeout(t)
  }, [berjalan, selesai, tanpa3d])
  // Saat berjalan, teks narator menghilang sendiri supaya layar tetap lega.
  useEffect(() => {
    if (!teks || kegiatan || panel) return
    const t = setTimeout(() => useToko.setState({ teks: null }), 3000 + teksNarasi(teks, sebagian).length * 75)
    return () => clearTimeout(t)
  }, [teks, sebagian, kegiatan, panel])
  useEffect(() => dunia.current?.atur(selesai, jelajah && !pindah), [selesai, jelajah, pindah])
  // Babaknya selesai: untanya berjalan pergi sambil bintangnya tampil, lalu layarnya ditutup.
  useEffect(() => {
    if (pindah !== 'berangkat') return
    dunia.current?.berangkat()
    const t = setTimeout(() => useToko.setState({ pindah: 'tirai' }), 3300)
    return () => clearTimeout(t)
  }, [pindah])
  useEffect(() => dunia.current?.mengobrol(obrolan), [obrolan])
  useEffect(() => dunia.current?.mengamati(melihat ?? (pesan ? 'hasil' : null)), [melihat, pesan])
  useEffect(() => { aturKeras('narator', setelan.narator); aturKeras('alam', setelan.alam); aturGetar(setelan.getar); dunia.current?.aturHemat(setelan.hemat); dunia.current?.aturHalus(setelan.halus); dunia.current?.aturTunggang(setelan.tunggang); dunia.current?.aturKetukJalan(!setelan.analog) }, [setelan])
  useEffect(() => { dunia.current?.angin.nyala(mulai && suara); if (!suara) diam() }, [suara, mulai])
  useEffect(() => { if (siap && suara) siapkanNarasi(nomorBab, [pos?.kisah ?? bab.tamat, bab.pos[selesai + 1]?.kisah ?? bab.tamat], !!pos?.singgah) }, [siap, suara, nomorBab, selesai, pos, bab])
  useEffect(() => {
    // Warna panel mengikuti langitnya. Bab 3 dimulai pada malam hari, dan empat bacaan terakhir Bab 4 juga malam.
    const pagi = mulai && !(MALAM[nomorBab] ?? []).includes(pindah === 'berangkat' ? selesai - 1 : selesai)
    document.documentElement.dataset.fase = pagi ? 'pagi' : 'malam'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', pagi ? '#f4f7fa' : '#161d42')
  }, [mulai, selesai, nomorBab, pindah])
  // Kisah dibacakan saat panel dibuka. Di depan ayat, angin ikut hening.
  useEffect(() => {
    const b = babKini(), p = b.pos[useToko.getState().selesai]
    // Untuk umur 5–7 tahun, naratornya diatur oleh tampilan kisah.
    if (bercerita(useToko.getState())) useToko.setState({ teks: null })
    else if (panel === 'baca' && p) ucap(p.kisah)
    else if (panel === 'tamat') ucap(b.tamat)
    else if (panel) diam()
    if (!panel) return
    // Menu bisa dibuka di tengah kegiatan. Petunjuknya tetap ada setelah menu ditutup.
    return () => { diam(); if (!useToko.getState().kegiatan) useToko.setState({ teks: null }) }
  }, [panel, ucap])
  const hening = kegiatan === 'hening' || (panel === 'baca' && !!pos?.ayat)
  useEffect(() => { if (mulai) dunia.current?.angin.hening(hening) }, [hening, mulai])

  // Kalau kegiatannya dibatalkan, tombolnya tetap ada selama unta masih di dekat rehal, tetapi tidak dimulai lagi sendiri.
  const [batal, setBatal] = useState(false)
  useEffect(() => { if (!dekat) setBatal(false) }, [dekat, selesai])
  const mulaiPos = useCallback(() => {
    const s = useToko.getState(), p = babKini().pos[s.selesai], d = dunia.current, kecil = s.tingkat === 'kecil'
    if (!p || s.kegiatan || s.panel || s.bersiap) return
    setBatal(true)
    // Pemain yang memakai analog melihat untanya duduk dulu, baru kegiatan atau kisahnya terbuka.
    const setelahDuduk = (lalu: () => void, menepi?: boolean) => {
      if (!d || !s.setelan.analog) return lalu()
      useToko.setState({ bersiap: true, teks: null })
      d.dudukDulu(() => { useToko.setState({ bersiap: false }); lalu() }, menepi)
    }
    if (!p.kegiatan || !d || s.dikerjakan === s.selesai) return setelahDuduk(() => s.buka('baca'), kecil)
    const jenis = (s.antar && SINGGAH[p.kegiatan]?.lanjut) || p.kegiatan
    useToko.setState({ kegiatan: jenis, maju: null })
    d.mulaiKegiatan(jenis, s.tingkat)
    const daftar: Record<JenisKegiatan, IdNarasi | null> = {
      fajar: '10-fajar-ajak', bekal: kecil ? '20-bekal-ajak' : '21-bekal-ajak-tiga-malam', hening: '40-iqra-hening', kebaikan: '50-kebaikan-ajak',
      usia: kecil ? '31-usia-ajak' : '32-usia-ajak-urutan', jalan: '61-jalan-ajak', cuci: '71-cuci-ajak',
      nasab: kecil ? 'b1-10-nasab-ajak' : 'b1-11-nasab-ajak-nama', lentera: kecil ? 'b1-20-lentera-ajak' : 'b1-21-lentera-ajak-urut', kambing: kecil ? 'b1-30-kambing-ajak' : 'b1-31-kambing-ajak-pilih',
      giring: kecil ? 'b2-10-giring-ajak' : 'b2-11-giring-ajak-sabar', timbang: kecil ? 'b2-20-timbang-ajak' : 'b2-21-timbang-ajak-pas', dinding: kecil ? 'b2-30-dinding-ajak' : 'b2-31-dinding-ajak-pas',
      bukit: kecil ? 'b4-10-bukit-ajak' : 'b4-11-bukit-ajak-cari', perahu: kecil ? 'b4-30-perahu-ajak' : 'b4-31-perahu-ajak-jalur', air: kecil ? 'b4-40-air-ajak' : 'b4-41-air-ajak-jumlah', tanam: kecil ? 'b4-60-tanam-ajak' : 'b4-61-tanam-ajak-urut', waktu: 'b4-81-waktu-ajak', malam: 'b4-71-malam-ajak',
      // Mulai Bab 5, tiap kegiatan hanya punya satu ajakan.
      ikat: 'b5-10-ikat-ajak', penanda: 'b5-30-penanda-ajak', teduh: 'b5-50-teduh-ajak', bata: 'b5-60-bata-ajak', bagi: 'b5-70-bagi-ajak',
      // Kantung airnya diturunkan sendiri, jadi tidak ada yang perlu dijelaskan.
      kantung: 'b1-60-air-ajak', antar: null, pungut: 'b2-60-kantung-temu', kembali: 'b2-63-kantung-ajak',
    }
    const awal = (ajakan.current = daftar[jenis]), susulan = SUSULAN[jenis]
    setelahDuduk(() => awal && ucap(awal, jenis !== 'kebaikan' && !susulan ? undefined : () => {
      const { kegiatan, maju, tingkat, panel } = useToko.getState()
      if (susulan) { if (kegiatan === jenis && !panel) ucap(susulan); return }
      if (kegiatan === 'kebaikan' && maju?.isi === 0) ucap(tingkat === 'kecil' ? '51-silaturahmi' : '56-kebaikan-cari')
    }))
  }, [ucap])
  // Pos yang bersinggah dikerjakan jauh dari kitabnya, jadi bacaannya baru dibuka setelah untanya sampai di sana.
  const tinggalBaca = tanpa3d || (dikerjakan === selesai && !pos?.singgah)
  const bisaMulai = berjalan && !!pos && (dekat || tinggalBaca)
  // Dengan analog, pemain menekan tombol aksinya sendiri. Tanpa analog, kegiatannya langsung dimulai saat unta sampai.
  // Anak 5–7 tahun belum tentu tahu harus menekan apa, jadi setelah beberapa detik kegiatannya dimulai sendiri.
  const analog = setelan.analog && !tanpa3d, tungguAksi = !analog || antar ? 0 : tingkat === 'kecil' ? 4000 : null
  useEffect(() => {
    if (!bisaMulai || batal || tinggalBaca || tungguAksi === null) return
    if (!tungguAksi) return mulaiPos()
    const t = setTimeout(mulaiPos, tungguAksi)
    return () => clearTimeout(t)
  }, [bisaMulai, batal, tinggalBaca, tungguAksi, mulaiPos])
  const batalkan = useCallback(() => {
    // Barangnya sedang diturunkan sendiri. Tidak ada yang perlu dibatalkan.
    const { kegiatan } = useToko.getState()
    if (kegiatan && SINGGAH[kegiatan]?.sendiri) return
    dunia.current?.akhiriKegiatan(false)
    diam()
    useToko.setState({ kegiatan: null, maju: null, teks: null, bersiap: false })
  }, [])
  useEffect(() => {
    if (!kegiatan) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && !useToko.getState().panel) batalkan() }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [kegiatan, batalkan])

  const mulaiMain = (ulang?: boolean) => {
    // Suara dan layar penuh hanya diizinkan browser kalau diminta langsung dari sentuhan.
    if (suara) bangunkan()
    if (bisaKunciRebah) void layarPenuh(true)
    masuk(ulang)
    // Kalau dunianya harus diganti dulu, pembukanya menunggu layarnya terbuka lagi.
    if (useToko.getState().pindah) return
    dunia.current?.mulaiDari(useToko.getState().selesai)
    pembuka()
  }
  /** Kalimat pertama narator di awal bab, atau di awal babak kalau pemain melanjutkan dari sana. */
  const pembuka = () => {
    const { selesai: n, tanpa3d } = useToko.getState()
    if (tanpa3d) return
    const awal = n > 0 && babKini().babak?.find((b) => b.dari === n)?.ucap
    if (awal) return ucap(awal)
    if (n > 0) return
    const id = babKini().mulai
    if (!analog) return ucap(id)
    // Kalimat terakhir pembukanya tentang mengetuk jalan. Untuk pemain analog, kalimat itu diganti.
    ucap(id, () => { const s = useToko.getState(); if (s.mulai && !s.panel && !s.kegiatan) ucap('04-analog') }, false, kalimat(id).map((_, i) => i).slice(0, -1))
  }
  const pembukaKini = useRef(pembuka)
  pembukaKini.current = pembuka
  // "Ulangi dari awal" di panel tamat juga mengembalikan pemain ke lembah.
  const lama = useRef(selesai)
  useEffect(() => { if (mulai && selesai === 0 && lama.current > 0 && !useToko.getState().pindah) dunia.current?.mulaiDari(0); lama.current = selesai }, [selesai, mulai])
  // Setiap bacaan yang tuntas memasang satu keping bintang. Tampil sebentar di antara dua kegiatan, tidak pernah di tengahnya.
  const [keping, setKeping] = useState<number | null>(null)
  const babLama = useRef({ nomorBab, selesai })
  useEffect(() => {
    const l = babLama.current
    babLama.current = { nomorBab, selesai }
    if (!mulai || l.nomorBab !== nomorBab || selesai !== l.selesai + 1 || selesai === jumlah) return
    setKeping(selesai - 1)
    const bunyi = setTimeout(() => dunia.current?.angin.ketuk('taruh'), 420), hapus = setTimeout(() => setKeping(null), 2800)
    return () => { clearTimeout(bunyi); clearTimeout(hapus); setKeping(null) }
  }, [mulai, nomorBab, selesai, jumlah])
  const tutup = useCallback(() => buka(null), [buka])
  const bukaTirai = useCallback(() => { useToko.setState({ pindah: null, teks: null }); if (useToko.getState().selesai === 0) pembukaKini.current() }, [])
  const usaiObrolan = useCallback(() => useToko.setState({ obrolan: null }), []), usaiMelihat = useCallback(() => useToko.setState({ melihat: null }), [])
  const usaiPesan = useCallback(() => {
    const singgah = babKini().pos[useToko.getState().selesai]?.singgah
    // Tanpa tempat singgah, untanya sudah di depan kitab, jadi kisahnya langsung dibuka.
    useToko.setState({ pesan: false, ...(singgah ? {} : { panel: 'baca' as const }) })
    if (singgah?.lalu) ucap(singgah.lalu)
  }, [ucap])
  const geserTuas = useCallback((a: { x: number; y: number } | null) => dunia.current?.geserTuas(a), [])
  const sorot = useCallback((a: Adegan | null, ke?: number, ruang?: Ruang, halaman?: GambarHalaman | null) => dunia.current?.sorot(a, ke, ruang, halaman), [])
  const letakUnta = useCallback(() => dunia.current?.letakUnta ?? null, [])
  const keJudul = useCallback(() => {
    diam()
    useToko.getState().keluar()
    dunia.current?.keJudul()
  }, [])
  const cerita = bercerita({ panel, tingkat, tanpa3d }) && !!pos
  // Pada tingkat lanjut, kebaikan yang harus dicari ditampilkan sebagai teks yang menetap.
  const cari = kegiatan === 'kebaikan' && tingkat !== 'kecil' ? maju?.label : undefined
  const isiPesan = pos?.singgah?.pesan ?? pos?.pesan, dasar = teks ? DASAR_UCAPAN[teks] : undefined
  const bisaSapa = berjalan && !bisaMulai && dekatWarga !== null, bisaLihat = berjalan && !bisaMulai && !bisaSapa && dekatLihat !== null, alur = pos?.kegiatan && SINGGAH[pos.kegiatan], menemani = kegiatan ?? (antar ? alur?.lanjut : null), pendamping = menemani && teks && !cari && SUARA_WARGA.has(teks) ? PENDAMPING[menemani] : undefined
  const kontrol = analog && berjalan, namaAksi = !pos?.kegiatan || tanpa3d || dikerjakan === selesai ? 'Baca' : !pos.singgah ? 'Mulai kegiatan' : alur?.lanjut || antar ? 'Bantu' : 'Bereskan'
  // Selama singgah, judulnya tentang singgahannya. Kisah di kitabnya belum dimulai.
  const judul = pos?.singgah && !tanpa3d && dikerjakan !== selesai ? (antar ? pos.singgah.antar : pos.singgah.judul) : pos?.judul

  return (
    <>
      <canvas key={`${nomorBab}-${babak}`} ref={kanvas} className="absolute inset-0 size-full" aria-label={bab.gambar} />
      <Watermark />
      {!mulai && <Judul siap={siap} mulai={mulaiMain} />}
      {mulai && obrolan && !panel && <Obrolan key={`obrolan-${obrolan.i}`} {...obrolan} tutup={usaiObrolan} />}
      {mulai && melihat && !panel && <Lihat key={melihat} isi={LIHAT[melihat]} tutup={usaiMelihat} />}
      {mulai && pesan && isiPesan && !panel && <Lihat isi={isiPesan} tutup={usaiPesan} sampaiHabis tombol={pos?.singgah ? undefined : 'Lanjut'} />}
      {mulai && !cerita && !obrolan && !melihat && !pesan && !pindah && (
        <div className={`pointer-events-none absolute inset-0 flex flex-col justify-between select-none ${TEPI_MAIN}`}>
          <div className="flex items-start justify-between gap-3">
            {kegiatan && SINGGAH[kegiatan]?.sendiri ? <span /> : kegiatan ? (
              <button type="button" onClick={batalkan} className="pointer-events-auto min-h-11 rounded-full bg-lembar px-4 text-base font-bold hover:bg-lapis">Nanti dulu</button>
            ) : pos || judulPenuh ? (
              // Judul tampil sebentar, lalu tinggal panah dan jarak. Judulnya tetap bisa dilihat di menu.
              // Penunjuk arah ini sekaligus tombol untuk membuka peta.
              <button type="button" onClick={() => buka('peta')} className="pointer-events-auto relative flex min-h-11 min-w-0 items-center gap-2 rounded-3xl bg-lembar py-1.5 pr-4 pl-3 text-left before:absolute before:-inset-2 hover:bg-lapis">
                {pos && !tanpa3d && <svg ref={panah} viewBox="0 0 24 24" className="size-7 shrink-0 text-fajar" fill="currentColor" aria-hidden><path d="M12 2.5 19.5 20 12 16 4.5 20z" /></svg>}
                <span className="block min-w-0 leading-tight">
                  <span className={`grid duration-500 motion-safe:transition-[grid-template-columns,grid-template-rows] ${judulPenuh ? 'grid-cols-[1fr] grid-rows-[1fr]' : 'grid-cols-[0fr] grid-rows-[0fr]'}`}>
                    <span className="min-h-0 min-w-0 overflow-hidden font-bold text-ellipsis whitespace-nowrap">{judul ?? 'Semua bacaan selesai'}</span>
                  </span>
                  <span className={`block ${judulPenuh ? 'truncate text-base text-samar' : 'font-bold whitespace-nowrap'}`}>
                    {!pos ? 'Silakan berkeliling' : judulPenuh && <>Bacaan {selesai + 1}/{jumlah}{!tanpa3d && ' · '}</>}
                    {pos && !tanpa3d && <span ref={jarak} className="tabular-nums" />}
                  </span>
                </span>
                {!judulPenuh && <span className="-mr-1 text-samar"><Ikon g="peta" /></span>}
                <span className="sr-only">Buka peta</span>
              </button>
            ) : <span />}
            {/* Di layar tegak yang sempit, tombol pandangan turun ke baris kedua supaya judul bacaannya tidak terpotong. */}
            <div className="flex w-24.5 shrink-0 flex-wrap justify-end gap-2.5 lapang:w-auto">
              {berjalan && !tanpa3d && <button type="button" aria-label="Naik di punggung unta" aria-pressed={setelan.tunggang} onClick={gantiPandangan} className={`pointer-events-auto relative order-last grid size-11 shrink-0 place-items-center rounded-full before:absolute before:-inset-y-1 before:inset-x-0 lapang:order-none ${setelan.tunggang ? 'bg-fajar text-diatas-fajar' : 'bg-lembar hover:bg-lapis'}`}><Ikon g="mata" /></button>}
              <TombolGerigi gaya="bg-lembar" />
              <button type="button" aria-label="Menu" onClick={() => buka('menu')} className="pointer-events-auto relative grid size-11 shrink-0 place-items-center rounded-full bg-lembar before:absolute before:-inset-y-2 before:-right-2 before:left-0 hover:bg-lapis"><Ikon g="menu" /></button>
            </div>
          </div>
          {/* Di layar tegak teksnya di atas analog. Di layar yang lebar, teksnya di antara analog dan tombol aksi. */}
          <div className={kontrol ? 'grid grid-cols-[auto_1fr_auto] items-end gap-3 px-1.5 pb-2' : `flex flex-col items-center gap-3 ${maju?.periksa ? 'pendek:pr-46' : ''}`}>
            {kontrol && <div className={`row-start-2 lapang:row-start-1 ${setelan.sisi === 'kiri' ? 'col-start-1' : 'col-start-3'}`}><Analog ukuran={setelan.ukuran} onGeser={geserTuas} /></div>}
            {kontrol && <div className={`row-start-2 lapang:row-start-1 ${setelan.sisi === 'kiri' ? 'col-start-3' : 'col-start-1'}`}><Aksi ukuran={setelan.ukuran} kiri={setelan.sisi === 'kanan'} sikap={sikap} berbeban={antar && !!alur?.pelan} ajak={bisaMulai ? namaAksi : bisaSapa ? 'Salam' : bisaLihat ? 'Lihat' : null} onUtama={() => { getar(14); if (bisaMulai) mulaiPos(); else if (bisaSapa) sapa(dekatWarga); else if (bisaLihat) lihat(); else dunia.current?.aksi('duduk') }} onAksi={(a) => { getar(14); dunia.current?.aksi(a) }} /></div>}
            {maju && !bersiap && (
              <div className="flex items-center justify-center gap-3">
                <div className="empty:hidden pendek:absolute pendek:top-(--tepi) pendek:left-1/2 pendek:-translate-x-1/2"><Kemajuan m={maju} /></div>
                {/* Di HP rebah tombolnya di pojok kanan bawah, supaya tidak menutupi barang di tengah layar. */}
                {maju.periksa && <button type="button" id="periksa" onClick={() => dunia.current?.periksa()} className={`pointer-events-auto flex min-h-14 items-center gap-2.5 rounded-xl bg-fajar px-7 text-xl font-bold text-diatas-fajar hover:brightness-110 pendek:absolute pendek:right-[max(var(--tepi),env(safe-area-inset-right))] pendek:bottom-[max(var(--tepi),env(safe-area-inset-bottom))] ${maju.periksa === 'ajak' ? 'ajak' : ''}`}><Ikon g="cek" />Sudah pas</button>}
              </div>
            )}
            {!kontrol && bisaMulai && (batal || tinggalBaca) && (
              <button type="button" onClick={mulaiPos} className="pointer-events-auto min-h-16 rounded-xl bg-fajar px-9 text-xl font-bold text-diatas-fajar hover:brightness-110">{namaAksi}</button>
            )}
            {!kontrol && bisaSapa && (
              <button type="button" onClick={() => sapa(dekatWarga)} className="pointer-events-auto flex min-h-14 items-center gap-2.5 rounded-xl bg-fajar px-7 text-xl font-bold text-diatas-fajar hover:brightness-110"><Ikon g="salam" />Beri salam</button>
            )}
            {!kontrol && bisaLihat && (
              <button type="button" onClick={lihat} className="pointer-events-auto flex min-h-14 items-center gap-2.5 rounded-xl bg-fajar px-7 text-xl font-bold text-diatas-fajar hover:brightness-110"><Ikon g="mata" />Lihat dari dekat</button>
            )}
            {/* Hanya pengerasnya yang menerima sentuhan. Ketukan di atas teks diteruskan ke dunia di belakangnya. */}
            {jelajah && (cari || teks) && (
              <div className={`flex max-w-xl items-center justify-self-center rounded-3xl bg-lembar md:max-w-3xl ${kontrol ? 'col-span-3 row-start-1 lapang:col-span-1 lapang:col-start-2' : ''} ${teksKecil ? '' : 'py-0.5 pr-5 pl-1'}`}>
                <button type="button" onClick={() => ucap(teks ?? '56-kebaikan-cari', undefined, true, sebagian)} aria-label="Dengarkan lagi" className={`pointer-events-auto grid shrink-0 place-items-center rounded-full text-fajar hover:bg-lapis ${pendamping ? 'relative my-1.5 mr-3 ml-1.5 size-14 pendek:size-12' : 'size-12'}`}>
                  {/* Gambar orangnya hanya tampil kalau kalimatnya memang diucapkan dengan suaranya. */}
                  {pendamping ? <><Potret busana={pendamping.busana} className="size-full" /><span className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-fajar text-diatas-fajar [&_svg]:size-4"><Ikon g="pengeras" /></span></> : <Ikon g="pengeras" />}
                </button>
                <p aria-live="polite" className={teksKecil ? 'sr-only' : 'text-[1.0625rem] leading-snug text-pretty md:text-xl pendek:text-lg pendek:leading-tight'}>
                  {pendamping && <strong className="block text-base text-fajar pendek:text-sm">{pendamping.peran}</strong>}
                  {cari && <strong className="block text-fajar">{cari}</strong>}
                  {dasar?.arab && <span lang="ar" dir="rtl" className="block font-arab text-[1.9rem] leading-[1.9] pendek:text-2xl">{dasar.arab}</span>}
                  {cari ? NARASI[teks ?? '56-kebaikan-cari'] : teks && teksNarasi(teks, sebagian)}
                  {dasar && <span className="block text-sm text-samar">{dasar.label}</span>}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      {keping !== null && (berjalan || pindah === 'berangkat') && (
        <div role="status" className="muncul-sebentar pointer-events-none absolute inset-x-0 top-[16%] mx-auto w-fit rounded-full bg-lembar p-4 pendek:top-[8%] pendek:p-2">
          <Bintang isi={keping + 1} total={jumlah} baru={keping} className="size-36 pendek:size-28" />
          <span className="sr-only">Keping {keping + 1} dari {jumlah} terpasang</span>
        </div>
      )}
      <div ref={tangan} aria-hidden className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-300">
        <svg viewBox="0 0 24 24" className="size-16 drop-shadow-lg" fill="#fff" stroke="#1a2445" strokeWidth="1.3" strokeLinejoin="round"><path d="M7.2 3.4a1.6 1.6 0 0 1 3.2 0v6.1l.3-.1a1.6 1.6 0 0 1 2.7.6 1.6 1.6 0 0 1 2.7.5 1.6 1.6 0 0 1 2.7 1.2v4.1c0 3.4-2.2 5.7-5.5 5.7h-1c-2 0-3.500-.9-4.600-2.600L4.300 14c-.5-.8-.3-1.700.4-2.200.7-.4 1.500-.300 2.100.300l.4.500z" /></svg>
      </div>
      {(mulai || panel === 'setelan' || panel === 'pasang') && (cerita ? <Kisah key={pos.id} p={pos} tutup={tutup} sorot={sorot} /> : <Panel tutup={tutup} keJudul={keJudul} letak={letakUnta} />)}
      {mulai && pindah === 'tirai' && <Tirai siap={siap} usai={bukaTirai} />}
    </>
  )
}
