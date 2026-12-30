import type { IdNarasi } from './narasi'
import type { Pos } from './skema'

export type IdLihat = 'idzkhir' | 'ciptaan' | 'siwak' | 'unta' | 'batu' | 'hira' | 'kurma' | 'bintang' | 'hajar' | 'pintu' | 'hijr' | 'zamzam' | 'mirbad' | 'masjid'
/** Sesuatu di dunia yang bisa dilihat dari dekat. Rumput idzkhir dan pemandangan lembah ada di Bab 1, pohon siwak dan unta musafir di Bab 2, batu gunung dan Gunung Hira di Bab 3, Ka'bah dan sekitarnya di Bab 4 dan Bab 5, pohon kurma dan bintang di Bab 4. Tidak wajib, tanpa pertanyaan, dan tidak mengubah kemajuan. */
export type YangDilihat = {
  judul: string
  ucap: IdNarasi
} & ({
  /** Hadits shahih yang menjadi dasar kalimatnya. */
  kutipan: Pos['kutipan']
  ayat?: undefined
} | {
  /** Ayat yang menjadi dasar kalimatnya, kunci di ayat.ts. Ditampilkan sebagai teks, tidak pernah dibacakan suara mesin. */
  ayat: string
  kutipan?: undefined
})
export const LIHAT: Record<IdLihat, YangDilihat> = {
  // Untuk atap rumah: Fathul Bari 4/49 menjelaskan bahwa penduduk Makkah menaruhnya di antara kayu atap.
  idzkhir: { judul: 'Rumput idzkhir', ucap: 'b1-90-idzkhir', kutipan: { arab: 'إِلَّا الْإِذْخِرَ، فَإِنَّهُ لِقَيْنِهِمْ وَلِبُيُوتِهِمْ', rujukan: { label: 'Shahih al-Bukhari 1834', sumber: 'bukhari-1834' } } },
  ciptaan: { judul: 'Ciptaan Allah', ucap: 'b1-91-ciptaan', ayat: 'quran-88' },
  // Pohonnya disebut pohon siwak, karena kata "arak" di bahasa Indonesia juga berarti minuman keras. Kayu siwak memang dari pohon ini (Syarh an-Nawawi 3/143).
  siwak: { judul: 'Pohon siwak', ucap: 'b2-90-siwak', kutipan: { arab: 'عَلَيْكُمْ بِالْأَسْوَدِ مِنْهُ فَإِنَّهُ أَيْطَبُ. فَقَالَ: أَكُنْتَ تَرْعَى الْغَنَمَ؟ قَالَ: نَعَمْ، وَهَلْ مِنْ نَبِيٍّ إِلَّا رَعَاهَا', rujukan: { label: 'Shahih al-Bukhari 5453', sumber: 'bukhari-5453' } } },
  // Sepatunya adalah telapak kakinya, dan persediaan airnya adalah perutnya (Fathul Bari 5/83).
  unta: { judul: 'Unta', ucap: 'b2-91-unta', kutipan: { arab: 'مَا لَكَ وَلَهَا، مَعَهَا سِقَاؤُهَا وَحِذَاؤُهَا، تَرِدُ الْمَاءَ وَتَأْكُلُ الشَّجَرَ حَتَّى يَلْقَاهَا رَبُّهَا', rujukan: { label: 'Shahih al-Bukhari 2372', sumber: 'bukhari-2372' } } },
  batu: { judul: 'Batu di kaki gunung', ucap: '90-batu', kutipan: { arab: 'إِنِّي لَأَعْرِفُ حَجَرًا بِمَكَّةَ كَانَ يُسَلِّمُ عَلَيَّ قَبْلَ أَنْ أُبْعَثَ', rujukan: { label: 'Shahih Muslim 2277', sumber: 'muslim-2277' } } },
  // Di Shahih al-Bukhari 3675 ada kisah yang mirip di Gunung Uhud. Menurut Ibnu Hajar, kemungkinan besar kejadiannya lebih dari sekali (Fathul Bari 7/38).
  hira: { judul: 'Gunung Hira', ucap: '91-hira', kutipan: { arab: 'اسْكُنْ. حِرَاءُ! فَمَا عَلَيْكَ إِلَّا نَبِيٌّ أَوْ صِدِّيقٌ أَوْ شَهِيدٌ', rujukan: { label: 'Shahih Muslim 2417', sumber: 'muslim-2417' } } },
  // Keberkahan pohon kurma ada di semua bagiannya dan di semua keadaannya (Fathul Bari 1/145).
  kurma: { judul: 'Pohon kurma', ucap: 'b4-91-kurma', kutipan: { arab: 'إِنَّ مِنَ الشَّجَرِ شَجَرَةً لَا يَسْقُطُ وَرَقُهَا، وَإِنَّهَا مَثَلُ الْمُسْلِمِ', rujukan: { label: 'Shahih al-Bukhari 61', sumber: 'bukhari-61' } } },
  bintang: { judul: 'Bintang di malam hari', ucap: 'b4-92-bintang', ayat: 'quran-6' },
  hajar: { judul: 'Hajar Aswad', ucap: 'b5-90-hajar', kutipan: { arab: 'إِنِّي لَأَعْلَمُ أَنَّكَ حَجَرٌ، لَا تَضُرُّ وَلَا تَنْفَعُ، وَلَوْلَا أَنِّي رَأَيْتُ النَّبِيَّ ﷺ اسْتَلَمَكَ مَا اسْتَلَمْتُكَ', rujukan: { label: 'Shahih al-Bukhari 1605', sumber: 'bukhari-1605' } } },
  pintu: { judul: "Pintu Ka'bah", ucap: 'b5-91-pintu', kutipan: { arab: 'فَمَا شَأْنُ بَابِهِ مُرْتَفِعًا؟ قَالَ: فَعَلَ ذَلِكَ قَوْمُكِ لِيُدْخِلُوا مَنْ شَاؤُوا وَيَمْنَعُوا مَنْ شَاؤُوا', rujukan: { label: 'Shahih al-Bukhari 1584', sumber: 'bukhari-1584' } } },
  hijr: { judul: 'Hijr', ucap: 'b5-92-hijr', kutipan: { arab: 'سَأَلْتُ النَّبِيَّ ﷺ عَنِ الْجَدْرِ، أَمِنَ الْبَيْتِ هُوَ؟ قَالَ: نَعَمْ. قُلْتُ: فَمَا لَهُمْ لَمْ يُدْخِلُوهُ فِي الْبَيْتِ؟ قَالَ: إِنَّ قَوْمَكِ قَصَّرَتْ بِهِمُ النَّفَقَةُ', rujukan: { label: 'Shahih al-Bukhari 1584', sumber: 'bukhari-1584' } } },
  zamzam: { judul: 'Sumur Zamzam', ucap: 'b5-93-zamzam', kutipan: { arab: 'فَإِذَا هِيَ بِالْمَلَكِ عِنْدَ مَوْضِعِ زَمْزَمَ فَبَحَثَ بِعَقِبِهِ أَوْ قَالَ: بِجَنَاحِهِ حَتَّى ظَهَرَ الْمَاءُ', rujukan: { label: 'Shahih al-Bukhari 3364', sumber: 'bukhari-3364' } } },
  mirbad: { judul: 'Tempat menjemur kurma', ucap: 'b5-94-mirbad', kutipan: { arab: 'وَكَانَ مِرْبَدًا لِلتَّمْرِ، لِسُهَيْلٍ وَسَهْلٍ غُلَامَيْنِ يَتِيمَيْنِ', rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' } } },
  masjid: { judul: 'Masjid Rasulullah ﷺ', ucap: 'b5-95-masjid', kutipan: { arab: 'أَنَّ الْمَسْجِدَ كَانَ عَلَى عَهْدِ رَسُولِ اللهِ ﷺ مَبْنِيًّا بِاللَّبِنِ، وَسَقْفُهُ الْجَرِيدُ، وَعَُمَُدُهُ خَشَبُ النَّخْلِ', rujukan: { label: 'Shahih al-Bukhari 446', sumber: 'bukhari-446' } } },
}
