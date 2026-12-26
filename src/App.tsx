import { useCallback, useEffect, useRef, useState } from 'react'
import { bangunkan } from './audio'
import { bab3 } from './data/bab3'
import { type IdNarasi, NARASI } from './data/narasi'
import type { JenisKegiatan } from './data/skema'
import { Dunia } from './dunia/Dunia'
import type { Maju } from './dunia/kegiatan'
import { bisaKunciRebah, bisaPenuh, layarPenuh, layarSentuh, usePenuh, useTegak } from './layar'
import { diam, sedangBicara, siapkanNarasi, ucapkan } from './narator'
import { JUMLAH, useToko } from './toko'
import { Tombol } from './ui/Dialog'
import { Panel } from './ui/Panel'
import { PilihUmur } from './ui/PilihUmur'

const Ikon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const TombolIkon = ({ label, d, onClick, tekan }: { label: string; d: string; onClick: () => void; tekan?: boolean }) => (
  <button type="button" aria-label={label} title={label} aria-pressed={tekan} onClick={onClick} className="grid size-12 place-items-center rounded-xl bg-lembar hover:bg-lapis"><Ikon d={d} /></button>
)

/** Jarak dari tepi layar, termasuk poni dan sudut melengkung HP. Besarnya diatur lewat --tepi. */
const TEPI = 'pt-[max(var(--tepi),env(safe-area-inset-top))] pr-[max(var(--tepi),env(safe-area-inset-right))] pb-[max(var(--tepi),env(safe-area-inset-bottom))] pl-[max(var(--tepi),env(safe-area-inset-left))]'
const PENGERAS = 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11'

function Judul({ mulai }: { mulai: (ulang?: boolean) => void }) {
  const selesai = useToko((s) => s.selesai), tegak = useTegak()
  return (
    <main className={`pointer-events-none absolute inset-0 flex flex-col justify-end select-none [--tepi:1.25rem] md:justify-center md:[--tepi:3.5rem] pendek:justify-center pendek:[--tepi:0.75rem] ${TEPI}`}>
      <div className="pointer-events-auto max-w-lg rounded-2xl bg-lembar p-6 md:p-9 pendek:max-w-xl pendek:px-6 pendek:py-4">
        <div className="pendek:flex pendek:items-baseline pendek:gap-4">
          <h1 className="font-judul text-5xl leading-none md:text-6xl pendek:text-4xl">Jejak Sirah</h1>
          <p className="mt-3 font-judul text-2xl text-fajar pendek:mt-0 pendek:text-xl">Bab 3: Gua Hira</p>
        </div>
        <p className="mt-5 mb-3 font-bold pendek:mt-2 pendek:mb-2">Siapa yang bermain?</p>
        <PilihUmur />
        <div className="mt-7 flex flex-wrap gap-3 pendek:mt-4">
          <Tombol onClick={() => mulai()}>{selesai === 0 ? 'Mulai perjalanan' : selesai === JUMLAH ? 'Kunjungi lagi' : `Lanjutkan dari bacaan ${selesai + 1}`}</Tombol>
          {selesai > 0 && <Tombol jenis="kedua" onClick={() => mulai(true)}>Ulangi dari awal</Tombol>}
        </div>
        {layarSentuh && tegak && !bisaKunciRebah && <p className="mt-5 flex items-center gap-3 text-base text-samar"><span className="shrink-0 text-fajar"><Ikon d="M5 2.5h7a1.5 1.5 0 0 1 1.5 1.5v12.5A1.5 1.5 0 0 1 12 18H5a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 5 2.5zM17 6.5a7 7 0 0 1 3.5 6v6M23 16l-2.5 2.5L18 16" /></span>Putar HP ke samping supaya pandangannya lebih luas.</p>}
      </div>
    </main>
  )
}

/** Kemajuan kegiatan: hitungan per barang, atau titik-titik. */
function Kemajuan({ m }: { m: Maju }) {
  if (m.rincian) return (
    <ul className="flex flex-wrap justify-center gap-2">
      {m.rincian.map((r) => (
        <li key={r.nama} className={`rounded-xl px-4 py-2 font-bold tabular-nums ${r.isi === r.butuh ? 'bg-fajar text-diatas-fajar' : 'bg-lembar'}`}>{r.nama} {r.butuh > 1 ? `${r.isi}/${r.butuh}` : r.isi ? '✓' : ''}</li>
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
  const { mulai, panel, selesai, dekat, suara, tanpa3d, tingkat, kegiatan, maju, teks, dikerjakan, masuk, buka } = useToko()
  const pos = bab3.pos[selesai], penuh = usePenuh()

  const ucap = useCallback((id: IdNarasi, lalu?: () => void) => {
    useToko.setState({ teks: id })
    ucapkan(id, useToko.getState().suara, lalu)
  }, [])

  useEffect(() => {
    let tunggu = 0
    try {
      const d = (dunia.current = new Dunia(kanvas.current!, {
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
        onUcap: (id) => ucap(id),
        onMaju: (maju) => useToko.setState((s) => ({
          maju,
          // Pemain yang lebih besar mencari sendiri. Petunjuk lama dihapus saat kebaikannya berganti.
          teks: s.kegiatan === 'kebaikan' && s.tingkat !== 'kecil' && s.maju && s.maju.label !== maju.label ? null : s.teks,
        })),
        onKegiatanSelesai: () => {
          const { kegiatan } = useToko.getState()
          if (kegiatan !== 'hening') ucap('03-bagus')
          // Pemain diberi waktu melihat hasil pekerjaannya dan mendengar pujiannya sampai habis sebelum haditsnya dibuka.
          const batas = performance.now() + 4500
          const bukaHadits = () => {
            if (useToko.getState().kegiatan !== kegiatan) return
            if (kegiatan !== 'hening' && sedangBicara() && performance.now() < batas) { tunggu = window.setTimeout(bukaHadits, 150); return }
            d.akhiriKegiatan(true)
            useToko.setState((s) => ({ kegiatan: null, maju: null, dikerjakan: s.selesai, panel: 'baca' }))
          }
          tunggu = window.setTimeout(bukaHadits, kegiatan === 'hening' ? 0 : 1900)
        },
      }))
      d.atur(useToko.getState().selesai, false)
      if (import.meta.env.MODE !== 'production') Object.assign(window, { __dunia: d, __toko: useToko })
      setSiap(true)
      return () => { clearTimeout(tunggu); d.buang() }
    } catch (e) {
      console.warn('Tampilan 3D tidak tersedia:', e)
      useToko.setState({ tanpa3d: true })
      setSiap(true)
    }
  }, [ucap])

  const jelajah = mulai && !panel
  // Saat berjalan, teks narator menghilang sendiri supaya layar tetap lega.
  useEffect(() => {
    if (!teks || kegiatan || panel) return
    const t = setTimeout(() => useToko.setState({ teks: null }), 3000 + NARASI[teks].length * 75)
    return () => clearTimeout(t)
  }, [teks, kegiatan, panel])
  useEffect(() => dunia.current?.atur(selesai, jelajah), [selesai, jelajah])
  useEffect(() => { if (mulai) dunia.current?.angin.nyala(suara); if (!suara) diam() }, [suara, mulai])
  useEffect(() => { if (siap && suara) siapkanNarasi(selesai) }, [siap, suara, selesai])
  useEffect(() => {
    const pagi = mulai && selesai > 0
    document.documentElement.dataset.fase = pagi ? 'pagi' : 'malam'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', pagi ? '#f4f7fa' : '#161d42')
  }, [mulai, selesai])
  // Kisah dibacakan saat panel dibuka. Di depan ayat, angin ikut hening.
  useEffect(() => {
    const p = bab3.pos[useToko.getState().selesai]
    if (panel === 'baca' && p) ucap(p.kisah)
    else if (panel === 'tamat') ucap('80-tamat')
    else if (panel) diam()
    if (!panel) return
    return () => { diam(); useToko.setState({ teks: null }) }
  }, [panel, ucap])
  const hening = kegiatan === 'hening' || (panel === 'baca' && !!pos?.ayat)
  useEffect(() => { if (mulai) dunia.current?.angin.hening(hening) }, [hening, mulai])

  const mulaiPos = useCallback(() => {
    const s = useToko.getState(), p = bab3.pos[s.selesai], d = dunia.current
    if (!p || s.kegiatan || s.panel) return
    if (!p.kegiatan || !d || s.dikerjakan === s.selesai) return s.buka('baca')
    useToko.setState({ kegiatan: p.kegiatan, maju: null })
    d.mulaiKegiatan(p.kegiatan, s.tingkat)
    const ajakan: Record<JenisKegiatan, IdNarasi> = {
      fajar: '10-fajar-ajak', bekal: s.tingkat === 'kecil' ? '20-bekal-ajak' : '21-bekal-ajak-tiga-malam', hening: '40-iqra-hening', kebaikan: '50-kebaikan-ajak',
      usia: s.tingkat === 'kecil' ? '31-usia-ajak' : '32-usia-ajak-urutan', jalan: '61-jalan-ajak', cuci: '71-cuci-ajak',
    }
    ucap(ajakan[p.kegiatan], p.kegiatan !== 'kebaikan' ? undefined : () => {
      const { kegiatan, maju, tingkat } = useToko.getState()
      if (kegiatan === 'kebaikan' && maju?.isi === 0) ucap(tingkat === 'kecil' ? '51-silaturahmi' : '56-kebaikan-cari')
    })
  }, [ucap])
  // Kegiatan langsung dimulai saat unta sampai. Kalau dibatalkan, tombolnya muncul selama unta masih di dekat rehal.
  const [batal, setBatal] = useState(false)
  useEffect(() => { if (!dekat) setBatal(false) }, [dekat, selesai])
  const tinggalBaca = tanpa3d || dikerjakan === selesai
  const bisaMulai = jelajah && !!pos && !kegiatan && (dekat || tinggalBaca)
  useEffect(() => { if (bisaMulai && !batal && !tinggalBaca) { setBatal(true); mulaiPos() } }, [bisaMulai, batal, tinggalBaca, mulaiPos])
  const batalkan = useCallback(() => {
    dunia.current?.akhiriKegiatan(false)
    diam()
    useToko.setState({ kegiatan: null, maju: null, teks: null })
  }, [])
  useEffect(() => {
    if (!kegiatan) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') batalkan() }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [kegiatan, batalkan])

  const mulaiMain = (ulang?: boolean) => {
    // Suara dan layar penuh hanya diizinkan browser kalau diminta langsung dari sentuhan.
    if (suara) bangunkan()
    if (bisaKunciRebah) void layarPenuh(true)
    masuk(ulang)
    const n = useToko.getState().selesai
    dunia.current?.mulaiDari(n)
    if (n === 0 && !useToko.getState().tanpa3d) ucap('01-mulai')
  }
  // "Ulangi dari awal" di panel tamat juga mengembalikan pemain ke lembah.
  const lama = useRef(selesai)
  useEffect(() => { if (mulai && selesai === 0 && lama.current > 0) dunia.current?.mulaiDari(0); lama.current = selesai }, [selesai, mulai])
  const tutup = useCallback(() => buka(null), [buka])
  // Pada tingkat lanjut, kebaikan yang harus dicari ditampilkan sebagai teks yang menetap.
  const cari = kegiatan === 'kebaikan' && tingkat !== 'kecil' ? maju?.label : undefined

  return (
    <>
      <canvas ref={kanvas} className="absolute inset-0 size-full" aria-label="Diorama Jabal Nur dan Gua Hira" />
      {!siap && <p className="absolute inset-0 grid place-items-center">Menyiapkan medan…</p>}
      {siap && !mulai && <Judul mulai={mulaiMain} />}
      {mulai && (
        <div className={`pointer-events-none absolute inset-0 flex flex-col justify-between select-none [--tepi:0.75rem] md:[--tepi:1.25rem] pendek:[--tepi:0.625rem] ${TEPI}`}>
          <div className="flex items-start justify-between gap-3">
            {kegiatan ? (
              <button type="button" onClick={batalkan} className="pointer-events-auto min-h-12 rounded-xl bg-lembar px-5 font-bold hover:bg-lapis">Nanti dulu</button>
            ) : (
              <div className="flex min-w-0 items-center gap-3 rounded-xl bg-lembar py-2 pr-5 pl-3">
                {pos && !tanpa3d && <svg ref={panah} viewBox="0 0 24 24" className="size-9 shrink-0 text-fajar" fill="currentColor" aria-hidden><path d="M12 2.5 19.5 20 12 16 4.5 20z" /></svg>}
                <div className="min-w-0 leading-tight">
                  <p className="line-clamp-2 font-bold">{pos ? pos.judul : 'Semua bacaan selesai'}</p>
                  <p className="truncate text-base text-samar">{pos ? <>Bacaan {selesai + 1}/{JUMLAH}{!tanpa3d && <> · <span ref={jarak} className="tabular-nums" /></>}</> : 'Silakan berkeliling'}</p>
                </div>
              </div>
            )}
            <div className="flex max-w-40 shrink-0 flex-wrap justify-end gap-2 *:pointer-events-auto sm:max-w-none">
              {!kegiatan && <TombolIkon label="Catatan" d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14" onClick={() => buka('catatan')} />}
              <TombolIkon label="Suara" tekan={suara} d={suara ? PENGERAS : 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5'} onClick={() => { if (!suara) bangunkan(); useToko.setState({ suara: !suara }) }} />
              {!kegiatan && <TombolIkon label="Panduan" d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" onClick={() => buka('tentang')} />}
              {bisaPenuh && <TombolIkon label="Layar penuh" tekan={penuh} d={penuh ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} onClick={() => void layarPenuh(!penuh)} />}
            </div>
          </div>
          <div className="flex flex-col items-center gap-3">
            {maju && <div className="pendek:absolute pendek:top-(--tepi) pendek:left-1/2 pendek:-translate-x-1/2"><Kemajuan m={maju} /></div>}
            {bisaMulai && (batal || tinggalBaca) && (
              <button type="button" onClick={mulaiPos} className="pointer-events-auto min-h-16 rounded-xl bg-fajar px-9 text-xl font-bold text-diatas-fajar hover:brightness-110">{pos.kegiatan && !tinggalBaca ? 'Mulai kegiatan' : 'Baca'}</button>
            )}
            {/* Hanya pengerasnya yang menerima sentuhan. Ketukan di atas teks diteruskan ke dunia di belakangnya. */}
            {jelajah && (cari || teks) && (
              <div className="flex max-w-xl items-center gap-1 rounded-xl bg-lembar py-2 pr-5 pl-2 pendek:max-w-3xl pendek:py-0.5">
                <button type="button" onClick={() => ucapkan(teks ?? '56-kebaikan-cari')} aria-label="Dengarkan lagi" className="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-lg text-fajar hover:bg-lapis"><Ikon d={PENGERAS} /></button>
                <p aria-live="polite" className="text-xl leading-snug text-balance pendek:text-lg pendek:leading-tight pendek:text-wrap">
                  {cari && <strong className="block text-fajar">{cari}</strong>}
                  {cari ? NARASI[teks ?? '56-kebaikan-cari'] : teks && NARASI[teks]}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      <div ref={tangan} aria-hidden className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-300">
        <svg viewBox="0 0 24 24" className="size-16 drop-shadow-lg" fill="#fff" stroke="#1a2445" strokeWidth="1.3" strokeLinejoin="round"><path d="M7.2 3.4a1.6 1.6 0 0 1 3.2 0v6.1l.3-.1a1.6 1.6 0 0 1 2.7.6 1.6 1.6 0 0 1 2.7.5 1.6 1.6 0 0 1 2.7 1.2v4.1c0 3.4-2.2 5.7-5.5 5.7h-1c-2 0-3.500-.9-4.600-2.600L4.300 14c-.5-.8-.3-1.700.4-2.200.7-.4 1.500-.300 2.100.300l.4.500z" /></svg>
      </div>
      {mulai && <Panel tutup={tutup} />}
    </>
  )
}
