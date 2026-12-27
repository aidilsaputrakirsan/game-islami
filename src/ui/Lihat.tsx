import { useCallback, useEffect, useRef, useState } from 'react'
import { type IdLihat, LIHAT } from '../data/lihat'
import { teksNarasi } from '../data/narasi'
import { diam, ucapkan } from '../narator'
import { useToko } from '../toko'
import { Tombol } from './Dialog'
import { Ikon } from './Ikon'
import { Rujukan } from './Isi'
import { TEPI_MAIN } from './tepi'

/** Melihat sesuatu dari dekat, misalnya Hijr atau sumur Zamzam. Naratornya menjelaskan sebentar, dan dasar haditsnya selalu tampil. */
export function Lihat({ id, tutup }: { id: IdLihat; tutup: () => void }) {
  const l = LIHAT[id], kecil = useToko((s) => s.tingkat) === 'kecil', kotak = useRef<HTMLElement>(null)
  const [habis, setHabis] = useState(false)
  const bacakan = useCallback((paksa = false) => { setHabis(false); ucapkan(l.ucap, paksa || useToko.getState().suara, () => setHabis(true)) }, [l])
  useEffect(() => { kotak.current?.focus(); bacakan(); return diam }, [bacakan])
  // Sama seperti percakapan: anak kecil yang sudah selesai mendengarkan tidak perlu mencari tombolnya.
  useEffect(() => {
    if (!habis || !kecil || !useToko.getState().suara) return
    const t = setTimeout(tutup, 6000)
    return () => clearTimeout(t)
  }, [habis, kecil, tutup])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') tutup() }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [tutup])
  return (
    <section ref={kotak} role="dialog" aria-label={l.judul} tabIndex={-1} className={`pointer-events-none absolute inset-0 flex flex-col justify-end outline-none select-none ${TEPI_MAIN}`}>
      <div className="muncul-naik pointer-events-auto mx-auto w-full max-w-2xl rounded-3xl bg-lembar p-4 md:p-5 pendek:mr-0 pendek:max-w-[25rem] pendek:p-3">
        <h2 className="font-judul text-2xl leading-tight text-fajar pendek:text-xl">{l.judul}</h2>
        <p aria-live="polite" className="mt-1.5 text-[1.2rem] leading-snug text-pretty md:text-[1.35rem] pendek:text-[1.0625rem]">{teksNarasi(l.ucap)}</p>
        <div className="mt-3 flex items-center justify-between gap-3 pendek:mt-2">
          <button type="button" onClick={() => bacakan(true)} aria-label="Dengarkan lagi" className="-ml-1 grid size-12 shrink-0 place-items-center rounded-full text-fajar hover:bg-lapis"><Ikon g="pengeras" /></button>
          <p className="min-w-0 flex-1 text-base leading-snug text-samar pendek:text-sm">{kecil ? l.kutipan.rujukan.label : <Rujukan r={l.kutipan.rujukan} />}</p>
          <Tombol onClick={tutup}>Jalan lagi</Tombol>
        </div>
      </div>
    </section>
  )
}
