import { useEffect, useRef, useState } from 'react'
import { kalimat, NARASI } from '../data/narasi'
import type { Adegan, GambarHalaman, Pos } from '../data/skema'
import type { Ruang } from '../dunia/Dunia'
import { ceritakan, diam } from '../narator'
import { useBab, useToko } from '../toko'
import { Dialog, Tombol } from './Dialog'
import { Ikon } from './Ikon'
import { AyatPos, IsiPos } from './Isi'
import { TEPI_MAIN } from './tepi'

/** Berapa kali pemandangan di kalimat ke-n sudah berturut-turut sama. */
const urutan = (a: Adegan[], n: number) => { let k = 0; while (n - k > 0 && a[n - k - 1] === a[n]) k++; return k }

/**
 * Tampilan bacaan untuk umur 5–7 tahun: satu kalimat, satu pemandangan.
 * Dunia 3D tetap terlihat. Tombol lanjut baru menyala setelah kisahnya didengar sampai habis. Hadits lengkapnya ada di tombol pendamping.
 */
export function Kisah({ p, tutup, sorot }: { p: Pos; tutup: () => void; sorot: (a: Adegan | null, ke?: number, ruang?: Ruang, halaman?: GambarHalaman | null) => void }) {
  const tuntas = useToko((s) => s.tuntas), selesai = useToko((s) => s.selesai), akhir = selesai + 1 === useBab().pos.length
  const semua = kalimat(p.kisah)
  const [ke, setKe] = useState(0)
  const [habis, setHabis] = useState(false)
  /** Kalimat terjauh yang sudah diputar. Kalimat sesudahnya belum bisa dilompati. */
  const [terjauh, setTerjauh] = useState(0)
  /** Kisahnya pernah didengar sampai habis. Setelah itu anak bebas mengulang atau melanjutkan. */
  const [lengkapDidengar, setLengkapDidengar] = useState(false)
  const [lengkap, setLengkap] = useState(false)
  const kotak = useRef<HTMLElement>(null), judul = useRef<HTMLHeadingElement>(null), kartu = useRef<HTMLDivElement>(null)
  const [layar, setLayar] = useState(0)

  const mulai = (n: number, paksa = false) => {
    setHabis(false)
    ceritakan(p.kisah, n, paksa || useToko.getState().suara, (i) => { setKe(i); setTerjauh((t) => Math.max(t, i)) }, () => { setHabis(true); setLengkapDidengar(true) })
  }
  useEffect(() => {
    kotak.current?.focus()
    mulai(0)
    return () => diam()
  }, [])
  // Ruang di antara judul dan kartunya ikut dihitung kamera, supaya kitabnya tidak tertutup kisah yang kalimatnya panjang. Dihitung lagi kalau layarnya diputar.
  useEffect(() => sorot(p.adegan[ke], urutan(p.adegan, ke), { atas: judul.current!.offsetTop + judul.current!.offsetHeight, bawah: kartu.current!.offsetTop }, p.halaman?.[ke]), [p, ke, sorot, layar])
  useEffect(() => { const h = () => setLayar((n) => n + 1); addEventListener('resize', h); return () => removeEventListener('resize', h) }, [])
  useEffect(() => () => sorot(null), [sorot])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && !lengkap) tutup() }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [lengkap, tutup])

  return (
    <>
      <section ref={kotak} role="dialog" aria-label={p.judul} tabIndex={-1} className={`pointer-events-none absolute inset-0 flex flex-col justify-between gap-3 outline-none select-none ${TEPI_MAIN}`}>
        <div className="flex items-start justify-between gap-3">
          <h2 ref={judul} className="grid min-h-11 content-center rounded-3xl bg-lembar px-4 py-1.5 font-judul text-xl leading-tight pendek:min-h-9 pendek:px-3 pendek:text-base">{p.judul}</h2>
          <button type="button" onClick={tutup} aria-label="Tutup" className="pointer-events-auto relative grid size-11 shrink-0 place-items-center rounded-full bg-lembar before:absolute before:-inset-2 hover:bg-lapis"><Ikon g="tutup" /></button>
        </div>
        <div ref={kartu} className="muncul-naik pointer-events-auto mx-auto w-full max-w-2xl rounded-3xl bg-lembar p-4 md:p-5 pendek:p-2.5">
          <div className="flex items-start gap-2">
            <button type="button" onClick={() => mulai(0, true)} aria-label="Dengarkan lagi" className="-mt-1 grid size-12 shrink-0 place-items-center rounded-full text-fajar hover:bg-lapis"><Ikon g="pengeras" /></button>
            {/* Semua kalimat ditumpuk di tempat yang sama, jadi tombol di bawahnya tidak bergeser saat kalimatnya berganti. */}
            <div className="grid flex-1 text-[1.45rem] leading-snug text-pretty md:text-[1.65rem] pendek:text-[1.2rem] pendek:leading-tight">
              {semua.map((k, i) => <p key={i} aria-hidden={i !== ke} aria-live={i === ke ? 'polite' : undefined} className={`col-start-1 row-start-1 duration-300 motion-safe:transition-opacity ${i === ke ? '' : 'opacity-0'}`}>{k}</p>)}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-x-3 pendek:mt-1.5">
            <div className="min-w-0 flex-1">
              {semua.length > 1 && (
                <div className="flex" role="group" aria-label="Kalimat">
                  {semua.map((_, i) => (
                    <button key={i} type="button" aria-label={`Kalimat ${i + 1}`} aria-current={i === ke || undefined} disabled={!lengkapDidengar && i > terjauh} onClick={() => mulai(i, false)} className="grid h-11 w-9 place-items-center pendek:h-9">
                      <span className={`size-3.5 rounded-full border-2 border-fajar ${i <= ke ? 'bg-fajar' : ''}`} />
                    </button>
                  ))}
                </div>
              )}
              <p className="text-sm leading-tight text-samar"><strong className="text-fajar">{p.status === 'shahih' ? 'Shahih' : 'Pendapat ulama'}</strong>{' · '}{p.kutipan.rujukan.label}</p>
            </div>
            <button type="button" onClick={() => { diam(); setLengkap(true) }} className="min-h-12 shrink-0 rounded-xl bg-lapis px-4 text-base font-bold hover:bg-garis">{p.ayat ? 'Lihat ayat' : 'Pendamping'}</button>
            {/* Selama narator bercerita, tombolnya redup dan terisi sedikit demi sedikit, jadi anak melihat bahwa ia perlu menunggu. */}
            <button type="button" onClick={tuntas} disabled={!lengkapDidengar} aria-label={akhir ? 'Selesaikan bab' : 'Lanjutkan perjalanan'} className={`relative min-h-14 shrink-0 overflow-clip rounded-xl px-5 text-xl font-bold pendek:min-h-12 ${lengkapDidengar ? 'bg-fajar text-diatas-fajar hover:brightness-110' : 'bg-lapis text-samar'} ${habis ? 'ajak' : ''}`}>
              {!lengkapDidengar && <span className="absolute inset-y-0 left-0 bg-fajar/35 ease-linear motion-safe:transition-[width]" style={{ width: `${((ke + 1) / semua.length) * 100}%`, transitionDuration: `${semua[ke].length * 70}ms` }} />}
              <span className="relative flex items-center gap-2">{akhir ? 'Selesai' : 'Lanjut'}<Ikon g={lengkapDidengar ? 'lanjut' : 'pengeras'} /></span>
            </button>
          </div>
        </div>
      </section>
      {lengkap && (
        <Dialog judul="Untuk pendamping" tutup={() => { setLengkap(false); if (!habis) mulai(ke) }} kaki={<Tombol penuh jenis="kedua" onClick={() => { setLengkap(false); if (!habis) mulai(ke) }}>Kembali ke kisah</Tombol>}>
          <p className="text-xl text-pretty">{NARASI[p.kisah]}</p>
          <AyatPos p={p} />
          <div className="mt-7"><IsiPos p={p} tanpaAyat /></div>
          {p.catatan && <p className="mt-6 text-base text-samar">{p.catatan}</p>}
        </Dialog>
      )}
    </>
  )
}
