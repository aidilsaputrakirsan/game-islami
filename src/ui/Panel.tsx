import { useState } from 'react'
import type { NomorBab } from '../data/bab'
import { DENAH } from '../data/denah'
import { NARASI } from '../data/narasi'
import type { Pos } from '../data/skema'
import { SALAM_DULU } from '../data/warga'
import { bisaDisentuh, bisaPenuh } from '../layar'
import { ucapkan } from '../narator'
import { useBab, useToko } from '../toko'
import { Bintang, WARNA_KEPING } from './Bintang'
import { Dialog, Tombol } from './Dialog'
import { type GAMBAR, Ikon } from './Ikon'
import { AyatPos, IsiPos, KutipanUtama, Rujukan } from './Isi'
import { type LetakUnta, Peta } from './Peta'
import { Setelan } from './Setelan'
import { Tantangan } from './Tantangan'

/** Isi bacaan menurut umur. Rujukannya selalu tampil, apa pun umurnya. */
function IsiMenurutUmur({ p }: { p: Pos }) {
  const tingkat = useToko((s) => s.tingkat), r = p.kutipan.rujukan
  return (
    <>
      <p className={tingkat === 'kecil' ? 'text-[1.6rem] leading-snug text-pretty' : 'text-xl text-pretty'}>{NARASI[p.kisah]}</p>
      <button type="button" onClick={() => ucapkan(p.kisah)} className="mt-4 flex min-h-14 items-center gap-3 rounded-xl bg-lapis px-5 text-lg font-bold hover:bg-garis"><Ikon g="pengeras" />Dengarkan lagi</button>
      {tingkat === 'besar' ? <div className="mt-8"><IsiPos p={p} /></div> : (
        <>
          <AyatPos p={p} />
          {tingkat === 'sedang' ? <div className="mt-7"><h3 className="font-judul text-xl">Terjemahan hadits</h3><KutipanUtama p={p} tanpaArab /></div>
            : <p className="mt-5 text-base text-samar"><strong className="text-fajar">Shahih</strong>{' · '}<Rujukan r={r} /></p>}
          <details className="group mt-6 rounded-xl border-2 border-garis">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 font-bold">
              {tingkat === 'kecil' ? 'Untuk pendamping: hadits lengkap' : 'Teks Arab dan penjelasan ulama'}
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <div className="px-4 pb-5"><IsiPos p={p} tanpaAyat /></div>
          </details>
        </>
      )}
      {p.catatan && <p className="mt-6 text-base text-samar">{p.catatan}</p>}
    </>
  )
}

function Baca({ tutup }: { tutup: () => void }) {
  // Pos yang sedang dibaca dikunci sejak panel dibuka.
  const [no] = useState(() => useToko.getState().selesai)
  const [tahap, setTahap] = useState<'isi' | 'tantangan'>('isi')
  const [benar, setBenar] = useState(false)
  const { tuntas, tingkat, tanpa3d } = useToko(), bab = useBab()
  const p = bab.pos[no]
  if (!p) return null
  // Kegiatan sudah menjadi tantangannya. Anak yang belum lancar membaca juga tidak diberi kuis.
  const soal = tingkat === 'kecil' ? undefined : p.tantangan, kuis = soal && (!p.kegiatan || tanpa3d || (tingkat === 'besar' && !!p.kuisBesar))
  const lanjut = <Tombol penuh onClick={tuntas}>{no + 1 === bab.pos.length ? 'Selesaikan bab' : 'Lanjutkan perjalanan'}</Tombol>
  return (
    <Dialog
      key={tahap}
      judul={tahap === 'isi' ? p.judul : 'Tantangan'}
      tutup={benar ? tuntas : tutup}
      kaki={
        tahap === 'isi' ? (kuis ? <Tombol penuh onClick={() => setTahap('tantangan')}>Jawab tantangan</Tombol> : lanjut)
        : benar ? lanjut
        : <Tombol penuh jenis="kedua" onClick={() => setTahap('isi')}>Baca haditsnya lagi</Tombol>
      }
    >
      {tahap === 'isi' || !soal ? <IsiMenurutUmur p={p} /> : <Tantangan t={soal} tuntas={benar} onBenar={() => setBenar(true)} />}
    </Dialog>
  )
}

const Pilihan = ({ g, nama, onClick }: { g: keyof typeof GAMBAR; nama: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex min-h-14 items-center gap-4 rounded-xl bg-lapis px-4 text-left text-lg font-bold hover:bg-garis">
    <span className="text-fajar"><Ikon g={g} /></span><span className="flex-1">{nama}</span>
  </button>
)
function Menu({ tutup, keJudul }: { tutup: () => void; keJudul: () => void }) {
  const { selesai, buka } = useToko(), bab = useBab(), pos = bab.pos[selesai]
  return (
    <Dialog judul={pos ? pos.judul : 'Semua bacaan selesai'} tutup={tutup} ringkas>
      <p className="text-samar">Bab {bab.nomor}: {bab.judul} · {pos ? `Bacaan ${selesai + 1}/${bab.pos.length}` : 'Silakan berkeliling'}</p>
      <div className="mt-2 flex gap-1.5" aria-hidden>{bab.pos.map((p, i) => <span key={p.id} className={`h-2 flex-1 rounded-full ${i < selesai ? 'bg-fajar' : i === selesai ? 'bg-samar' : 'bg-garis'}`} />)}</div>
      <div className="mt-5 grid gap-2 pendek:mt-4 pendek:grid-cols-2">
        {DENAH[bab.nomor as NomorBab] && <Pilihan g="peta" nama="Peta" onClick={() => buka('peta')} />}
        <Pilihan g="buku" nama="Catatan" onClick={() => buka('catatan')} />
        <Pilihan g="tanya" nama="Panduan" onClick={() => buka('tentang')} />
        <Pilihan g="kisi" nama="Pilih bab" onClick={keJudul} />
        <Pilihan g="gerigi" nama="Pengaturan" onClick={() => buka('setelan')} />
      </div>
    </Dialog>
  )
}

function Catatan({ tutup }: { tutup: () => void }) {
  const selesai = useToko((s) => s.selesai), bab = useBab()
  return (
    <Dialog judul="Catatan" tutup={tutup}>
      {selesai === 0 ? <p>Belum ada catatan. Hadits yang sudah kamu tuntaskan akan tersimpan di sini.</p> : (
        <ol className="space-y-9">
          {bab.pos.slice(0, selesai).map((p) => (
            <li key={p.id}>
              <h3 className="mb-2 font-judul text-xl">{p.judul}</h3>
              <KutipanUtama p={p} />
            </li>
          ))}
        </ol>
      )}
    </Dialog>
  )
}

function Tamat({ tutup, keJudul }: { tutup: () => void; keJudul: () => void }) {
  const { buka, masuk } = useToko.getState(), bab = useBab(), { ringkasan, takDimuat } = bab.penutup
  return (
    <Dialog judul={`Bab ${bab.judul} selesai`} tutup={tutup} kaki={(
      <div className="flex flex-wrap gap-3">
        <Tombol onClick={keJudul}>Pilih bab lain</Tombol>
        <Tombol jenis="kedua" onClick={() => buka('catatan')}>Buka catatan</Tombol>
        <Tombol jenis="kedua" onClick={() => masuk(true)}>Ulangi dari awal</Tombol>
      </div>
    )}>
      <Bintang isi={bab.pos.length} total={bab.pos.length} baru="semua" className="mx-auto mb-5 size-52 pendek:size-36" />
      <p>{ringkasan}</p>
      <h3 className="mt-6 font-judul text-xl">Kisah yang sudah kamu kenal</h3>
      {/* Anak yang belum lancar membaca bisa mengingat lagi kisahnya lewat suara. */}
      <ul className="mt-3 grid gap-2">
        {bab.pos.map((p, i) => (
          <li key={p.id}>
            <button type="button" aria-label={`Dengarkan lagi: ${p.judul}`} onClick={() => ucapkan(p.kisah)} className="flex min-h-13 w-full items-center gap-3 rounded-xl bg-lapis px-4 text-left font-bold hover:bg-garis">
              <span className="size-4 shrink-0 rotate-45 rounded-[3px]" style={{ background: WARNA_KEPING[i % WARNA_KEPING.length] }} />
              <span className="flex-1">{p.judul}</span><span className="text-fajar"><Ikon g="pengeras" /></span>
            </button>
          </li>
        ))}
      </ul>
      <section className="mt-7">
        <h3 className="font-judul text-xl">Kisah yang sengaja tidak dimuat</h3>
        <p className="mt-2">{takDimuat.teks}</p>
        <p className="mt-2 text-base text-samar">
          <a className="underline decoration-garis decoration-2 underline-offset-4 hover:decoration-fajar" href={takDimuat.url} target="_blank" rel="noreferrer">{takDimuat.label}</a>
        </p>
      </section>
    </Dialog>
  )
}

const Baris = ({ t, d }: { t: string; d: string }) => <div className="flex justify-between gap-6 border-b border-garis py-2"><dt>{t}</dt><dd className="text-right text-samar">{d}</dd></div>
function Tentang({ tutup }: { tutup: () => void }) {
  const bab = useBab()
  return (
    <Dialog judul="Panduan" tutup={tutup}>
      <h3 className="font-judul text-xl">Cara bermain</h3>
      <p className="mt-2">Antar untamu ke rehal berikutnya, kerjakan kegiatannya, lalu dengarkan haditsnya. Semuanya bisa dengan satu jari.</p>
      <dl className="mt-3">
        <Baris t="Berjalan" d={bisaDisentuh ? 'Geser analognya, atau ketuk jalannya' : 'Ketuk jalannya, atau tahan jari di sana'} />
        {bisaDisentuh && <Baris t="Memulai kegiatan" d="Tekan tombol di seberang analog saat menyala" />}
        <Baris t="Mengambil barang" d="Ketuk, atau geser ke tujuannya" />
        <Baris t="Putar balik" d={bisaDisentuh ? 'Tarik analognya ke bawah, atau ketuk tanah di belakang unta. Setelah dilepas, pandangannya menyusul' : 'Tekan panah bawah, atau ketuk tanah di belakang unta'} />
        {bisaDisentuh && <Baris t="Bermain dengan unta" d="Duduk, berdiri, makan, dielus, dan lari" />}
        <Baris t="Naik di punggung unta" d={`Tekan ikon mata di atas, lalu geser layar untuk menengok. ${bisaDisentuh ? 'Analog' : 'Panah'} ke kiri dan kanan membelokkan unta, ke bawah membuatnya mundur pelan`} />
        {DENAH[bab.nomor as NomorBab] && <Baris t="Melihat peta" d="Ketuk panah di kiri atas, atau buka Menu lalu Peta" />}
        <Baris t="Menyapa orang" d="Dekati orang di tepi jalan, lalu tekan Beri salam" />
        <Baris t="Melihat dari dekat" d="Di beberapa tempat, misalnya di dekat Ka'bah dan sumur, tekan Lihat" />
        <Baris t="Papan tombol" d="Panah untuk berjalan, Shift untuk lari, Spasi untuk duduk, E untuk makan, Q untuk mengelus, V untuk naik di punggung unta, M untuk peta, Enter untuk langkah berikutnya" />
      </dl>
      <h3 className="mt-7 font-judul text-xl">Layar lebar</h3>
      <p className="mt-2">{bisaPenuh ? 'Buka Pengaturan lewat ikon gerigi di kanan atas, lalu nyalakan Layar penuh. Di HP Android, layarnya ikut direbahkan.'
        : "Putar HP ke samping supaya pandangannya lebih luas. iPhone tidak menyediakan layar penuh untuk halaman web. Supaya bilah browsernya hilang, pilih Bagikan, lalu Tambah ke Layar Utama, dan buka game dari ikonnya. Kemajuan di sana dicatat terpisah."}</p>
      <h3 className="mt-7 font-judul text-xl">Adab tampilan</h3>
      <p className="mt-2">Rasulullah ﷺ, malaikat, keluarga, dan sahabat tidak digambarkan dalam bentuk apa pun. Pemain selalu menjadi dirinya sendiri, dan untanya adalah unta pemain, bukan unta siapa pun di dalam kisah. Lingkaran di tanah hanya penunjuk tempat. Tulisan emas nama beliau ﷺ di atas kitab menandai kisah yang dibaca, bukan tempat beliau berada.</p>
      <p className="mt-2">Orang yang kamu temui di jalan dan di dekat rumah adalah warga biasa tanpa nama, dan wajahnya sengaja polos. Tidak ada yang menggambarkan sahabat atau keluarga beliau ﷺ. Mereka tidak tampak selama kisah diceritakan, kecuali saat kalimatnya tentang penduduk Makkah atau orang Quraisy secara umum. Ucapan mereka kalimat dari game untuk pemain, bukan kutipan orang di masa itu, dan dasar haditsnya selalu ditulis di bawahnya.</p>
      <p className="mt-2">{bab.ilustrasi}</p>
      <h3 className="mt-7 font-judul text-xl">Pakaian warga</h3>
      <p className="mt-2">Jenis pakaiannya mengikuti yang disebut dalam hadits shahih: gamis, serban, dan sirwal (Shahih al-Bukhari 1542), kain bergaris dari Yaman (5813), kerudung (4758), dan sandal bertali (5857). Warna dan potongannya ilustrasi.</p>
      <h3 className="mt-7 font-judul text-xl">Adab memberi salam</h3>
      <p className="mt-2">Pemain memberi salam lebih dulu karena ia sedang berkendara.</p>
      <p lang="ar" dir="rtl" className="mt-2 font-arab text-2xl leading-loose">{SALAM_DULU.arab}</p>
      <p className="mt-1 text-base text-samar">{SALAM_DULU.rujukan.label}</p>
      <h3 className="mt-7 font-judul text-xl">Sumber</h3>
      <p className="mt-2">Teks Arab hadits dari Shahih al-Bukhari cetakan Sulthaniyyah dan Shahih Muslim tahqiq Muhammad Fuad 'Abdul Baqi. Penjelasan ulama dari Fathul Bari, Syarh Shahih Muslim an-Nawawi, dan Ma Sya'a wa Lam Yatsbut, dengan ringkasan bahasa Indonesia buatan tim game. Terjemahan hadits dari HadeethEnc.com, Islam Q&A, dan hadithprophet.com. Yang terakhir tidak menyebut nama penerjemahnya, jadi hanya dipakai untuk hadits yang belum ada di dua sumber lainnya. Terjemahan ayat dari Kementerian Agama RI lewat QuranEnc.com.</p>
    </Dialog>
  )
}

export function Panel({ tutup, keJudul, letak }: { tutup: () => void; keJudul: () => void; letak: () => LetakUnta | null }) {
  const panel = useToko((s) => s.panel)
  if (panel === 'baca') return <Baca tutup={tutup} />
  if (panel === 'setelan') return <Setelan tutup={tutup} />
  if (panel === 'menu') return <Menu tutup={tutup} keJudul={keJudul} />
  if (panel === 'peta') return <Peta tutup={tutup} letak={letak} />
  if (panel === 'catatan') return <Catatan tutup={tutup} />
  if (panel === 'tentang') return <Tentang tutup={tutup} />
  if (panel === 'tamat') return <Tamat tutup={tutup} keJudul={keJudul} />
  return null
}
