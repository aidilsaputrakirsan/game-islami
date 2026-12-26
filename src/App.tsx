import { useCallback, useEffect, useRef, useState } from 'react'
import { bab3 } from './data/bab3'
import { Dunia, type Pandu } from './dunia/Dunia'
import { JUMLAH, useToko } from './toko'
import { Tombol } from './ui/Dialog'
import { Panel } from './ui/Panel'

const Ikon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const TombolIkon = ({ label, d, onClick, tekan }: { label: string; d: string; onClick: () => void; tekan?: boolean }) => (
  <button type="button" aria-label={label} title={label} aria-pressed={tekan} onClick={onClick} className="grid size-12 place-items-center rounded-xl bg-lembar hover:bg-lapis"><Ikon d={d} /></button>
)

function Judul({ mulai }: { mulai: (ulang?: boolean) => void }) {
  const selesai = useToko((s) => s.selesai)
  return (
    <main className="pointer-events-none absolute inset-0 flex flex-col justify-end p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:justify-center md:p-14">
      <div className="pointer-events-auto max-w-md rounded-2xl bg-lembar p-6 md:p-9">
        <h1 className="font-judul text-5xl leading-none md:text-6xl">Jejak Sirah</h1>
        <p className="mt-3 font-judul text-2xl text-fajar">Bab 3: Gua Hira</p>
        <p className="mt-4 text-pretty">Daki Jabal Nur dan ikuti awal turunnya wahyu lewat tujuh bacaan dari hadits shahih.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Tombol onClick={() => mulai()}>{selesai === 0 ? 'Mulai perjalanan' : selesai === JUMLAH ? 'Kunjungi lagi' : `Lanjutkan dari bacaan ${selesai + 1}`}</Tombol>
          {selesai > 0 && <Tombol jenis="kedua" onClick={() => mulai(true)}>Ulangi dari awal</Tombol>}
        </div>
      </div>
    </main>
  )
}

export function App() {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const dunia = useRef<Dunia | null>(null)
  const panah = useRef<SVGSVGElement>(null)
  const jarak = useRef<HTMLSpanElement>(null)
  const tuas = useRef<HTMLDivElement>(null)
  const [siap, setSiap] = useState(false)
  const { mulai, panel, selesai, dekat, suara, tanpa3d, masuk, buka } = useToko()
  const pos = bab3.pos[selesai]

  useEffect(() => {
    try {
      const d = (dunia.current = new Dunia(kanvas.current!, {
        onDekat: (dekat) => useToko.setState({ dekat }),
        // Panah diperbarui langsung tanpa merender ulang React.
        onPandu: (p: Pandu) => {
          if (panah.current) panah.current.style.transform = `rotate(${-p.sudut}rad)`
          if (jarak.current) jarak.current.textContent = `${Math.round(p.jarak)} m`
        },
        onTuas: (t) => {
          const el = tuas.current
          if (!el) return
          el.style.display = t ? 'block' : 'none'
          if (!t) return
          el.style.translate = `${t.x - 56}px ${t.y - 56}px`
          ;(el.firstElementChild as HTMLElement).style.translate = `${t.dx * 36}px ${t.dy * 36}px`
        },
      }))
      d.atur(useToko.getState().selesai, false)
      if (import.meta.env.MODE !== 'production') Object.assign(window, { __dunia: d, __toko: useToko })
      setSiap(true)
      return () => d.buang()
    } catch (e) {
      console.warn('Tampilan 3D tidak tersedia:', e)
      useToko.setState({ tanpa3d: true })
      setSiap(true)
    }
  }, [])

  const jelajah = mulai && !panel
  useEffect(() => dunia.current?.atur(selesai, jelajah), [selesai, jelajah])
  useEffect(() => { if (mulai) dunia.current?.angin.nyala(suara) }, [suara, mulai])
  useEffect(() => {
    const pagi = mulai && selesai / JUMLAH > 0.55
    document.documentElement.dataset.fase = pagi ? 'pagi' : 'malam'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', pagi ? '#f4f7fa' : '#161d42')
  }, [mulai, selesai])

  const bisaBaca = jelajah && !!pos && (dekat || tanpa3d)
  useEffect(() => {
    if (!bisaBaca) return
    const h = (e: KeyboardEvent) => { if (e.code === 'KeyE' && !e.repeat && !e.ctrlKey && !e.metaKey) buka('baca') }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [bisaBaca, buka])

  const mulaiMain = (ulang?: boolean) => { masuk(ulang); dunia.current?.mulaiDari(useToko.getState().selesai) }
  // "Ulangi dari awal" di panel tamat juga mengembalikan pemain ke lembah.
  const lama = useRef(selesai)
  useEffect(() => { if (mulai && selesai === 0 && lama.current > 0) dunia.current?.mulaiDari(0); lama.current = selesai }, [selesai, mulai])
  const tutup = useCallback(() => buka(null), [buka])

  return (
    <>
      <canvas ref={kanvas} className="absolute inset-0 size-full" aria-label="Diorama Jabal Nur dan Gua Hira" />
      <div ref={tuas} aria-hidden className="pointer-events-none absolute top-0 left-0 hidden size-28 rounded-full border-2 border-white/60 bg-black/20"><div className="absolute top-8 left-8 size-12 rounded-full bg-white/80" /></div>
      {!siap && <p className="absolute inset-0 grid place-items-center">Menyiapkan medan…</p>}
      {siap && !mulai && <Judul mulai={mulaiMain} />}
      {mulai && (
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] md:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3 rounded-xl bg-lembar py-2 pr-5 pl-3">
              {pos && !tanpa3d && <svg ref={panah} viewBox="0 0 24 24" className="size-9 shrink-0 text-fajar" fill="currentColor" aria-hidden><path d="M12 2.5 19.5 20 12 16 4.5 20z" /></svg>}
              <div className="min-w-0 leading-tight">
                <p className="line-clamp-2 font-bold">{pos ? pos.judul : 'Semua bacaan selesai'}</p>
                <p className="truncate text-base text-samar">{pos ? <>Bacaan {selesai + 1}/{JUMLAH}{!tanpa3d && <> · <span ref={jarak} className="tabular-nums" /></>}</> : 'Silakan berkeliling'}</p>
              </div>
            </div>
            <div className="pointer-events-auto flex gap-2">
              <TombolIkon label="Catatan" d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14" onClick={() => buka('catatan')} />
              <TombolIkon label="Suara angin" tekan={suara} d={suara ? 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11' : 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5'} onClick={() => useToko.setState({ suara: !suara })} />
              <TombolIkon label="Panduan" d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" onClick={() => buka('tentang')} />
            </div>
          </div>
          <div className="flex justify-center">
            {bisaBaca ? (
              <button type="button" onClick={() => buka('baca')} className="pointer-events-auto min-h-14 rounded-xl bg-fajar px-7 text-xl font-bold text-diatas-fajar hover:brightness-110">
                Baca <kbd className="ml-2 hidden rounded-md border-2 border-current px-2 font-teks text-base pointer-fine:inline">E</kbd>
              </button>
            ) : jelajah && selesai === 0 && !tanpa3d && (
              <p className="rounded-xl bg-lembar px-5 py-3 text-center">
                <span className="hidden pointer-fine:inline">Jalan dengan W A S D, seret layar untuk melihat. Ikuti panah.</span>
                <span className="pointer-fine:hidden">Geser jempol kiri untuk berjalan, kanan untuk melihat. Ikuti panah.</span>
              </p>
            )}
          </div>
        </div>
      )}
      {mulai && <Panel tutup={tutup} />}
    </>
  )
}
