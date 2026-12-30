// Skema isi game. Hanya dipakai saat uji dan build, jadi Zod tidak ikut terkirim ke pemain.
import { z } from 'zod'
import { NARASI, type IdNarasi } from './narasi'

const nama = z.string().regex(/^[a-z0-9-]+$/)
const narasi = z.custom<IdNarasi>((v) => typeof v === 'string' && v in NARASI)
export const Rujukan = z.strictObject({
  label: z.string().min(3),
  /** Nama berkas di data/sumber. Kutipan diuji terhadap berkas ini. */
  sumber: nama,
})
const Kutipan = z.strictObject({ arab: z.string().min(5), rujukan: Rujukan })
const Terjemah = z.strictObject({ teks: z.string().min(10), sumber: nama })
const Ulama = z.array(z.strictObject({ nama: z.string(), teks: z.string().min(10), ...Kutipan.shape })).min(1)
/** Hadits di balik kebaikan yang baru dilatih pemain, dibacakan sebelum kisah utamanya. */
const Pesan = z.strictObject({ judul: z.string().min(3), ucap: narasi, kutipan: Kutipan, terjemah: Terjemah, jugaDi: z.array(z.string()).optional(), ulama: Ulama })
const Dasar = { tanya: z.string().min(10), penjelasan: z.string().min(10) }
export const Tantangan = z.discriminatedUnion('jenis', [
  z.strictObject({ jenis: z.literal('pilih'), ...Dasar, opsi: z.array(z.string()).min(3), benar: z.array(z.int().min(0)).min(1) }),
  z.strictObject({ jenis: z.literal('urut'), ...Dasar, urutan: z.array(z.string()).min(3), arab: z.boolean().optional() }),
])
export const Pos = z.strictObject({
  id: nama,
  judul: z.string().min(3),
  tempat: z.string().min(3),
  kutipan: Kutipan,
  terjemah: Terjemah,
  jugaDi: z.array(z.string()).optional(),
  ayat: nama.optional(),
  /** Hadits shahih lain yang melengkapi kisahnya. */
  terkait: z.array(z.strictObject({ teks: z.string().min(10), ...Kutipan.shape })).min(1).optional(),
  ulama: Ulama.optional(),
  status: z.enum(['shahih', 'pendapat-ulama']),
  /** Kalimat narator untuk pos ini, kunci di src/data/narasi.ts. */
  kisah: narasi,
  /**
   * Yang diperlihatkan kamera di tiap kalimat kisah, untuk umur 5–7 tahun.
   * karya = hasil kegiatan pemain, kitab = kitab pos ini, kampung = rumah-rumah tanpa orang, gunung = Jabal Nur, atau Gua Hira dari luar kalau kitabnya ada di dalam gua, lembah = pemandangan luas ke arah jalan. padang = padang yang lapang tanpa rumah, untuk kalimat yang rumahnya bisa disangka rumah tokohnya.
   * lembaran = kitab yang sama dari dekat dan agak dari atas, untuk kalimat tentang ayat yang turun atau penjelasan sebuah kata.
   * jejak = jejak kaki unta yang menjauh di padang, tanpa unta dan tanpa orang. Untuk kalimat tentang unta yang hilang.
   * tengara = bangunan atau tempat yang dikenal di babak ini: Ka'bah, mulut gua, atau masjid yang sedang dibangun. Selalu tanpa orang. bahan = tempat yang sama sebelum dibangun, dengan pandangan yang sama.
   * warga = orang-orang di dekat rumah. Hanya untuk kalimat tentang penduduk Makkah atau orang Quraisy secara umum, tidak untuk sahabat dan keluarga beliau ﷺ.
   */
  adegan: z.array(z.enum(['karya', 'kitab', 'lembaran', 'lembah', 'padang', 'jejak', 'kampung', 'gunung', 'warga', 'bahan', 'tengara'])).min(1),
  /** Gambar di halaman kitab untuk tiap kalimat yang adegannya 'lembaran'. null = halamannya kosong. Semuanya ilustrasi tempat atau langit, tanpa makhluk bernyawa. */
  halaman: z.array(z.enum(['kabah', 'pintu', 'bintang']).nullable()).optional(),
  /** Kegiatan di dunia 3D, pengganti kuis. */
  kegiatan: z.enum(['fajar', 'bekal', 'usia', 'hening', 'kebaikan', 'jalan', 'cuci', 'nasab', 'lentera', 'kambing', 'giring', 'timbang', 'dinding', 'bukit', 'perahu', 'air', 'tanam', 'ikat', 'penanda', 'teduh', 'bata', 'bagi', 'kantung', 'pungut', 'waktu', 'malam']).optional(),
  /**
   * Kegiatannya dikerjakan di tempat lain, sebelum sampai di kitabnya. Selama itu yang tampil judul dan arah singgahannya, bukan judul bacaannya.
   * Kebaikan yang dilatih di sana punya hadits sendiri, dan pesannya selesai dulu sebelum kisah di kitabnya dimulai.
   */
  singgah: z.strictObject({
    /** Judul selama menuju tempatnya, dan selama mengantar barangnya. Tanpa `antar`, semuanya dikerjakan di satu tempat. */
    judul: z.string().min(3),
    antar: z.string().min(3).optional(),
    pesan: Pesan,
    /** Kalimat narator setelah pesannya ditutup, yang mengajak ke kitabnya. */
    lalu: narasi.optional(),
  }).optional(),
  /** Untuk kegiatan di depan kitabnya sendiri yang melatih akhlak dari hadits lain. Pesannya dibacakan dulu, lalu kisahnya langsung dibuka. */
  pesan: Pesan.optional(),
  /** Kegiatannya melatih akhlak, bukan isi hadits utamanya, jadi remaja tetap mendapat kuis. */
  kuisBesar: z.literal(true).optional(),
  /** Penjelasan bagian mana dari kegiatan yang hanya contoh. */
  catatan: z.string().min(10).optional(),
  /** Kuis untuk umur 8 tahun ke atas. Bab 5 dan seterusnya hanya punya satu versi, jadi tidak memakainya. */
  tantangan: Tantangan.optional(),
})
export const Bab = z.strictObject({
  nomor: z.int().positive(),
  judul: z.string(),
  /** Keterangan gambar 3D untuk pembaca layar. */
  gambar: z.string().min(10),
  /** Kalimat narator di awal dan akhir bab. */
  mulai: narasi,
  tamat: narasi,
  /** Khusus bab kelahiran: urutan pos (dari 0) yang kegiatannya memunculkan nama beliau ﷺ di atas kitab. Di bab lain namanya ada sejak awal. */
  namaDari: z.int().min(0).optional(),
  /**
   * Bab yang kisahnya berpindah tempat dibagi menjadi babak, dan tiap babak punya dunianya sendiri.
   * dari = pos pertama babak itu, dihitung dari 0. ucap = kalimat narator saat babaknya berganti. Babak pertama dibuka dengan kalimat pembuka bab.
   */
  babak: z.array(z.strictObject({ judul: z.string().min(3), dari: z.int().min(0), gambar: z.enum(['kota', 'bukit', 'laut', 'kebun']), ucap: narasi.optional() })).min(2).optional(),
  /** Bagian bentang alam yang hanya ilustrasi, ditampilkan di panduan. */
  ilustrasi: z.string().min(10),
  penutup: z.strictObject({
    ringkasan: z.string().min(10),
    /** Kisah terkenal yang tidak dipakai, beserta alasannya. */
    takDimuat: z.strictObject({ teks: z.string().min(10), label: z.string().min(3), url: z.url() }),
  }),
  pos: z.array(Pos).min(1),
})
export type Bab = z.infer<typeof Bab>
export type Pos = z.infer<typeof Pos>
export type Tantangan = z.infer<typeof Tantangan>
export type Adegan = Pos['adegan'][number]
export type GambarHalaman = NonNullable<NonNullable<Pos['halaman']>[number]>
export type Singgah = NonNullable<Pos['singgah']>
/** 'antar' dan 'kembali' tidak bisa dipilih di data. Keduanya selalu lanjutan dari 'kantung' dan 'pungut', setelah untanya sampai di tempat yang dituju. Alurnya ada di singgah.ts. */
export type JenisKegiatan = NonNullable<Pos['kegiatan']> | 'antar' | 'kembali'
