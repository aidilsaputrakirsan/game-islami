import { useEffect, useState } from 'react'
import { babakKe } from '../data/bab'
import { NARASI } from '../data/narasi'
import type { Bab } from '../data/skema'
import { diam, ucapkan } from '../narator'
import { useBab, useToko } from '../toko'
import { TEPI } from './tepi'

type Babak = NonNullable<Bab['babak']>[number]
/** Langit, tulisan, dan tiga lapis pemandangan di layar tiap babak. Semuanya siluet, tanpa orang dan tanpa bangunan. */
const RUPA: Record<Babak['gambar'], { langit: string; tulisan: string; lapis: [string, string, string] }> = {
  kota: { langit: 'linear-gradient(#bfe0ee, #f7e6c8 75%)', tulisan: '#1a2445', lapis: ['#d8b995', '#c29a72', '#a97d57'] },
  bukit: { langit: 'linear-gradient(#0e1433, #2a3468 80%)', tulisan: '#f3f5ff', lapis: ['#2b3260', '#212750', '#171c3d'] },
  laut: { langit: 'linear-gradient(#5f7fb0, #f3b98a 72%)', tulisan: '#141d3d', lapis: ['#6aa9b5', '#4b8fa3', '#d9b98d'] },
  kebun: { langit: 'linear-gradient(#a9d8ee, #eef3d6 75%)', tulisan: '#1a2445', lapis: ['#a9b56b', '#879a4c', '#6c8240'] },
}
const BUKIT = ['M0 130 60 70 110 104 180 40 250 100 300 66 400 128V240H0z', 'M0 160 70 118 140 150 220 96 300 150 350 122 400 150V240H0z', 'M0 196 90 168 200 190 300 164 400 188V240H0z']
const OMBAK = ['M0 112q50-9 100 0t100 0 100 0 100 0V240H0z', 'M0 146q50-12 100 0t100 0 100 0 100 0V240H0z', 'M0 192q90-26 200-8t200-10V240H0z']
const LANDAI = ['M0 140q100-46 200-14t200-6V240H0z', 'M0 164q110-30 210-8t190-12V240H0z', 'M0 194q100-22 200-4t200-8V240H0z']
const Kurma = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    <path d="M0 0Q3-22 0-44" stroke="#7a5a3c" strokeWidth="5" />
    <path d="M0-44Q-16-62-30-42M0-44Q-10-68-26-62M0-44Q16-62 30-42M0-44Q10-68 26-62M0-44Q0-66 2-72M0-44Q-12-46-20-30M0-44Q12-46 20-30" stroke="#5e7a35" strokeWidth="5" />
  </g>
)
function Pemandangan({ gambar }: { gambar: Babak['gambar'] }) {
  const { lapis } = RUPA[gambar], bentuk = gambar === 'laut' ? OMBAK : gambar === 'kebun' ? LANDAI : BUKIT
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[52%] w-full overflow-visible" aria-hidden>
      {gambar === 'laut' && <circle cx="292" cy="112" r="26" fill="#ffe3b0" />}
      {/* Di layar lebar, pemandangannya disambung ke kiri dan kanan dengan bayangan cerminnya, jadi garisnya tidak putus. */}
      {bentuk.map((d, i) => <g key={i} fill={lapis[i]}>{[-2, -1, 0, 1, 2].map((n) => <path key={n} d={d} transform={n % 2 ? `translate(${(n + 1) * 400} 0) scale(-1 1)` : `translate(${n * 400} 0)`} />)}</g>)}
      {gambar === 'laut' && <g transform="translate(120 128)"><path d="M-24 0h48q-6 13-18 13h-14q-10 0-16-13z" fill="#7a5233" /><path d="M2-4V-42Q28-22 22-4z" fill="#fbf3e2" /></g>}
      {gambar === 'kebun' && [[60, 178, 1], [104, 186, 0.8], [318, 176, 1.05], [360, 186, 0.8], [262, 166, 0.65], [-46, 184, 0.9], [-120, 172, 0.7], [-190, 182, 1], [452, 184, 0.9], [520, 170, 0.7], [598, 182, 1]].map(([x, y, s]) => <Kurma key={x} x={x} y={y} s={s} />)}
    </svg>
  )
}
/** Letak bintang, dalam persen lebar dan tinggi layar. */
const BINTANG = [[8, 12], [19, 30], [27, 8], [38, 20], [47, 6], [58, 15], [66, 31], [74, 9], [84, 22], [93, 11], [13, 45], [89, 42]]

/**
 * Layar di antara dua babak. Urutannya: layarnya menutup, dunia berikutnya disiapkan, narator menyebut tempat dan waktunya, lalu layarnya membuka.
 * siap = dunia yang baru sudah selesai dibuat.
 */
export function Tirai({ siap, usai }: { siap: boolean; usai: () => void }) {
  const bab = useBab(), babak = useToko((s) => s.babak), ganti = useToko((s) => s.gantiBabak)
  const [tahap, setTahap] = useState<'tutup' | 'siapkan' | 'cerita' | 'buka'>('tutup')
  // Tulisannya milik babak yang dituju, bukan babak yang sedang ditinggalkan.
  const [tuju] = useState(() => { const { bab, selesai } = useToko.getState(); return babakKe(bab, selesai) })
  const { judul, gambar, ucap } = bab.babak![tuju], rupa = RUPA[gambar]
  useEffect(() => {
    if (tahap === 'tutup') { const t = setTimeout(() => { ganti(); setTahap('siapkan') }, 700); return () => clearTimeout(t) }
    if (tahap === 'buka') { const t = setTimeout(usai, 600); return () => clearTimeout(t) }
  }, [tahap, ganti, usai])
  const bisaCerita = tahap === 'siapkan' && siap && babak === tuju
  useEffect(() => { if (bisaCerita) setTahap('cerita') }, [bisaCerita])
  useEffect(() => {
    if (tahap !== 'cerita') return
    let sisa = 0
    if (ucap) ucapkan(ucap, useToko.getState().suara, () => { sisa = window.setTimeout(() => setTahap('buka'), 500) })
    else sisa = window.setTimeout(() => setTahap('buka'), 1500)
    // Layar ini tidak punya tombol. Kalau rekamannya tidak kunjung terunduh, layarnya tetap membuka supaya anak tidak tertahan.
    const batas = window.setTimeout(() => setTahap('buka'), 14_000)
    return () => { clearTimeout(sisa); clearTimeout(batas); diam() }
  }, [tahap, ucap])
  return (
    <div role="status" className={`tirai absolute inset-0 overflow-hidden select-none ${tahap === 'buka' ? 'tirai-buka' : ''}`} style={{ background: rupa.langit, color: rupa.tulisan }}>
      {gambar === 'bukit' && BINTANG.map(([x, y]) => <i key={x} aria-hidden className="absolute size-1 rounded-full bg-[#fff6da]" style={{ left: `${x}%`, top: `${y}%`, scale: 1 + (x % 3) * 0.5 }} />)}
      <Pemandangan gambar={gambar} />
      <div className={`absolute inset-0 flex flex-col items-center pt-[22vh] text-center [--tepi:1.5rem] pendek:pt-[11vh] ${TEPI.replace(/pt-\S+/, '')}`}>
        <h2 className="font-judul text-4xl leading-tight text-balance md:text-6xl pendek:text-4xl">{judul}</h2>
        {ucap && <p className="mt-4 max-w-[26ch] text-2xl leading-snug text-balance md:max-w-[34ch] md:text-[1.7rem] pendek:mt-2 pendek:max-w-[44ch] pendek:text-xl">{NARASI[ucap]}</p>}
      </div>
    </div>
  )
}
