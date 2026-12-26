import { AYAT, NAMA_SURAH } from '../data/ayat'
import { INFO_SUMBER } from '../data/infoSumber'
import type { Pos } from '../data/skema'

type R = Pos['kutipan']['rujukan']
export function Rujukan({ r }: { r: R }) {
  const s = INFO_SUMBER[r.sumber]
  return (
    <a href={s.url} target="_blank" rel="noreferrer" title={s.edisi} className="underline decoration-garis decoration-2 underline-offset-4 hover:decoration-fajar">
      {r.label}, juz {s.juz} hlm. {s.halaman}
    </a>
  )
}
const Arab = ({ children, kecil }: { children: string; kecil?: boolean }) => (
  <p lang="ar" dir="rtl" className={`font-arab ${kecil ? 'text-xl leading-[2]' : 'text-[1.65rem] leading-[2.05]'}`}>{children}</p>
)

export function KutipanUtama({ p }: { p: Pos }) {
  return (
    <>
      <Arab>{p.kutipan.arab}</Arab>
      <p className="mt-4 text-pretty">{p.terjemah.teks}</p>
      <p className="mt-3 text-base text-samar">
        <strong className="text-fajar">{p.status === 'shahih' ? 'Shahih' : 'Pendapat ulama'}</strong>{' · '}
        <Rujukan r={p.kutipan.rujukan} />
        {p.jugaDi && <>; juga di {p.jugaDi.join(', ')}</>}. Terjemahan: HadeethEnc.com.
      </p>
    </>
  )
}

export function IsiPos({ p }: { p: Pos }) {
  const ayat = p.ayat ? AYAT[p.ayat] : null
  return (
    <>
      <p className="mb-5 text-samar">{p.tempat}</p>
      <KutipanUtama p={p} />
      {ayat && (
        <section className="mt-7 rounded-xl bg-lapis px-5 py-5">
          <h3 className="font-judul text-xl">Surat {NAMA_SURAH[p.ayat!]}</h3>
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
      )}
      {p.terkait && (
        <section className="mt-7">
          <h3 className="font-judul text-xl">Riwayat lain</h3>
          <p className="mt-2">{p.terkait.teks}</p>
          <Arab kecil>{p.terkait.arab}</Arab>
          <p className="text-base text-samar"><Rujukan r={p.terkait.rujukan} /></p>
        </section>
      )}
      {p.ulama && (
        <section className="mt-7">
          <h3 className="font-judul text-xl">Penjelasan {p.ulama.nama}</h3>
          <p className="mt-2">{p.ulama.teks}</p>
          <Arab kecil>{p.ulama.arab}</Arab>
          <p className="text-base text-samar"><Rujukan r={p.ulama.rujukan} /></p>
        </section>
      )}
    </>
  )
}
