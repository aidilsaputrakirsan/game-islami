import { useMemo, useState } from 'react'
import { ayatMenurutKunci } from '../data/ayat'
import type { Tantangan as Jenis } from '../data/skema'

type Props<K> = { t: Extract<Jenis, { jenis: K }>; tuntas: boolean; onBenar: () => void }

const Pesan = ({ benar, teks }: { benar: boolean; teks: string }) => (
  <p role="status" className={`mt-5 min-h-14 ${benar ? 'rounded-xl bg-lapis px-4 py-3' : 'text-samar'}`}>
    {benar && <strong className="text-fajar">Benar. </strong>}{teks}
  </p>
)
const KOTAK = 'flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left min-h-14'

function Pilih({ t, tuntas, onBenar }: Props<'pilih'>) {
  const banyak = t.benar.length > 1
  const [pilihan, setPilihan] = useState<number[]>([])
  const [pesan, setPesan] = useState('')
  const klik = (i: number) => {
    if (tuntas) return
    if (banyak) { setPesan(''); return setPilihan((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i])) }
    setPilihan([i])
    if (t.benar.includes(i)) onBenar()
    else setPesan('Belum tepat. Coba lihat lagi haditsnya.')
  }
  const periksa = () => {
    if (pilihan.length === t.benar.length && pilihan.every((i) => t.benar.includes(i))) onBenar()
    else setPesan(pilihan.some((i) => !t.benar.includes(i)) ? 'Ada pilihan yang tidak disebut di hadits ini.' : 'Masih ada yang kurang.')
  }
  return (
    <>
      <div role="group" aria-label={t.tanya} className="mt-5 space-y-2.5">
        {t.opsi.map((o, i) => {
          const pilih = pilihan.includes(i), jadi = tuntas && t.benar.includes(i)
          return (
            <button key={o} type="button" aria-pressed={pilih || jadi} disabled={tuntas} onClick={() => klik(i)} className={`${KOTAK} ${jadi || pilih ? 'border-fajar bg-lapis' : 'border-garis hover:border-samar'}`}>
              <span aria-hidden className={`grid size-6 shrink-0 place-items-center border-2 text-sm font-bold ${banyak ? 'rounded-md' : 'rounded-full'} ${jadi || (pilih && banyak) ? 'border-fajar bg-fajar text-diatas-fajar' : 'border-samar'}`}>{(jadi || (pilih && banyak)) && '✓'}</span>
              {o}
            </button>
          )
        })}
      </div>
      {banyak && !tuntas && (
        <button type="button" onClick={periksa} disabled={!pilihan.length} className="mt-4 min-h-12 rounded-xl bg-lapis px-6 font-bold hover:bg-garis disabled:opacity-45">Periksa jawaban</button>
      )}
      <Pesan benar={tuntas} teks={tuntas ? t.penjelasan : pesan} />
    </>
  )
}

/** Acakan tetap yang tidak pernah sama dengan urutan benar. */
const acak = (n: number) => Array.from({ length: n }, (_, i) => i).sort((a, b) => ((a * 7 + 3) % (n + 2)) - ((b * 7 + 3) % (n + 2)) || b - a)

function Urut({ t, tuntas, onBenar }: Props<'urut'>) {
  const susunan = useMemo(() => acak(t.urutan.length), [t])
  const [ada, setAda] = useState(0)
  const [pesan, setPesan] = useState('Pilih satu per satu, mulai dari yang pertama.')
  const klik = (i: number) => {
    if (i !== ada) return setPesan(t.arab ? 'Bukan ayat berikutnya. Coba ayat yang lain.' : 'Ada yang terjadi lebih dulu dari itu.')
    setPesan('')
    setAda(i + 1)
    if (i + 1 === t.urutan.length) onBenar()
  }
  return (
    <>
      <ul className="mt-5 space-y-2.5">
        {susunan.map((i) => {
          const sudah = tuntas || i < ada, a = t.arab ? ayatMenurutKunci.get(t.urutan[i]) : undefined
          return (
            <li key={i}>
              <button type="button" disabled={sudah} onClick={() => klik(i)} data-urutan={i} className={`${KOTAK} ${sudah ? 'border-fajar bg-lapis' : 'border-garis hover:border-samar'}`}>
                <span aria-label={sudah ? `Urutan ${i + 1}` : 'Belum diurutkan'} className={`grid size-8 shrink-0 place-items-center rounded-full border-2 font-bold ${sudah ? 'border-fajar bg-fajar text-diatas-fajar' : 'border-samar'}`}>{sudah ? i + 1 : ''}</span>
                {a ? (
                  <span className="min-w-0 flex-1">
                    <span lang="ar" dir="rtl" className="block text-right font-quran text-[1.45rem] leading-[2.2]">{a.arab}</span>
                    <span className="block text-base text-samar">{a.arti}</span>
                  </span>
                ) : t.urutan[i]}
              </button>
            </li>
          )
        })}
      </ul>
      <Pesan benar={tuntas} teks={tuntas ? t.penjelasan : pesan} />
    </>
  )
}

export function Tantangan({ t, ...p }: { t: Jenis; tuntas: boolean; onBenar: () => void }) {
  return (
    <>
      <p className="text-xl font-bold text-balance">{t.tanya}</p>
      {t.jenis === 'pilih' ? <Pilih t={t} {...p} /> : <Urut t={t} {...p} />}
    </>
  )
}
