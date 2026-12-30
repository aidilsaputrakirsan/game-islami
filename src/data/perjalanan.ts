import type { NomorBab } from './bab'
import type { IdNarasi } from './narasi'

/**
 * Kalimat narator yang terdengar di tengah perjalanan, bukan di dalam kegiatan. Masing-masing hanya sekali, dan hanya selama untanya berjalan.
 * u = letaknya di jalan babak itu (0 = awal, 1 = ujung). selesai = banyaknya bacaan yang sudah tuntas waktu pemain lewat di sana.
 */
export type DiJalan = { babak: number; selesai: number; u: number; ucap: IdNarasi; /** Menyusul setelah yang pertama terdengar sampai habis. */ lalu: IdNarasi }
export const DI_JALAN: Partial<Record<NomorBab, DiJalan[]>> = {
  // Jabir bercerita: kalau jalannya naik mereka bertakbir, dan kalau turun mereka bertasbih. Di sini pemain hanya diajak, tanpa tombol, nilai, atau hadiah.
  3: [
    { babak: 0, selesai: 2, u: 0.475, ucap: '42-naik-ajak', lalu: '43-takbir' },
    { babak: 0, selesai: 3, u: 0.73, ucap: '44-naik-pelan', lalu: '43-takbir' },
    { babak: 1, selesai: 4, u: 0.02, ucap: '46-turun-ajak', lalu: '47-tasbih' },
  ],
}
/** Yang ditampilkan bersama kalimatnya: hadits yang menjadi dasarnya, dan tulisan Arab zikirnya. Selengkapnya ada di "Untuk pendamping". */
export const DASAR_UCAPAN: Partial<Record<IdNarasi, { label: string; arab?: string }>> = {
  '42-naik-ajak': { label: 'Shahih al-Bukhari 2993' },
  '43-takbir': { label: 'Shahih al-Bukhari 2993', arab: 'اللهُ أَكْبَرُ' },
  '44-naik-pelan': { label: 'Shahih al-Bukhari 2992' },
  '46-turun-ajak': { label: 'Shahih al-Bukhari 2993' },
  '47-tasbih': { label: 'Shahih al-Bukhari 2993', arab: 'سُبْحَانَ اللهِ' },
  // Diucapkan di setiap langkah membereskan tenda di Bab 4.
  'b4-72-bismillah': { label: 'Shahih al-Bukhari 3280', arab: 'بِسْمِ اللهِ' },
}
