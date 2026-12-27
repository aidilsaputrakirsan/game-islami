import { TINGKAT, umurTersedia, useToko } from '../toko'

/** Hanya ditampilkan kalau umur yang dibuka lebih dari satu. */
export function PilihUmur() {
  const tingkat = useToko((s) => s.tingkat)
  return (
    <fieldset className="grid max-w-md grid-cols-[1fr_1fr_1.25fr] gap-2">
      <legend className="sr-only">Umur pemain</legend>
      {umurTersedia().map((t) => (
        <label key={t} className="grid min-h-12 cursor-pointer place-items-center rounded-xl border-2 border-garis px-1.5 py-1 text-center text-base leading-tight font-bold text-balance md:text-lg md:leading-tight has-checked:border-fajar has-checked:bg-lapis has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-fajar">
          <input type="radio" name="umur" value={t} checked={tingkat === t} onChange={() => useToko.setState({ tingkat: t })} className="sr-only" />
          {TINGKAT[t]}
        </label>
      ))}
    </fieldset>
  )
}
