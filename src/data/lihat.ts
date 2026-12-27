import type { NomorBab } from './bab'
import type { IdNarasi } from './narasi'
import type { Pos } from './skema'

export type IdLihat = 'hajar' | 'pintu' | 'hijr' | 'zamzam' | 'mirbad' | 'masjid'
/** Sesuatu di dunia yang bisa dilihat dari dekat. Tidak wajib, tanpa pertanyaan, dan tidak mengubah kemajuan. */
export type YangDilihat = {
  judul: string
  /** Babak tempatnya berada. */
  babak: number
  ucap: IdNarasi
  /** Hadits shahih yang menjadi dasar kalimatnya. */
  kutipan: Pos['kutipan']
}
export const LIHAT: Record<IdLihat, YangDilihat & { bab: NomorBab }> = {
  hajar: { bab: 5, babak: 0, judul: 'Hajar Aswad', ucap: 'b5-90-hajar', kutipan: { arab: 'إِنِّي لَأَعْلَمُ أَنَّكَ حَجَرٌ، لَا تَضُرُّ وَلَا تَنْفَعُ، وَلَوْلَا أَنِّي رَأَيْتُ النَّبِيَّ ﷺ اسْتَلَمَكَ مَا اسْتَلَمْتُكَ', rujukan: { label: 'Shahih al-Bukhari 1605', sumber: 'bukhari-1605' } } },
  pintu: { bab: 5, babak: 0, judul: "Pintu Ka'bah", ucap: 'b5-91-pintu', kutipan: { arab: 'فَمَا شَأْنُ بَابِهِ مُرْتَفِعًا؟ قَالَ: فَعَلَ ذَلِكَ قَوْمُكِ لِيُدْخِلُوا مَنْ شَاؤُوا وَيَمْنَعُوا مَنْ شَاؤُوا', rujukan: { label: 'Shahih al-Bukhari 1584', sumber: 'bukhari-1584' } } },
  hijr: { bab: 5, babak: 0, judul: 'Hijr', ucap: 'b5-92-hijr', kutipan: { arab: 'سَأَلْتُ النَّبِيَّ ﷺ عَنِ الْجَدْرِ، أَمِنَ الْبَيْتِ هُوَ؟ قَالَ: نَعَمْ. قُلْتُ: فَمَا لَهُمْ لَمْ يُدْخِلُوهُ فِي الْبَيْتِ؟ قَالَ: إِنَّ قَوْمَكِ قَصَّرَتْ بِهِمُ النَّفَقَةُ', rujukan: { label: 'Shahih al-Bukhari 1584', sumber: 'bukhari-1584' } } },
  zamzam: { bab: 5, babak: 0, judul: 'Sumur Zamzam', ucap: 'b5-93-zamzam', kutipan: { arab: 'فَإِذَا هِيَ بِالْمَلَكِ عِنْدَ مَوْضِعِ زَمْزَمَ فَبَحَثَ بِعَقِبِهِ أَوْ قَالَ: بِجَنَاحِهِ حَتَّى ظَهَرَ الْمَاءُ', rujukan: { label: 'Shahih al-Bukhari 3364', sumber: 'bukhari-3364' } } },
  mirbad: { bab: 5, babak: 3, judul: 'Tempat menjemur kurma', ucap: 'b5-94-mirbad', kutipan: { arab: 'وَكَانَ مِرْبَدًا لِلتَّمْرِ، لِسُهَيْلٍ وَسَهْلٍ غُلَامَيْنِ يَتِيمَيْنِ', rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' } } },
  masjid: { bab: 5, babak: 3, judul: 'Masjid Rasulullah ﷺ', ucap: 'b5-95-masjid', kutipan: { arab: 'أَنَّ الْمَسْجِدَ كَانَ عَلَى عَهْدِ رَسُولِ اللهِ ﷺ مَبْنِيًّا بِاللَّبِنِ، وَسَقْفُهُ الْجَرِيدُ، وَعَُمَُدُهُ خَشَبُ النَّخْلِ', rujukan: { label: 'Shahih al-Bukhari 446', sumber: 'bukhari-446' } } },
}
