import { useEffect, useRef, type ReactNode } from 'react'

/** Panel berbasis <dialog>, jadi fokus papan tombol dan tombol Esc sudah ditangani browser. */
const BESAR = 'max-h-none h-[82dvh] md:inset-y-4 md:right-4 md:left-auto md:h-auto md:w-[34rem] md:rounded-2xl pendek:inset-y-0 pendek:right-0 pendek:left-auto pendek:h-full pendek:w-[36rem] pendek:max-w-full pendek:rounded-none pendek:pr-[env(safe-area-inset-right)]'
const RINGKAS = 'h-auto max-h-dvh md:max-h-[calc(100dvh-2rem)] pendek:max-h-[calc(100dvh-1rem)] md:top-4 md:right-4 md:bottom-auto md:left-auto md:w-96 md:rounded-2xl pendek:top-2 pendek:right-[max(0.5rem,env(safe-area-inset-right))] pendek:bottom-auto pendek:left-auto pendek:w-[27rem] pendek:rounded-2xl'
export function Dialog({ judul, tutup, kaki, ringkas, tinggi, children }: { judul: string; tutup: () => void; kaki?: ReactNode; /** Setinggi isinya saja. */ ringkas?: boolean; /** Untuk isi yang tidak digulir, seperti peta. Di HP tegak panelnya lebih tinggi. Di HP rebah isinya mulai dari tepi atas, dan judulnya pindah ke kanan peta. */ tinggi?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const isi = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.showModal(); isi.current?.focus() }, [])
  return (
    <dialog
      ref={ref}
      aria-label={judul}
      onCancel={(e) => { e.preventDefault(); tutup() }}
      className={`fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none flex-col rounded-t-2xl bg-lembar open:flex ${ringkas ? RINGKAS : tinggi ? BESAR.replace('h-[82dvh]', 'h-[87dvh]') : BESAR}`}
    >
      <header className={`flex items-start justify-between gap-4 px-5 pt-5 pb-3 md:px-8 md:pt-7 pendek:px-6 pendek:pt-3 pendek:pb-1 ${tinggi ? 'pendek:relative pendek:z-10 pendek:ml-[calc((100dvh-1.5rem)*0.75+1.25rem)]' : ''}`}>
        <h2 className="font-judul text-[1.75rem] leading-tight text-balance pendek:text-2xl">{judul}</h2>
        <button type="button" onClick={tutup} aria-label="Tutup" className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-samar hover:bg-lapis hover:text-tinta">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </header>
      <div ref={isi} tabIndex={-1} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 outline-none md:px-8 pendek:px-6 ${tinggi ? 'pendek:absolute pendek:inset-0 pendek:py-3' : ''}`}>{children}</div>
      {kaki && <footer className="border-t border-garis px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 pendek:px-6 pendek:py-2 pendek:pb-[max(0.5rem,env(safe-area-inset-bottom))]">{kaki}</footer>}
    </dialog>
  )
}

export function Tombol({ children, onClick, jenis = 'utama', penuh, kecil, disabled }: { children: ReactNode; onClick: () => void; jenis?: 'utama' | 'kedua'; penuh?: boolean; /** Tulisannya boleh menjadi dua baris, supaya muat di samping tombol utama. */ kecil?: boolean; disabled?: boolean }) {
  const gaya = jenis === 'utama' ? 'bg-fajar text-diatas-fajar hover:brightness-110' : 'bg-lapis text-tinta hover:bg-garis'
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`min-h-12 rounded-xl leading-tight font-bold disabled:cursor-not-allowed disabled:opacity-45 ${kecil ? 'px-4 py-1 text-base text-balance' : 'px-6 py-2.5 text-lg/tight'} ${gaya} ${penuh ? 'w-full' : ''}`}>
      {children}
    </button>
  )
}
