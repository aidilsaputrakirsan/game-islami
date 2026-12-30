/** Warna keping, seperti ubin zellij. Cukup kontras di panel siang dan malam. */
export const WARNA_KEPING = ['#2595ab', '#dd9a2b', '#3a9d6e', '#cc583c', '#5a78dc', '#8b6bcf', '#b0507c', '#2f8f96', '#c4704a', '#7d9a3f']
/** Khatam, bintang bersudut delapan: dua persegi yang ditumpuk miring. */
const KHATAM = Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 48 * 0.7654 : 48, a = (i * Math.PI) / 8; return `${(Math.sin(a) * r).toFixed(2)},${(-Math.cos(a) * r).toFixed(2)}` }).join(' ')

/**
 * Bintang perjalanan sebuah bab. Setiap bacaan yang dituntaskan memasang satu keping.
 * Kepingnya menandai kisah yang sudah dikenal. Bukan poin, nilai, atau hitungan pahala.
 */
export function Bintang({ isi, total, baru, className = '' }: { isi: number; total: number; /** Keping yang baru dipasang, atau 'semua' untuk memasangnya berurutan. */ baru?: number | 'semua'; className?: string }) {
  const lebar = Math.min(19, 27 * Math.tan(Math.PI / total)), penuh = isi === total
  const keping = `M0 -10C${lebar} -17 ${lebar} -27 0 -35C${-lebar} -27 ${-lebar} -17 0 -10Z`
  const tunda = (i: number) => (baru === 'semua' ? { animationDelay: `${0.25 + i * 0.2}s` } : undefined)
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <polygon points={KHATAM} className={`fill-lapis stroke-2 ${penuh ? 'stroke-[#dd9a2b]' : 'stroke-garis'}`} strokeLinejoin="round" />
      {Array.from({ length: total }, (_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / total})`}>
          <path d={keping} className="fill-lembar stroke-garis" strokeWidth="1" />
          {i < isi && <path d={keping} fill={WARNA_KEPING[i % WARNA_KEPING.length]} className={baru === i || baru === 'semua' ? 'keping-baru' : undefined} style={tunda(i)} />}
        </g>
      ))}
      <polygon points={KHATAM} transform="scale(0.16)" fill={penuh ? '#dd9a2b' : 'none'} className={penuh ? (baru === undefined ? undefined : 'inti-baru') : 'stroke-garis'} strokeWidth="6" style={penuh && baru !== undefined ? tunda(total) : undefined} />
    </svg>
  )
}
