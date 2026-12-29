import type { ReactNode } from 'react'
import { lewatBagikan, pasang, usePwa } from '../pwa'
import { Dialog, Tombol } from './Dialog'
import { GAMBAR, Ikon } from './Ikon'

const Langkah = ({ no, g, children }: { no: number; g?: keyof typeof GAMBAR; children: ReactNode }) => (
  <li className="flex items-center gap-3 border-b border-garis py-2.5 last:border-0">
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-lapis font-bold tabular-nums">{no}</span>
    <span className="flex-1 leading-snug">{children}</span>
    {g && <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lapis text-fajar"><Ikon g={g} /></span>}
  </li>
)
/** Tombol pasang kalau browsernya mengizinkan. Kalau tidak, langkah-langkah untuk memasangnya sendiri. */
export function CaraPasang() {
  const { bisaPasang } = usePwa()
  if (bisaPasang) return <Tombol penuh onClick={() => void pasang()}>Pasang game</Tombol>
  return lewatBagikan ? (
    <ol>
      <Langkah no={1} g="bagikan">Ketuk <b>Bagikan</b>. Kalau tidak ada, ketuk titik tiga di samping alamatnya dulu.</Langkah>
      <Langkah no={2} g="tambah">Gulir ke bawah, lalu pilih <b>Tambah ke Layar Utama</b>.</Langkah>
      <Langkah no={3}>Ketuk <b>Tambah</b>, lalu buka gamenya dari ikonnya selagi masih ada internet.</Langkah>
    </ol>
  ) : (
    <ol>
      <Langkah no={1} g="titikTiga">Ketuk menu browser, biasanya titik tiga di pojok kanan atas.</Langkah>
      <Langkah no={2} g="tambah">Pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b>.</Langkah>
    </ol>
  )
}

/** Dibuka langsung dari tautan yang diakhiri `?pasang`, untuk dibagikan ke orang yang baru pertama kali mencoba. */
export function Pasang({ tutup }: { tutup: () => void }) {
  const { terpasang, baruDipasang, bisaPasang } = usePwa(), sudah = terpasang || baruDipasang
  return (
    <Dialog judul={sudah ? 'Sudah terpasang' : 'Pasang Jejak Sirah'} tutup={tutup} ringkas kaki={<Tombol jenis="kedua" penuh onClick={tutup}>{sudah ? 'Tutup' : 'Main tanpa memasang'}</Tombol>}>
      {sudah ? <p>Buka Jejak Sirah dari ikonnya di layar utama.</p> : (
        <>
          <p className="mb-3">Gamenya muncul di layar utama seperti aplikasi biasa, dan bisa dimainkan tanpa internet.</p>
          <CaraPasang />
          {!bisaPasang && <p className="mt-3 text-base leading-snug text-samar">Kalau pilihannya tidak ada, buka tautan ini di {lewatBagikan ? 'Safari' : 'Chrome'}.</p>}
        </>
      )}
    </Dialog>
  )
}
