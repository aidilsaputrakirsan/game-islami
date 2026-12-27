import { BUSANA, type NamaBusana } from '../dunia/orang'

/** Gambar kecil seorang warga: pakaiannya sama dengan sosoknya di dunia 3D, dan wajahnya polos tanpa mata, hidung, atau mulut. */
export function Potret({ busana, className = 'size-14' }: { busana: NamaBusana; className?: string }) {
  const b = BUSANA[busana], kerudung = b.jenis === 'jilbab' || b.jenis === 'gembala'
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 rounded-full bg-lapis ${className}`} aria-hidden>
      {kerudung && <path d="M32 7c-10.5 0-15 8-15 18 0 9-2 14-7 19h44c-5-5-7-10-7-19 0-10-4.5-18-15-18z" fill={b.kepala} />}
      <path d="M27 36h10v9H27z" fill={b.kulit} />
      <path d="M6 66c0-14 9-22 26-22s26 8 26 22z" fill={b.jenis === 'jilbab' ? b.kepala : b.jenis === 'gamis' ? b.kain : b.lapis} />
      {b.jenis === 'gembala' && <path d="M24 45h16l3 21H21z" fill={b.kain} />}
      {b.jenis === 'rida' && <><path d="m14 50 7-3v19h-7zM43 47l7 3v16h-7z" fill={b.kepala} /><path d="M25 45h14l-7 8z" fill={b.kulit} /></>}
      {b.jenis === 'gamis' && <path d="M27 44h10l-5 9z" fill={b.kulit} />}
      <ellipse cx="32" cy="27" rx={kerudung ? 9.5 : 10.5} ry="13" fill={b.kulit} />
      {kerudung
        ? <path d="M32 10c-7.5 0-10.5 5-11 12 4-4 7-5.5 11-5.5s7 1.5 11 5.5c-.5-7-3.5-12-11-12zM21 30c0 7 4 12 11 12s11-5 11-12c4 8 4 12 6 16-9 4-25 4-34 0 2-4 2-8 6-16z" fill={b.kepala} />
        : <><path d="M18.5 22c-1-9 5-15 13.5-15s14.5 6 13.5 15c-8-4-19-4-27 0z" fill={b.kepala} /><path d="M19 17.5c8-1 18 0 26 4M21.5 12.5c7-1.5 15-.5 22 3" fill="none" stroke="#0002" strokeWidth="2" /></>}
      {b.jenis === 'gembala' && <path d="M21 18c6-4 16-4 22 0" fill="none" stroke="#8a6a45" strokeWidth="2.5" />}
    </svg>
  )
}
