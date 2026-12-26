import { useState } from 'react'
import { bab3 } from '../data/bab3'
import { JUMLAH, useToko } from '../toko'
import { Dialog, Tombol } from './Dialog'
import { IsiPos, KutipanUtama } from './Isi'
import { Tantangan } from './Tantangan'

function Baca({ tutup }: { tutup: () => void }) {
  // Pos yang sedang dibaca dikunci sejak panel dibuka.
  const [no] = useState(() => useToko.getState().selesai)
  const [tahap, setTahap] = useState<'isi' | 'tantangan'>('isi')
  const [benar, setBenar] = useState(false)
  const tuntas = useToko((s) => s.tuntas)
  const p = bab3.pos[no]
  if (!p) return null
  return (
    <Dialog
      key={tahap}
      judul={tahap === 'isi' ? p.judul : 'Tantangan'}
      tutup={benar ? tuntas : tutup}
      kaki={
        tahap === 'isi' ? <Tombol penuh onClick={() => setTahap('tantangan')}>Jawab tantangan</Tombol>
        : benar ? <Tombol penuh onClick={tuntas}>{no + 1 === JUMLAH ? 'Selesaikan bab' : 'Lanjutkan perjalanan'}</Tombol>
        : <Tombol penuh jenis="kedua" onClick={() => setTahap('isi')}>Baca haditsnya lagi</Tombol>
      }
    >
      {tahap === 'isi' ? <IsiPos p={p} /> : <Tantangan t={p.tantangan} tuntas={benar} onBenar={() => setBenar(true)} />}
    </Dialog>
  )
}

function Catatan({ tutup }: { tutup: () => void }) {
  const selesai = useToko((s) => s.selesai)
  return (
    <Dialog judul="Catatan" tutup={tutup}>
      {selesai === 0 ? <p>Belum ada catatan. Hadits yang sudah kamu tuntaskan akan tersimpan di sini.</p> : (
        <ol className="space-y-9">
          {bab3.pos.slice(0, selesai).map((p) => (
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

function Tamat({ tutup }: { tutup: () => void }) {
  const { buka, masuk } = useToko.getState()
  return (
    <Dialog judul="Bab Gua Hira selesai" tutup={tutup} kaki={<div className="flex flex-wrap gap-3"><Tombol onClick={() => buka('catatan')}>Buka catatan</Tombol><Tombol jenis="kedua" onClick={() => masuk(true)}>Ulangi dari awal</Tombol></div>}>
      <p>Kamu sudah mengikuti awal turunnya wahyu, dari mimpi yang benar sampai perintah untuk memberi peringatan. Semua haditsnya tersimpan di catatan.</p>
      <section className="mt-7">
        <h3 className="font-judul text-xl">Kisah yang sengaja tidak dimuat</h3>
        <p className="mt-2">Ada cerita bahwa Nabi ﷺ hendak menjatuhkan diri dari puncak gunung ketika wahyu terjeda. Cerita itu memang tercantum di Shahih al-Bukhari 6982, tetapi sebagai tambahan dari az-Zuhri dengan ucapan "menurut yang sampai kepada kami". Ibnu Hajar menjelaskan bahwa tambahan itu tidak bersambung sanadnya.</p>
        <p className="mt-2 text-base text-samar">
          <a className="underline decoration-garis decoration-2 underline-offset-4 hover:decoration-fajar" href="https://shamela.ws/book/97932/24" target="_blank" rel="noreferrer">Fathul Bari 12/359, dinukil al-'Awsyan dalam Ma Sya'a wa Lam Yatsbut</a>
        </p>
      </section>
    </Dialog>
  )
}

const Baris = ({ t, d }: { t: string; d: string }) => <div className="flex justify-between gap-6 border-b border-garis py-2"><dt>{t}</dt><dd className="text-right text-samar">{d}</dd></div>
function Tentang({ tutup }: { tutup: () => void }) {
  return (
    <Dialog judul="Panduan" tutup={tutup}>
      <h3 className="font-judul text-xl">Cara bermain</h3>
      <p className="mt-2">Ikuti panah ke rehal berikutnya, baca haditsnya, lalu jawab tantangannya.</p>
      <dl className="mt-3">
        <Baris t="Berjalan" d="W A S D, atau geser jempol di kiri layar" />
        <Baris t="Melihat sekeliling" d="Seret layar, atau panah kiri dan kanan" />
        <Baris t="Berlari" d="Tahan Shift, atau dorong jempol sampai tepi" />
        <Baris t="Membaca" d="Tombol E, atau tombol Baca" />
      </dl>
      <h3 className="mt-7 font-judul text-xl">Adab tampilan</h3>
      <p className="mt-2">Rasulullah ﷺ, malaikat, keluarga, dan sahabat tidak digambarkan dalam bentuk apa pun. Tidak ada sosok di dalam game. Lingkaran bercahaya di tanah hanya penunjuk tempat membaca.</p>
      <p className="mt-2">Bentuk gunung, gua, dan lembah adalah ilustrasi, bukan peta. Langit menjadi terang mengikuti kemajuanmu, bukan keterangan waktu kejadian.</p>
      <h3 className="mt-7 font-judul text-xl">Sumber</h3>
      <p className="mt-2">Teks Arab hadits dari Shahih al-Bukhari cetakan Sulthaniyyah dan Shahih Muslim tahqiq Muhammad Fuad 'Abdul Baqi. Penjelasan ulama dari Fathul Bari, dengan ringkasan bahasa Indonesia buatan tim game. Terjemahan hadits dari HadeethEnc.com. Terjemahan ayat dari Kementerian Agama RI lewat QuranEnc.com.</p>
    </Dialog>
  )
}

export function Panel({ tutup }: { tutup: () => void }) {
  const panel = useToko((s) => s.panel)
  if (panel === 'baca') return <Baca tutup={tutup} />
  if (panel === 'catatan') return <Catatan tutup={tutup} />
  if (panel === 'tentang') return <Tentang tutup={tutup} />
  if (panel === 'tamat') return <Tamat tutup={tutup} />
  return null
}
