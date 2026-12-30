import type { IdNarasi } from './narasi'
import type { JenisKegiatan } from './skema'

/**
 * Kegiatan yang dikerjakan di tempat singgah, sebelum sampai di kitabnya. Yang mengantar barang punya dua bagian: barangnya dimuat ke unta, lalu diserahkan di tempat tujuannya.
 * sahut = kalimat setelah bagian itu selesai, pengganti pujian narator. null = pesannya langsung dibuka tanpa kalimat apa pun.
 */
export const SINGGAH: Partial<Record<JenisKegiatan, {
  sahut: IdNarasi | null
  /** Kegiatan di tempat tujuannya. Kosong = sudah bagian terakhir, dan sesudahnya pesannya dibuka. */
  lanjut?: JenisKegiatan
  /** Muatannya berat, jadi selama mengantar untanya berjalan pelan dan tidak bisa berlari. */
  pelan?: true
  /** Berjalan sendiri tanpa disentuh, jadi tidak ada yang perlu ditunda. */
  sendiri?: true
}>> = {
  kantung: { lanjut: 'antar', sahut: 'b1-64-air-antar', pelan: true },
  antar: { sahut: 'b1-65-air-terima-kasih', sendiri: true },
  pungut: { lanjut: 'kembali', sahut: 'b2-62-kantung-antar' },
  kembali: { sahut: 'b2-69-kantung-terima-kasih' },
  malam: { sahut: null },
}
