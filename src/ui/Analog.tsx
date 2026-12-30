import { type PointerEvent, useEffect, useRef } from 'react'
import type { Sikap } from '../dunia/Dunia'
import type { AksiUnta } from '../dunia/kendali'
import type { Setelan } from '../toko'
import { Ikon } from './Ikon'

/** Di layar sempit ukurannya mengecil menurut lebar layar, supaya analog dan tombolnya tidak bertemu di tengah. */
const BESAR: Record<Setelan['ukuran'], { alas: string; tuas: string; aksi: string }> = {
  kecil: { alas: 'size-[min(6.75rem,32vw)]', tuas: 'size-[44%]', aksi: '[--k:min(2.75rem,14vw)] [--m:min(4.5rem,22vw)]' },
  sedang: { alas: 'size-[min(8.25rem,36vw)]', tuas: 'size-[45%]', aksi: '[--k:min(3rem,14vw)] [--m:min(5.5rem,24vw)]' },
  besar: { alas: 'size-[min(10rem,40vw)]', tuas: 'size-[45%]', aksi: '[--k:min(3.25rem,14vw)] [--m:min(6.5rem,26vw)]' },
}

/** Bagian tengah analog yang tidak dihitung sebagai geseran, dari jarak gesernya. */
const DIAM = 0.18
/** Analog di pojok bawah. Geserannya langsung diteruskan ke dunia 3D tanpa merender ulang React. */
export function Analog({ ukuran, onGeser }: { ukuran: Setelan['ukuran']; /** x ke kanan, y ke depan, masing-masing -1 sampai 1. null = dilepas. */ onGeser: (a: { x: number; y: number } | null) => void }) {
  const alas = useRef<HTMLDivElement>(null), tuas = useRef<HTMLSpanElement>(null), jari = useRef<number | null>(null)
  const lepas = () => {
    if (jari.current === null) return
    jari.current = null
    if (tuas.current) tuas.current.style.translate = ''
    alas.current?.classList.remove('dipegang')
    onGeser(null)
  }
  const geser = (e: { clientX: number; clientY: number }) => {
    const k = alas.current!.getBoundingClientRect(), jauh = k.width * 0.36
    let x = (e.clientX - k.left - k.width / 2) / jauh, y = (e.clientY - k.top - k.height / 2) / jauh
    const m = Math.hypot(x, y)
    if (m > 1) { x /= m; y /= m }
    tuas.current!.style.translate = `${x * jauh}px ${y * jauh}px`
    // Getaran kecil jari di tengah tidak dihitung sebagai arah. Di luarnya kekuatannya mulai lagi dari nol, jadi untanya tidak menyentak.
    const s = Math.max(0, (Math.min(1, m) - DIAM) / (1 - DIAM)) / (Math.min(1, m) || 1)
    onGeser({ x: x * s, y: -y * s })
  }
  const terbaru = useRef(lepas)
  terbaru.current = lepas
  // Kalau pemain pindah aplikasi selagi jarinya menahan, untanya tidak boleh terus berjalan.
  useEffect(() => {
    const h = () => terbaru.current()
    addEventListener('blur', h)
    document.addEventListener('visibilitychange', h)
    return () => { removeEventListener('blur', h); document.removeEventListener('visibilitychange', h); h() }
  }, [])
  return (
    // Daerah sentuhnya sedikit lebih luas dari gambarnya, karena jempol anak sering meleset ke tepi.
    <div
      ref={alas} id="analog" role="img" aria-label="Analog untuk berjalan"
      onPointerDown={(e) => { if (jari.current !== null) return; jari.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add('dipegang'); geser(e) }}
      onPointerMove={(e) => { if (e.pointerId === jari.current) geser(e) }}
      onPointerUp={(e) => { if (e.pointerId === jari.current) lepas() }}
      onPointerCancel={(e) => { if (e.pointerId === jari.current) lepas() }}
      onContextMenu={(e) => e.preventDefault()}
      className={`analog pointer-events-auto relative grid shrink-0 touch-none place-items-center rounded-full before:absolute before:-inset-3 before:rounded-full ${BESAR[ukuran].alas}`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m44 14 6-6 6 6M44 86l6 6 6-6M14 44l-6 6 6 6M86 44l6 6-6 6" /></svg>
      <span ref={tuas} className={`tuas rounded-full ${BESAR[ukuran].tuas}`} />
    </div>
  )
}

/** Selama jempol lain masih menahan analog, browser tidak mengirim click untuk sentuhan kedua. */
const tekan = (f: () => void) => ({ onClick: f, onPointerUp: (e: PointerEvent) => { if (!e.isPrimary) f() } })
const Kecil = ({ nama, g, nyala, gaya, f }: { nama: string; g: 'rumput' | 'hati' | 'kilat'; nyala?: boolean; gaya: string; f: () => void }) => (
  <button type="button" aria-label={nama} aria-pressed={nyala} {...tekan(f)} className={`pointer-events-auto grid size-(--k) place-items-center rounded-full active:scale-92 ${nyala ? 'bg-fajar text-diatas-fajar' : 'analog aksi'} ${gaya}`}><Ikon g={g} /></button>
)
/**
 * Tombol di pojok seberang analog. Yang besar mengikuti keadaan: di jalan untuk duduk dan berdiri, di depan kitab untuk memulai.
 * Yang kecil melingkarinya, seperti di kebanyakan game.
 */
export function Aksi({ ukuran, kiri, sikap, berbeban, ajak, onUtama, onAksi }: { ukuran: Setelan['ukuran']; /** Kelompoknya berada di kiri layar. */ kiri: boolean; sikap: Sikap; /** Untanya membawa barang, jadi tidak bisa berlari. */ berbeban: boolean; /** Nama langkah berikutnya, kalau untanya sudah sampai di kitab di dekat orang yang bisa disapa, atau di dekat sesuatu yang bisa dilihat. */ ajak: 'Mulai kegiatan' | 'Bantu' | 'Bereskan' | 'Baca' | 'Salam' | 'Lihat' | null; onUtama: () => void; onAksi: (a: AksiUnta) => void }) {
  const nama = (ajak === 'Salam' ? 'Beri salam' : ajak === 'Lihat' ? 'Lihat dari dekat' : ajak) ?? (sikap.duduk ? 'Berdiri' : 'Duduk')
  return (
    <div id="kelompok-aksi" className={`grid grid-rows-[var(--k)_var(--m)] gap-1.5 ${kiri ? 'grid-cols-[var(--m)_var(--k)]' : 'grid-cols-[var(--k)_var(--m)]'} ${BESAR[ukuran].aksi}`}>
      <Kecil nama="Elus unta" g="hati" f={() => onAksi('elus')} gaya={`row-start-1 translate-y-[22%] ${kiri ? 'col-start-2 -translate-x-[22%]' : 'col-start-1 translate-x-[22%]'}`} />
      <Kecil nama="Beri makan" g="rumput" f={() => onAksi('makan')} gaya={`row-start-1 justify-self-center ${kiri ? 'col-start-1' : 'col-start-2'}`} />
      {!berbeban && <Kecil nama="Lari" g="kilat" nyala={sikap.lari} f={() => onAksi('lari')} gaya={`row-start-2 self-center ${kiri ? 'col-start-2' : 'col-start-1'}`} />}
      <button
        type="button" id="aksi" aria-label={nama} {...tekan(onUtama)}
        className={`pointer-events-auto row-start-2 grid size-(--m) place-content-center justify-items-center rounded-full text-base leading-tight font-bold active:scale-95 [&_svg]:size-8 ${kiri ? 'col-start-1' : 'col-start-2'} ${ajak ? 'ajak bg-fajar text-diatas-fajar hover:brightness-110' : 'analog aksi'}`}
      >
        <Ikon g={ajak === 'Baca' ? 'buku' : ajak === 'Salam' ? 'salam' : ajak === 'Lihat' ? 'mata' : ajak ? 'tangan' : sikap.duduk ? 'unta' : 'untaDuduk'} />
        {ajak ? ajak.split(' ')[0] : nama}
      </button>
    </div>
  )
}
