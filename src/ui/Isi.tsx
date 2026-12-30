import { AYAT, NAMA_SURAH } from '../data/ayat'
import { INFO_SUMBER } from '../data/infoSumber'
import { NARASI } from '../data/narasi'
import type { Pos } from '../data/skema'
import { bacaanAyat, putarAyat } from '../narator'

type R = Pos['kutipan']['rujukan']
export function Rujukan({ r }: { r: R }) {
  const s = INFO_SUMBER[r.sumber]
  return (
    <a href={s.url} target="_blank" rel="noreferrer" title={s.edisi} className="underline decoration-garis decoration-2 underline-offset-4 hover:decoration-fajar">
      {r.label}, {s.juz && `juz ${s.juz} `}hlm. {s.halaman}
    </a>
  )
}
const Arab = ({ children, kecil }: { children: string; kecil?: boolean }) => (
  <p lang="ar" dir="rtl" className={`font-arab ${kecil ? 'text-xl leading-[2]' : 'text-[1.65rem] leading-[2.05]'}`}>{children}</p>
)

/** Nama penerbit terjemahan menurut awalan nama berkas sumbernya. */
const PENERBIT: Record<string, string> = { hadeethenc: 'HadeethEnc.com', islamqa: 'Islam Q&A (islamqa.info)', hadithprophet: 'hadithprophet.com', almanhaj: 'almanhaj.or.id' }

export function KutipanUtama({ p, tanpaArab }: { p: Pick<Pos, 'kutipan' | 'terjemah' | 'jugaDi' | 'status'>; tanpaArab?: boolean }) {
  return (
    <>
      {!tanpaArab && <Arab>{p.kutipan.arab}</Arab>}
      <p className="mt-4 text-pretty">{p.terjemah.teks}</p>
      <p className="mt-3 text-base text-samar">
        <strong className="text-fajar">{p.status === 'shahih' ? 'Shahih' : 'Pendapat ulama'}</strong>{' · '}
        <Rujukan r={p.kutipan.rujukan} />
        {p.jugaDi && <>; juga di {p.jugaDi.join(', ')}</>}. Terjemahan: {PENERBIT[p.terjemah.sumber.split('-')[0]]}.
      </p>
    </>
  )
}

export function AyatPos({ p }: { p: Pos }) {
  const ayat = p.ayat ? AYAT[p.ayat] : null
  if (!ayat) return null
  return (
    <section className="mt-7 rounded-xl bg-lapis px-5 py-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-judul text-xl">Surat {NAMA_SURAH[p.ayat!]}</h3>
        {bacaanAyat(p.ayat!) && <button type="button" onClick={() => putarAyat(p.ayat!)} className="min-h-11 rounded-xl bg-fajar px-4 font-bold text-diatas-fajar">Putar bacaan</button>}
      </div>
      <ol className="mt-3 space-y-4">
        {ayat.ayat.map((a) => (
          <li key={a.kunci}>
            <p lang="ar" dir="rtl" className="font-quran text-[1.6rem] leading-[2.3]">{a.arab}</p>
            <p className="mt-1">{a.arti}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-base text-samar">Terjemahan: {ayat.terjemah}.</p>
    </section>
  )
}

function Ulama({ semua }: { semua: NonNullable<Pos['ulama']> }) {
  return (
    <section className="mt-7">
      <h3 className="font-judul text-xl">Penjelasan {new Intl.ListFormat('id').format(new Set(semua.map((k) => k.nama)))}</h3>
      {semua.map((k) => (
        <div key={k.arab} className="mt-2 not-first-of-type:mt-6">
          <p>{k.teks}</p>
          <Arab kecil>{k.arab}</Arab>
          <p className="text-base text-samar"><Rujukan r={k.rujukan} /></p>
        </div>
      ))}
    </section>
  )
}
/** Hadits di balik kebaikan yang dikerjakan di perjalanan, sebelum kisah di kitabnya dibuka. */
export function PesanSinggah({ p, ringkas }: { p: Pos; /** Hanya haditsnya, tanpa penjelasan ulama. */ ringkas?: boolean }) {
  const s = p.singgah?.pesan ?? p.pesan
  if (!s) return null
  return (
    <section className="mt-7 rounded-xl bg-lapis px-5 py-5">
      <h3 className="font-judul text-xl">Kebaikan di perjalanan: {s.judul}</h3>
      {!ringkas && <p className="mt-2 mb-4">{NARASI[s.ucap]}</p>}
      <KutipanUtama p={{ ...s, status: 'shahih' }} />
      {!ringkas && <Ulama semua={s.ulama} />}
    </section>
  )
}

export function IsiPos({ p, tanpaAyat }: { p: Pos; tanpaAyat?: boolean }) {
  return (
    <>
      <KutipanUtama p={p} />
      {!tanpaAyat && <AyatPos p={p} />}
      {p.terkait && (
        <section className="mt-7">
          <h3 className="font-judul text-xl">Riwayat lain</h3>
          {p.terkait.map((k) => (
            <div key={k.arab} className="mt-2 not-first-of-type:mt-6">
              <p>{k.teks}</p>
              <Arab kecil>{k.arab}</Arab>
              <p className="text-base text-samar"><Rujukan r={k.rujukan} /></p>
            </div>
          ))}
        </section>
      )}
      {p.ulama && <Ulama semua={p.ulama} />}
      <PesanSinggah p={p} />
    </>
  )
}
