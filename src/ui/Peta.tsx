import { useEffect, useState } from 'react'
import { awalBabak, type NomorBab } from '../data/bab'
import { DENAH, type IkonTempat, LETAK, proyeksikan, sisiTulisan } from '../data/denah'
import { useBab, useToko } from '../toko'
import { Dialog } from './Dialog'
import { GAMBAR, Ikon } from './Ikon'

/** Letak dan arah hadap unta pemain di dunia. */
export type LetakUnta = { x: number; y: number; z: number; hadap: number }
const FOTO = import.meta.glob<string>('../denah/*.webp', { eager: true, query: '?url', import: 'default' })
const IKON: Record<IkonTempat, string> = {
  kabah: 'M4 7.500 12 4l8 3.500v9L12 20l-8-3.500zM4 7.500l8 3.500 8-3.500M12 11v9M4 10.500l8 3.500 8-3.500',
  sumur: 'M5 11.500h14V20H5zM5 15.700h14M9.500 11.500v4.200M14.500 15.700V20M7 11.500V5h10v6.500M12 5v3.500',
  gua: 'M2.500 19.500C3.500 11 7 5 12 5s8.500 6 9.500 14.500zM9 19.500c0-4 1.200-6 3-6s3 2 3 6',
  laut: 'M3 9q2.250-2.500 4.500 0T12 9t4.500 0T21 9M3 15.500q2.250-2.500 4.500 0t4.500 0 4.500 0 4.500 0',
  kurma: 'M11.500 21c.8-4 .8-7.500.5-11M12 10C10 7.500 7 7.500 5 10M12 10c2-2.500 5-2.500 7 0M12 10c-.5-3-2.500-5-5.500-5M12 10c.5-3 2.500-5 5.500-5',
  rumah: 'M3.500 20V8.500h17V20zM3.500 8.500V6h3v2.500M17.500 8.500V6h3v2.500M10 20v-5.500h4V20',
  kandang: 'M5.500 5v15M12 5v15M18.500 5v15M2.500 9.500h19M2.500 15h19',
  tenda: 'M2.500 19.500 12 5l9.500 14.500zM12 5v-2M12 11.500 8.500 19.500M12 11.500l3.500 8',
  matahari: 'M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 1 0 0-9M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800',
  kolam: 'M12 6.500c5.500 0 9.500 2.500 9.500 5.500s-4 5.500-9.500 5.500S2.500 15 2.500 12 6.500 6.500 12 6.500M7.500 12q1.500-1.500 3 0t3 0 3 0',
  batu: 'M3 19.500v-6h8.500v6zM12.500 19.500v-6H21v6zM7.500 13V7H16v6z',
  masjid: 'M3 8.500h18M4.500 8.500V20M19.500 8.500V20M9.500 8.500V20M14.500 8.500V20M2.500 20h19',
}

/**
 * Peta satu bab, dilihat dari atas, satu gambar per babak. Seluruh babaknya muat di layar, jadi tidak perlu digeser atau diperbesar.
 * Arah petanya tetap, dan hanya tanda untanya yang berputar. Yang ditandai hanya kitab, tempat, dan unta pemain.
 */
export function Peta({ tutup, letak }: { tutup: () => void; letak: () => LetakUnta | null }) {
  const bab = useBab(), nomor = bab.nomor as NomorBab, { selesai, babak: kini } = useToko()
  const [no, setNo] = useState(kini)
  // Dunianya berhenti selama peta dibuka, jadi letak untanya cukup dibaca sekali.
  const [unta] = useState(letak)
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.code === 'KeyM' && !e.repeat) tutup() }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [tutup])
  const denah = DENAH[nomor], bagian = denah[no], { p, kitab, tempat } = LETAK[nomor][no], awal = awalBabak(nomor, no)
  const foto = FOTO[`../denah/${nomor}-${no}${bagian.jadi && selesai >= bagian.jadi ? '-jadi' : ''}.webp`]
  const di = ([x, y]: number[]) => ({ left: `${x}%`, top: `${y}%` })
  const tampil = bagian.tempat.map((t, i) => ({ ...t, di: tempat[i] })).filter((t) => selesai >= (t.sejak ?? 0) && selesai < (t.sebelum ?? Infinity))
  const u = unta && no === kini ? { di: proyeksikan(p, unta), putar: Math.atan2(Math.sin(unta.hadap) * p[0], (-Math.cos(unta.hadap) * p[3]) / 0.75) } : null
  const sisi = u && sisiTulisan(u.di, kitab, tampil)
  return (
    <Dialog judul={`Peta Bab ${nomor}`} tutup={tutup} tinggi>
      <div className="flex h-full flex-col gap-3 pendek:flex-row pendek:gap-5">
        {/* Gambarnya sebesar mungkin, tetapi selalu utuh. */}
        <div className="@container-[size] grid min-h-0 flex-1 place-items-center pendek:flex-none pendek:self-stretch pendek:[aspect-ratio:3/4]">
          <div className="@container relative aspect-3/4 w-[min(100cqw,75cqh)] overflow-hidden rounded-2xl bg-[#d8bf95] text-[#1a2445] select-none">
            <img src={foto} alt={`${bagian.nama} dilihat dari atas`} width={720} height={960} draggable={false} className="size-full" />
            {tampil.map((t) => (
              <span key={t.nama} data-tempat style={di(t.di)} className={`absolute flex items-center gap-1 rounded-full bg-[#f4f7fa] px-2 py-0.5 tulisan-peta font-bold whitespace-nowrap shadow-md ${{ atas: '-translate-x-1/2 -translate-y-full', bawah: '-translate-x-1/2', serong: '-translate-full' }[t.sisi]}`}>
                <svg viewBox="0 0 24 24" className={`size-[1.3em] shrink-0 text-[#a5480f] ${t.sisi === 'serong' ? '@max-[20rem]:hidden' : '@max-[14rem]:hidden'}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={IKON[t.ikon]} /></svg>{t.nama}
              </span>
            ))}
            <ol>
              {kitab.map((k, i) => {
                const n = awal + i, tuntas = n < selesai, berikut = n === selesai
                return (
                  <li key={n} data-kitab style={di(k)} className={`absolute grid -translate-1/2 place-items-center rounded-full border-3 border-white font-bold shadow-md ${berikut ? 'ajak size-10 bg-[#a5480f] text-xl text-white @max-[17rem]:size-8 @max-[17rem]:text-base' : tuntas ? 'size-8 bg-[#2f6b4f] text-white @max-[17rem]:size-7' : 'size-8 bg-[#e2e9f0] text-lg text-[#4d5a7d] @max-[17rem]:size-7 @max-[17rem]:text-sm'}`}>
                    <span className="sr-only">Bacaan {n + 1}: {bab.pos[n].judul}, {tuntas ? 'sudah selesai' : berikut ? 'berikutnya' : 'belum'}</span>
                    {tuntas ? <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={GAMBAR.cek} /></svg> : <span aria-hidden>{n + 1}</span>}
                  </li>
                )
              })}
            </ol>
            {u && (
              <div data-unta style={di(u.di)} className="absolute">
                <span className="absolute grid size-8 -translate-1/2 place-items-center rounded-full border-3 border-[#1f4fa3] bg-white shadow-md">
                  <svg viewBox="0 0 24 24" className="size-5 text-[#1f4fa3]" style={{ transform: `rotate(${u.putar}rad)` }} fill="currentColor" aria-hidden><path d="M12 2 20 21 12 16.500 4 21z" /></svg>
                </span>
                {/* Di dekat tepi gambar, tulisannya digeser ke dalam supaya tidak terpotong. */}
                <span className={`absolute flex items-center gap-1.5 rounded-full bg-[#1f4fa3] py-1 pr-3 pl-2 tulisan-peta font-bold whitespace-nowrap text-white shadow-md ${sisi === 'atas' ? 'bottom-5' : 'top-5'} ${u.di[0] < 25 ? '-left-4' : u.di[0] > 75 ? '-right-4' : '-translate-x-1/2'}`}><svg viewBox="0 0 24 24" className="size-[1.4em] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={GAMBAR.unta} /></svg>Kamu di sini</span>
              </div>
            )}
            {no > kini && <p className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#1a2445] px-4 py-1 text-base font-bold whitespace-nowrap text-white">Belum sampai</p>}
          </div>
        </div>
        <div className="pendek:flex pendek:min-w-0 pendek:flex-1 pendek:flex-col pendek:justify-center pendek:pt-11">
          {/* Lebar tombol mengikuti namanya, supaya lima babak tetap sebaris di HP tersempit tanpa mengecilkan tulisan. Di HP rebah dibagi dua kolom. */}
          <ol className={`flex pendek:gap-1.5 ${denah.length > 4 ? 'gap-1 sm:gap-2 pendek:grid pendek:grid-cols-2' : 'gap-2 pendek:flex-col'}`}>
            {denah.map((g, i) => (
              <li key={g.nama} className={denah.length > 4 ? 'w-min grow pendek:w-auto' : 'min-w-0 flex-1'}>
                <button type="button" aria-pressed={i === no} onClick={() => setNo(i)} className={`flex h-full min-h-14 w-full flex-col items-center justify-center rounded-xl py-1.5 text-base/tight font-bold text-balance ${denah.length > 4 ? '' : 'px-1'} pendek:min-h-11 pendek:flex-row pendek:justify-start ${denah.length > 4 ? 'pendek:gap-2 pendek:px-2 pendek:text-left' : 'pendek:gap-3 pendek:px-4'} ${i === no ? 'bg-fajar text-diatas-fajar' : `bg-lapis hover:bg-garis ${i > kini ? 'text-samar' : ''}`}`}>
                  {i === kini ? <Ikon g="unta" /> : <span aria-hidden className="grid h-6 min-w-6 place-items-center">{i + 1}</span>}{g.nama}
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-2.5 text-center text-sm text-samar pendek:text-left">Gambar ilustrasi, bukan letak dan jarak sebenarnya.</p>
        </div>
      </div>
    </Dialog>
  )
}
