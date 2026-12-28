import type { ReactNode } from 'react'
import { bangunkan } from '../audio'
import { bisaDisentuh, bisaGetar, bisaPenuh, layarPenuh, usePenuh } from '../layar'
import { ucapkan } from '../narator'
import { bisaLuring, JUMLAH_SUARA, lewatBagikan, pasang, simpanSuara, usePwa } from '../pwa'
import { babakHalus } from '../dunia/halus'
import { type Setelan as Isi, SETELAN, umurTersedia, useToko } from '../toko'
import { Dialog, Tombol } from './Dialog'
import { PilihUmur } from './PilihUmur'

const Bagian = ({ judul, children }: { judul: string; children: ReactNode }) => (
  <section className="mt-7 first:mt-1">
    <h3 className="font-judul text-xl">{judul}</h3>
    <div className="mt-1.5 divide-y divide-garis">{children}</div>
  </section>
)
function Sakelar({ nama, ket, nyala, onUbah }: { nama: string; ket?: string; nyala: boolean; onUbah: (ya: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={nyala} aria-label={nama} onClick={() => onUbah(!nyala)} className="flex min-h-14 w-full items-center justify-between gap-5 py-2 text-left">
      <span><span className="block font-bold">{nama}</span>{ket && <span className="block text-base leading-snug text-samar">{ket}</span>}</span>
      <span className={`flex h-8 w-14 shrink-0 items-center rounded-full border-2 px-0.5 transition-colors ${nyala ? 'border-fajar bg-fajar' : 'border-samar'}`}>
        <span className={`size-5.5 rounded-full transition-transform ${nyala ? 'translate-x-6 bg-diatas-fajar' : 'bg-samar'}`} />
      </span>
    </button>
  )
}
function Penggeser({ nama, nilai, mati, onUbah, onLepas }: { nama: string; nilai: number; mati: boolean; onUbah: (n: number) => void; onLepas?: () => void }) {
  return (
    <label className={`flex min-h-14 items-center gap-4 py-1 ${mati ? 'opacity-45' : ''}`}>
      <span className="w-32 shrink-0 leading-tight font-bold">{nama}</span>
      <input type="range" min={0} max={10} step={1} value={nilai} disabled={mati} onChange={(e) => onUbah(e.target.valueAsNumber)} onPointerUp={onLepas} onKeyUp={onLepas} className="h-11 min-w-0 flex-1 cursor-pointer accent-fajar" />
      <span className="w-6 text-right tabular-nums text-samar" aria-hidden>{nilai}</span>
    </label>
  )
}
function Pilih<T extends string>({ nama, isi, nilai, onUbah }: { nama: string; isi: Record<T, string>; nilai: T; onUbah: (n: T) => void }) {
  return (
    <fieldset className="flex min-h-14 flex-wrap items-center justify-between gap-x-5 gap-y-1.5 py-2">
      <legend className="float-left font-bold">{nama}</legend>
      <div className="flex rounded-xl bg-lapis p-1">
        {(Object.keys(isi) as T[]).map((k) => (
          <label key={k} className="grid min-h-11 min-w-16 cursor-pointer place-items-center rounded-lg px-3 text-base font-bold has-checked:bg-fajar has-checked:text-diatas-fajar has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-fajar">
            <input type="radio" name={nama} value={k} checked={nilai === k} onChange={() => onUbah(k)} className="sr-only" />{isi[k]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Memasang game di layar utama, dan menyimpannya supaya bisa dimainkan tanpa internet. */
function Aplikasi() {
  const p = usePwa(), lengkap = p.suara >= JUMLAH_SUARA
  if (!bisaLuring) return null
  return (
    <Bagian judul="Aplikasi">
      <div className="py-3">
        <p className="font-bold">{p.terpasang ? 'Game sudah terpasang' : 'Pasang di layar utama'}</p>
        {!p.terpasang && (p.bisaPasang ? <div className="mt-2"><Tombol onClick={() => void pasang()}>Pasang game</Tombol></div>
          : <p className="text-base leading-snug text-samar">{lewatBagikan ? 'Ketuk tombol Bagikan di browser, lalu pilih Tambah ke Layar Utama. Setelah itu buka game dari ikonnya selagi masih ada internet.' : 'Buka menu browser, lalu pilih Pasang aplikasi atau Tambahkan ke layar utama.'}</p>)}
      </div>
      <div className="py-3">
        <p className="font-bold">Main tanpa internet</p>
        <p role="status" className="text-base leading-snug text-samar">
          {!p.luring ? 'Game sedang disimpan di perangkat ini. Kalau belum selesai juga, tutup lalu buka lagi gamenya.' : lengkap ? 'Siap. Game dan semua suaranya sudah tersimpan.' : p.mengunduh ? `Menyimpan suara ${p.suara} dari ${JUMLAH_SUARA}…` : p.gagal ? 'Sebagian suara gagal disimpan. Periksa internetnya, lalu coba lagi.' : `Gamenya sudah tersimpan. Suara naratornya baru ${p.suara} dari ${JUMLAH_SUARA}.`}
        </p>
        {p.luring && !lengkap && (p.mengunduh ? <progress className="mt-2 h-2 w-full accent-fajar" value={p.suara} max={JUMLAH_SUARA} aria-label="Suara tersimpan" />
          : <div className="mt-2"><Tombol jenis="kedua" onClick={() => void simpanSuara()}>Simpan semua suara ({__MB_SUARA__} MB)</Tombol></div>)}
      </div>
    </Bagian>
  )
}

export function Setelan({ tutup }: { tutup: () => void }) {
  const { suara, setelan: s, atur, mulai, bab, babak } = useToko(), penuh = usePenuh()
  const contoh = () => { if (suara) ucapkan('03-bagus') }
  return (
    <Dialog judul="Pengaturan" tutup={tutup}>
      <Bagian judul="Suara">
        <Sakelar nama="Nyalakan suara" nyala={suara} onUbah={(ya) => { if (ya) bangunkan(); useToko.setState({ suara: ya }) }} />
        <Penggeser nama="Narator" nilai={s.narator} mati={!suara} onUbah={(narator) => atur({ narator })} onLepas={contoh} />
        <Penggeser nama="Angin dan ketukan" nilai={s.alam} mati={!suara} onUbah={(alam) => atur({ alam })} />
      </Bagian>
      {bisaDisentuh && (
        <Bagian judul="Kontrol">
          <Sakelar nama="Analog dan tombol aksi" ket="Mengetuk jalannya tetap bisa, dengan atau tanpa analog." nyala={s.analog} onUbah={(analog) => atur({ analog })} />
          {s.analog && <Pilih nama="Letak analog" isi={{ kiri: 'Kiri', kanan: 'Kanan' }} nilai={s.sisi} onUbah={(sisi) => atur({ sisi })} />}
          {s.analog && <Pilih nama="Ukuran" isi={{ kecil: 'Kecil', sedang: 'Sedang', besar: 'Besar' } satisfies Record<Isi['ukuran'], string>} nilai={s.ukuran} onUbah={(ukuran) => atur({ ukuran })} />}
          {bisaGetar && <Sakelar nama="Getar" nyala={s.getar} onUbah={(getar) => atur({ getar })} />}
        </Bagian>
      )}
      <Bagian judul="Tampilan">
        <Sakelar nama="Naik di punggung unta" ket="Dunianya terlihat dari atas unta. Geser layar untuk menengok." nyala={s.tunggang} onUbah={(tunggang) => atur({ tunggang })} />
        <Sakelar nama="Hemat baterai" ket="Gambarnya lebih sederhana. Nyalakan kalau HP cepat panas atau tersendat." nyala={s.hemat} onUbah={(hemat) => atur({ hemat })} />
        {/* Percobaan, jadi pilihannya hanya muncul di babak yang memakainya. */}
        {babakHalus(bab, babak) && <Sakelar nama="Gambar lebih halus" ket={s.hemat ? 'Tidak dipakai selama hemat baterai menyala.' : 'Percobaan di babak ini: permukaan pasir dan batu, debu, dan awan.'} nyala={s.halus} onUbah={(halus) => atur({ halus })} />}
        {/* Panelnya ditutup dulu, karena halaman yang menjadi layar penuh menutupi dialog yang sudah terbuka. */}
        {bisaPenuh && <Sakelar nama="Layar penuh" nyala={penuh} onUbah={(ya) => { tutup(); void layarPenuh(ya) }} />}
      </Bagian>
      {/* Di layar judul, pilihan umurnya sudah terlihat. */}
      {mulai && umurTersedia().length > 1 && <Bagian judul="Umur pemain"><div className="pt-1.5"><PilihUmur /></div></Bagian>}
      <Aplikasi />
      <div className="mt-7"><Tombol jenis="kedua" onClick={() => { bangunkan(); useToko.setState({ suara: true, setelan: SETELAN }) }}>Kembalikan pengaturan awal</Tombol></div>
    </Dialog>
  )
}
