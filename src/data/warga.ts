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
}
/**
 * Kalimat kegiatan yang sudah direkam dengan suara warga. Hanya kalimat ini yang tampil bersama gambar orangnya.
 * Selama masih dibacakan narator, gambarnya disembunyikan supaya suara dan orangnya tidak berbeda. Naskahnya ada di docs/naskah-narator-warga-kegiatan.md.
 */
export const SUARA_WARGA: ReadonlySet<IdNarasi> = new Set<IdNarasi>([])
/** Kalimat yang menyebut Rasulullah ﷺ, keluarga beliau, atau Waraqah hanya dibacakan narator, tidak pernah diucapkan warga. */
export const ucapanWarga = (teks: string) => !/ﷺ|Khadijah|Waraqah/.test(teks)
