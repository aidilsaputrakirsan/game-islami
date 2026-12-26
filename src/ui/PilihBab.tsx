import { BAB, DAFTAR_BAB } from '../data/bab'
import { useToko } from '../toko'

/** Kartu bab di layar judul, lengkap dengan kemajuannya masing-masing. */
export function PilihBab() {
  const { bab, kemajuan, pilihBab } = useToko()
  return (
    <fieldset className="grid gap-2 pendek:grid-cols-2">
      <legend className="sr-only">Pilih bab</legend>
      {DAFTAR_BAB.map((n) => {
        const b = BAB[n], sudah = kemajuan[n] ?? 0, jumlah = b.pos.length
        return (
          <label key={n} className="cursor-pointer rounded-xl border-2 border-garis px-4 py-2.5 has-checked:border-fajar has-checked:bg-lapis has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-fajar pendek:px-3 pendek:py-1.5">
            <input type="radio" name="bab" value={n} checked={bab === n} onChange={() => pilihBab(n)} className="sr-only" />
            <span className="flex items-baseline justify-between gap-3 text-base text-samar"><span>Bab {n}</span><span className="tabular-nums">{sudah === jumlah ? 'Selesai' : `${sudah}/${jumlah}`}</span></span>
            <span className="block font-judul text-xl leading-tight text-balance pendek:text-lg">{b.judul}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
