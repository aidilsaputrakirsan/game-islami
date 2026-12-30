import type { NamaBusana } from '../dunia/orang'
import type { NomorBab } from './bab'
import type { IdNarasi } from './narasi'
import type { JenisKegiatan, Pos } from './skema'

/** Seseorang yang bisa disapa di tepi jalan. Ia warga biasa tanpa nama, bukan tokoh di dalam kisah. */
export type Sapaan = {
  peran: string
  busana: NamaBusana
  /** Yang ia katakan setelah menjawab salam. Ini kalimat game untuk pemain, bukan kutipan orang pada masa itu. */
  ucap: IdNarasi
  /** Hadits shahih yang menjadi dasar ucapannya. */
  kutipan: Pos['kutipan']
}
/** Di Bab 2 dan 3 semuanya laki-laki. Kisahnya menyebut Khadijah, jadi pedagang atau penjual roti perempuan bisa disangka beliau. */
export const SAPAAN: Record<NomorBab, Sapaan[]> = {
  1: [
    { peran: 'Penduduk lembah', busana: 'gamisPutih', ucap: 'b1-02-tamu', kutipan: { arab: 'وَمَنْ كَانَ يُؤْمِنُ بِاللهِ وَالْيَوْمِ الْآخِرِ فَلْيُكْرِمْ ضَيْفَهُ', rujukan: { label: 'Shahih al-Bukhari 6018', sumber: 'bukhari-6018' } } },
    { peran: 'Penimba air', busana: 'jilbabBata', ucap: 'b1-03-minum', kutipan: { arab: 'فِي كُلِّ كَبِدٍ رَطْبَةٍ أَجْرٌ', rujukan: { label: 'Shahih al-Bukhari 2363', sumber: 'bukhari-2363' } } },
  ],
  2: [
    { peran: 'Pedagang', busana: 'gamisNila', ucap: 'b2-02-jual', kutipan: { arab: 'رَحِمَ اللهُ رَجُلًا، سَمْحًا إِذَا بَاعَ، وَإِذَا اشْتَرَى، وَإِذَا اقْتَضَى', rujukan: { label: 'Shahih al-Bukhari 2076', sumber: 'bukhari-2076' } } },
    { peran: 'Tukang batu', busana: 'ridaMerah', ucap: 'b2-03-bangunan', kutipan: { arab: 'إِنَّ الْمُؤْمِنَ لِلْمُؤْمِنِ كَالْبُنْيَانِ، يَشُدُّ بَعْضُهُ بَعْضًا', rujukan: { label: 'Shahih al-Bukhari 481', sumber: 'bukhari-481' } } },
  ],
  3: [
    { peran: 'Penjual roti', busana: 'gamisZaitun', ucap: '07-makan', kutipan: { arab: 'طَعَامُ الاِثْنَيْنِ كَافِي الثَّلَاثَةِ', rujukan: { label: 'Shahih al-Bukhari 5392', sumber: 'bukhari-5392' } } },
    { peran: 'Musafir', busana: 'gembala', ucap: '08-salam-semua', kutipan: { arab: 'تُطْعِمُ الطَّعَامَ، وَتَقْرَأُ السَّلَامَ عَلَى مَنْ عَرَفْتَ وَمَنْ لَمْ تَعْرِفْ', rujukan: { label: 'Shahih al-Bukhari 12', sumber: 'bukhari-12' } } },
  ],
  4: [
    { peran: 'Penjual kurma', busana: 'jilbabNila', ucap: 'b4-02-baik', kutipan: { arab: 'كُلُّ مَعْرُوفٍ صَدَقَةٌ', rujukan: { label: 'Shahih al-Bukhari 6021', sumber: 'bukhari-6021' } } },
    { peran: 'Pejalan kaki', busana: 'gamisCokelat', ucap: 'b4-03-jalan', kutipan: { arab: 'وَيُمِيطُ الْأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ', rujukan: { label: 'Shahih al-Bukhari 2989', sumber: 'bukhari-2989' } } },
  ],
  5: [
    { peran: 'Nelayan', busana: 'ridaHijau', ucap: 'b5-02-tangan', kutipan: { arab: 'مَا أَكَلَ أَحَدٌ طَعَامًا قَطُّ، خَيْرًا مِنْ أَنْ يَأْكُلَ مِنْ عَمَلِ يَدِهِ', rujukan: { label: 'Shahih al-Bukhari 2072', sumber: 'bukhari-2072' } } },
    { peran: 'Pemetik kurma', busana: 'jilbabBata', ucap: 'b5-03-saudara', kutipan: { arab: 'الْمُسْلِمُ أَخُو الْمُسْلِمِ', rujukan: { label: 'Shahih al-Bukhari 2442', sumber: 'bukhari-2442' } } },
  ],
}
export const perempuan = (b: NamaBusana) => b.startsWith('jilbab')
/** Jawaban salamnya direkam dua kali, dengan suara laki-laki dan perempuan. */
export const jawabSalam = (s: Sapaan): IdNarasi => (perempuan(s.busana) ? '09-salam-jawab-ibu' : '06-salam-jawab')
/** Mengapa pemain yang lebih dulu memberi salam: ia sedang berkendara. */
export const SALAM_DULU: Pos['kutipan'] = { arab: 'يُسَلِّمُ الرَّاكِبُ عَلَى الْمَاشِي، وَالْمَاشِي عَلَى الْقَاعِدِ، وَالْقَلِيلُ عَلَى الْكَثِيرِ', rujukan: { label: 'Shahih al-Bukhari 6232', sumber: 'bukhari-6232' } }

/**
 * Orang yang menemani sebuah kegiatan. Tidak semua kegiatan ditemani: di Gua Hira, saat fajar, dan di gunung tidak ada siapa-siapa.
 * Di kegiatan lentera juga tidak ada, karena nama beliau ﷺ dituliskan di sana, dan namanya tidak boleh tampak seperti nama orang itu.
 */
export const PENDAMPING: Partial<Record<JenisKegiatan, { peran: string; busana: NamaBusana }>> = {
  nasab: { peran: 'Penganyam', busana: 'gamisCokelat' },
  kambing: { peran: 'Pemilik kambing', busana: 'gembalaTua' },
  giring: { peran: 'Pemilik kambing', busana: 'gembalaTua' },
  timbang: { peran: 'Penjual kurma', busana: 'gamisZaitun' },
  dinding: { peran: 'Tukang batu', busana: 'ridaMerah' },
  bekal: { peran: 'Penjual bekal', busana: 'gamisZaitun' },
  kebaikan: { peran: 'Warga kemah', busana: 'gamisCokelat' },
  jalan: { peran: 'Pejalan kaki', busana: 'ridaHijau' },
  perahu: { peran: 'Tukang perahu', busana: 'ridaHijau' },
  air: { peran: 'Tetangga', busana: 'gamisPutih' },
  tanam: { peran: 'Petani kurma', busana: 'gamisCokelat' },
  ikat: { peran: 'Musafir', busana: 'gembala' },
  penanda: { peran: 'Pengembara', busana: 'gembalaTua' },
  teduh: { peran: 'Penjaga kebun', busana: 'gamisZaitun' },
  bata: { peran: 'Pembuat bata', busana: 'ridaMerah' },
  bagi: { peran: 'Tetangga', busana: 'gamisPutih' },
  // Orangnya sudah menunggu di jalan sejak babaknya dibuka, jadi letaknya diatur di dunia/warga.ts, bukan di samping kegiatannya.
  kantung: { peran: 'Ibu pembawa air', busana: 'jilbabTua' },
  antar: { peran: 'Ibu pembawa air', busana: 'jilbabTua' },
  // Sama seperti ibu itu, musafirnya sudah ada di tempat istirahatnya. Ini orang yang berbicara mewakili ketiganya.
  kembali: { peran: 'Musafir', busana: 'ridaHijau' },
}
/**
 * Kalimat kegiatan yang sudah direkam dengan suara warga. Hanya kalimat ini yang tampil bersama gambar orangnya.
 * Kalimat lain dibacakan narator atau suara perangkat, jadi gambarnya disembunyikan supaya suara dan orangnya tidak berbeda. Naskahnya ada di docs/naskah-narator-warga-kegiatan.md, docs/naskah-narator-bab-1-tambahan.md, docs/naskah-narator-bab-2-tambahan.md, dan untuk Bab 5 di docs/naskah-narator-bab-5.md.
 */
export const SUARA_WARGA: ReadonlySet<IdNarasi> = new Set<IdNarasi>([
  'b1-10-nasab-ajak', 'b1-13-nasab-lain', 'b1-30-kambing-ajak', 'b1-31-kambing-ajak-pilih', 'b1-33-kambing-lain', 'b1-60-air-ajak', 'b1-63-air-lain', 'b1-64-air-antar', 'b1-65-air-terima-kasih',
  'b2-10-giring-ajak', 'b2-11-giring-ajak-sabar', 'b2-13-giring-lepas', 'b2-20-timbang-ajak', 'b2-21-timbang-ajak-pas', 'b2-23-timbang-lebih', 'b2-25-timbang-kurang', 'b2-30-dinding-ajak', 'b2-31-dinding-ajak-pas', 'b2-33-dinding-lain',
  'b2-63-kantung-ajak', 'b2-64-kantung-satu', 'b2-65-kantung-dua', 'b2-66-kantung-tiga', 'b2-68-kantung-lain', 'b2-69-kantung-terima-kasih',
  '20-bekal-ajak', '21-bekal-ajak-tiga-malam', '23-bekal-berat', '24-bekal-cukup', '63-jalan-biarkan',
  'b4-30-perahu-ajak', 'b4-31-perahu-ajak-jalur', 'b4-33-perahu-batu', 'b4-40-air-ajak', 'b4-41-air-ajak-jumlah', 'b4-43-air-cukup', 'b4-60-tanam-ajak', 'b4-61-tanam-ajak-urut', 'b4-63-tanam-lain', 'b4-64-tanam-tumbuh',
  'b5-10-ikat-ajak', 'b5-30-penanda-ajak', 'b5-32-penanda-lain', 'b5-50-teduh-ajak', 'b5-60-bata-ajak', 'b5-62-bata-lain', 'b5-70-bagi-ajak', 'b5-72-bagi-lain',
])
/** Kalimat yang menyebut Rasulullah ﷺ, keluarga beliau, sahabat, atau tokoh lain di dalam kisah hanya dibacakan narator, tidak pernah diucapkan warga. */
export const ucapanWarga = (teks: string) => !/ﷺ|Khadijah|Waraqah|Abu Bakar|Asma'|Suraqah|Abdurrahman|Sa'd|Anshar|Muhajirin/.test(teks)
