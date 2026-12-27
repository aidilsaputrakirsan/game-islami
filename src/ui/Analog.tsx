import { useEffect, useRef } from 'react'
import type { Setelan } from '../toko'
import { Ikon } from './Ikon'

const BESAR: Record<Setelan['ukuran'], { alas: string; tuas: string; aksi: string }> = {
  kecil: { alas: 'size-27', tuas: 'size-12', aksi: 'size-18' },
  sedang: { alas: 'size-33', tuas: 'size-15', aksi: 'size-22' },
  besar: { alas: 'size-40', tuas: 'size-18', aksi: 'size-26' },
}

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
    // Getaran kecil jari di tengah tidak dihitung sebagai arah.
    onGeser(m < 0.18 ? { x: 0, y: 0 } : { x, y: -y })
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

/** Tombol aksi di pojok seberang analog. Menyala saat untanya sampai di kitab. */
export function Aksi({ ukuran, nama, gambar, bisa, onTekan }: { ukuran: Setelan['ukuran']; nama: string; gambar: 'tangan' | 'buku'; bisa: boolean; onTekan: () => void }) {
  return (
    <button
      type="button" id="aksi" aria-label={nama} disabled={!bisa} onClick={onTekan}
      // Selama jempol lain masih menahan analog, browser tidak mengirim click untuk sentuhan kedua.
      onPointerUp={(e) => { if (!e.isPrimary) onTekan() }}
      className={`pointer-events-auto relative grid shrink-0 place-content-center justify-items-center rounded-full text-base leading-tight font-bold before:absolute before:-inset-2 before:rounded-full [&_svg]:size-8 ${BESAR[ukuran].aksi} ${bisa ? 'ajak bg-fajar text-diatas-fajar hover:brightness-110' : 'analog'}`}
    >
      <Ikon g={gambar} />
      {bisa && (gambar === 'buku' ? 'Baca' : 'Mulai')}
    </button>
  )
}
