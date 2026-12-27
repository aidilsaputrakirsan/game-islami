import { useEffect, useRef } from 'react'
import { BAB, BAB_NANTI, DAFTAR_BAB } from '../data/bab'
import { useToko } from '../toko'
import { Bintang } from './Bintang'

/** Kartu bab di layar judul, lengkap dengan kemajuannya masing-masing. Bab yang belum dibuat ikut terlihat, tetapi tidak bisa dipilih. Di HP rebah kartunya dua kolom, supaya semua babnya muat. */
export function PilihBab() {
  const { bab, kemajuan, pilihBab } = useToko(), daftar = useRef<HTMLFieldSetElement>(null)
  // Di layar pendek, bab yang terakhir dimainkan bisa berada di bawah batas gulir. Sisanya 28 piksel, supaya kartu berikutnya ikut mengintip.
  useEffect(() => {
    const kartu = daftar.current?.querySelector('input:checked')?.closest('label'), gulir = kartu?.closest('.gulir')
    if (kartu && gulir) gulir.scrollTop = Math.max(0, kartu.offsetTop + kartu.offsetHeight + 28 - gulir.clientHeight)
  }, [])
  return (
    <>
      <fieldset ref={daftar} className="grid gap-2 pendek:grid-cols-2 pendek:gap-1.5">
        <legend className="sr-only">Pilih bab</legend>
        {DAFTAR_BAB.map((n) => {
          const b = BAB[n], sudah = kemajuan[n] ?? 0, jumlah = b.pos.length
          return (
            <label key={n} className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-garis px-3 py-1.5 pendek:gap-2 pendek:px-2.5 pendek:py-1 has-checked:border-fajar has-checked:bg-lapis has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-fajar">
              <input type="radio" name="bab" value={n} checked={bab === n} onChange={() => pilihBab(n)} className="sr-only" />
              <Bintang isi={sudah} total={jumlah} className="size-11 shrink-0 md:size-12 pendek:size-8" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3 text-base text-samar pendek:gap-1 pendek:text-sm"><span>Bab {n}</span><span className="tabular-nums">{sudah === jumlah ? 'Selesai' : `${sudah}/${jumlah}`}</span></span>
                <span className="block font-judul text-lg leading-tight text-balance md:text-xl pendek:text-base pendek:leading-tight">{b.judul}</span>
              </span>
            </label>
          )
        })}
      </fieldset>
      <ul aria-label="Bab yang segera hadir" className="mt-2 grid grid-cols-2 gap-2 pendek:mt-1.5">
        {BAB_NANTI.map((b) => (
          <li key={b.nomor} className="rounded-xl border-2 border-dashed border-garis px-3 py-1.5 text-samar">
            <span className="flex items-baseline justify-between gap-2 text-sm"><span>Bab {b.nomor}</span><span>Segera</span></span>
            <span className="block font-judul text-base leading-tight text-balance">{b.judul}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
