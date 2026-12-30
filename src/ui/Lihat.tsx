import { useCallback, useEffect, useRef, useState } from 'react'
import { AYAT, NAMA_SURAH } from '../data/ayat'
import { type IdNarasi, teksNarasi } from '../data/narasi'
import type { Pos } from '../data/skema'
import { diam, ucapkan } from '../narator'
import { useToko } from '../toko'
import { Tombol } from './Dialog'
import { Ikon } from './Ikon'
import { Rujukan } from './Isi'
import { TEPI_MAIN } from './tepi'

type Isi = { judul: string; ucap: IdNarasi; kutipan?: Pos['kutipan']; ayat?: string }
/**
 * Melihat sesuatu dari dekat, misalnya Hijr atau sumur Zamzam, atau pesan setelah menolong seseorang. Naratornya menjelaskan sebentar, dan dasarnya selalu tampil.
 * sampaiHabis = pesannya bagian dari perjalanan, jadi baru bisa ditutup setelah naratornya selesai.
 */
export function Lihat({ isi, tutup, sampaiHabis, tombol = 'Jalan lagi' }: { isi: Isi; tutup: () => void; sampaiHabis?: boolean; tombol?: string }) {
  const kecil = useToko((s) => s.tingkat) === 'kecil', kotak = useRef<HTMLElement>(null), ayat = isi.ayat ? AYAT[isi.ayat] : null
  const [habis, setHabis] = useState(false)
  const [lengkap, setLengkap] = useState(!sampaiHabis)
  const bacakan = useCallback((paksa = false) => { setHabis(false); ucapkan(isi.ucap, paksa || useToko.getState().suara, () => { setHabis(true); setLengkap(true) }) }, [isi])
  useEffect(() => { kotak.current?.focus(); bacakan(); return diam }, [bacakan])
  // Sama seperti percakapan: anak kecil yang sudah selesai mendengarkan tidak perlu mencari tombolnya.
  useEffect(() => {
    if (!habis || !kecil || !useToko.getState().suara) return
    const t = setTimeout(tutup, 6000)
    return () => clearTimeout(t)
  }, [habis, kecil, tutup])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && lengkap) tutup() }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [tutup, lengkap])
  return (
    <section ref={kotak} role="dialog" aria-label={isi.judul} tabIndex={-1} className={`pointer-events-none absolute inset-0 flex flex-col justify-end outline-none select-none ${TEPI_MAIN}`}>
      {/* Kartu berisi ayat lebih tinggi, jadi di layar lebar letaknya di kanan supaya pemandangannya tetap terlihat. */}
      <div className={`muncul-naik pointer-events-auto mx-auto w-full rounded-3xl bg-lembar p-4 md:p-5 pendek:mr-0 pendek:max-w-[25rem] pendek:p-3 ${ayat ? 'max-w-2xl lg:landscape:mr-0 lg:landscape:max-w-[28rem]' : 'max-w-2xl'}`}>
        <h2 className="font-judul text-2xl leading-tight text-fajar pendek:text-xl">{isi.judul}</h2>
        <p aria-live="polite" className="mt-1.5 text-[1.2rem] leading-snug text-pretty md:text-[1.35rem] pendek:text-[1.0625rem]">{teksNarasi(isi.ucap)}</p>
        {/* Ayatnya ditampilkan sebagai teks saja. Suara mesin tidak pernah membacakannya. */}
        {ayat && (
          <div className="mt-3 rounded-2xl bg-lapis px-4 py-2 pendek:mt-2 pendek:px-3 pendek:py-1">
            <p lang="ar" dir="rtl" className="font-quran text-[1.3rem] leading-[2.1] pendek:text-[1.05rem] pendek:leading-[1.95]">{ayat.ayat.map((a) => a.arab).join(' ۝ ')}</p>
            <p className="mt-0.5 text-base leading-snug text-samar max-md:sr-only pendek:sr-only">{ayat.ayat.map((a) => a.arti).join(' ')}</p>
          </div>
        )}
        <div className="mt-3 flex items-center justify-between gap-3 pendek:mt-2">
          <button type="button" onClick={() => bacakan(true)} aria-label="Dengarkan lagi" className="-ml-1 grid size-12 shrink-0 place-items-center rounded-full text-fajar hover:bg-lapis"><Ikon g="pengeras" /></button>
          <p className="min-w-0 flex-1 text-base leading-snug text-samar pendek:text-sm">
            {isi.ayat && (kecil ? <>Surat <span className="whitespace-nowrap">{NAMA_SURAH[isi.ayat]}</span></> : <a href={ayat!.url} target="_blank" rel="noreferrer" className="underline decoration-garis decoration-2 underline-offset-4 hover:decoration-fajar">Surat {NAMA_SURAH[isi.ayat]}</a>)}
            {isi.kutipan && (kecil ? isi.kutipan.rujukan.label : <Rujukan r={isi.kutipan.rujukan} />)}
          </p>
          <Tombol onClick={tutup} disabled={!lengkap}>{tombol}</Tombol>
        </div>
      </div>
    </section>
  )
}
