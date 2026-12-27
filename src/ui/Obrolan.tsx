import { useCallback, useEffect, useRef, useState } from 'react'
import { type IdNarasi, teksNarasi } from '../data/narasi'
import { jawabSalam, SAPAAN } from '../data/warga'
import { diam, ucapkan } from '../narator'
import { useToko } from '../toko'
import { Tombol } from './Dialog'
import { Ikon } from './Ikon'
import { Rujukan } from './Isi'
import { Potret } from './Potret'
import { TEPI_MAIN } from './tepi'

const SALAM = [0]
/**
 * Bercakap-cakap dengan warga di tepi jalan. Pemain yang memberi salam lebih dulu, lalu orangnya menjawab dan menyampaikan satu adab.
 * Ucapannya kalimat game, bukan kutipan orang pada masa itu, dan dasar haditsnya selalu ditampilkan.
 */
export function Obrolan({ i, langkah, tutup }: { i: number; langkah: number; tutup: () => void }) {
  const orang = SAPAAN[useToko((s) => s.bab)][i], kecil = useToko((s) => s.tingkat) === 'kecil', kotak = useRef<HTMLElement>(null)
  const [habis, setHabis] = useState(false)
  const bicara = useCallback((n: number, paksa = false) => {
    const { suara } = useToko.getState(), ucap = (id: IdNarasi, lalu: () => void, sebagian?: number[]) => ucapkan(id, paksa || suara, lalu, sebagian)
    useToko.setState({ obrolan: { i, langkah: n } })
    setHabis(false)
    if (n === 0) ucap('01-mulai', () => bicara(1, paksa), SALAM)
    else if (n === 1) ucap(jawabSalam(orang), () => bicara(2, paksa))
    else ucap(orang.ucap, () => setHabis(true))
  }, [i, orang])
  useEffect(() => { kotak.current?.focus(); bicara(0); return diam }, [bicara])
  // Anak kecil yang sudah selesai mendengarkan tidak perlu mencari tombolnya.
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
  const balon = 'w-fit max-w-full rounded-2xl px-4 py-2 text-pretty'
  return (
    <section ref={kotak} role="dialog" aria-label={`Percakapan dengan ${orang.peran.toLowerCase()}`} tabIndex={-1} className={`pointer-events-none absolute inset-0 flex flex-col justify-end outline-none select-none ${TEPI_MAIN}`}>
      <div className="muncul-naik pointer-events-auto mx-auto w-full max-w-2xl rounded-3xl bg-lembar p-4 pendek:mr-0 pendek:max-w-[25rem] pendek:p-3">
        <div aria-live="polite" className="flex flex-col gap-2.5 text-[1.2rem] leading-snug md:text-[1.35rem] pendek:gap-1.5 pendek:text-[1.0625rem]">
          <p className={`${balon} self-end rounded-br-md bg-fajar font-bold text-diatas-fajar`}><span className="sr-only">Kamu: </span>{teksNarasi('01-mulai', SALAM).slice(0, -1)}</p>
          <div className="flex items-end gap-2.5">
            <Potret busana={orang.busana} className="size-16 pendek:size-12" />
            {/* Tinggi baloonnya sudah disiapkan sejak awal, supaya kartunya tidak melompat saat kalimatnya bertambah. */}
            <div className="min-h-26 min-w-0 flex-1 content-end pendek:min-h-18">
              <p className="mb-1 text-base font-bold text-fajar pendek:text-sm">{orang.peran}</p>
              <div className={`${balon} rounded-bl-md bg-lapis`}>
                {langkah === 0 ? <span className="titik-titik" role="img" aria-label="Mendengarkan"><i /><i /><i /></span> : <>{teksNarasi(jawabSalam(orang))}{langkah === 2 && <> {teksNarasi(orang.ucap)}</>}</>}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 pendek:mt-2">
          <button type="button" onClick={() => bicara(langkah === 2 ? 2 : 0, true)} aria-label="Dengarkan lagi" className="-ml-1 grid size-12 shrink-0 place-items-center rounded-full text-fajar hover:bg-lapis"><Ikon g="pengeras" /></button>
          <p className={`min-w-0 flex-1 text-base leading-snug text-samar pendek:text-sm ${langkah === 2 ? '' : 'invisible'}`}>
            {/* Umur 5–7 tahun hanya melihat labelnya, supaya tidak terbawa keluar dari game. */}
            {kecil ? orang.kutipan.rujukan.label : <Rujukan r={orang.kutipan.rujukan} />}
          </p>
          <Tombol onClick={tutup}>Jalan lagi</Tombol>
        </div>
      </div>
    </section>
  )
}
