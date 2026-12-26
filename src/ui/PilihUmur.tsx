import { TINGKAT, type Tingkat, useToko } from '../toko'

export function PilihUmur() {
  const tingkat = useToko((s) => s.tingkat)
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">Umur pemain</legend>
      {(Object.keys(TINGKAT) as Tingkat[]).map((t) => (
        <label key={t} className="cursor-pointer rounded-xl border-2 border-garis px-4 py-2.5 font-bold has-checked:border-fajar has-checked:bg-lapis has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-fajar">
          <input type="radio" name="umur" value={t} checked={tingkat === t} onChange={() => useToko.setState({ tingkat: t })} className="sr-only" />
          {TINGKAT[t]}
        </label>
      ))}
    </fieldset>
  )
}
