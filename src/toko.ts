import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bab3 } from './data/bab3'
import type { IdNarasi } from './data/narasi'
import type { JenisKegiatan } from './data/skema'
import type { Maju } from './dunia/kegiatan'

export type Panel = 'baca' | 'menu' | 'catatan' | 'tentang' | 'tamat' | null
/** kecil = 5–7 tahun, sedang = 8–12 tahun, besar = remaja dan dewasa. */
export type Tingkat = 'kecil' | 'sedang' | 'besar'
export const TINGKAT: Record<Tingkat, string> = { kecil: '5–7 tahun', sedang: '8–12 tahun', besar: 'Remaja dan dewasa' }
type Toko = {
  mulai: boolean
  tingkat: Tingkat
  /** Kegiatan 3D yang sedang berlangsung. */
  kegiatan: JenisKegiatan | null
  maju: Maju | null
  /** Pos yang kegiatannya sudah dikerjakan, jadi bacaannya bisa dibuka lagi tanpa mengulang. */
  dikerjakan: number | null
  /** Kalimat narator yang sedang tampil sebagai teks. */
  teks: IdNarasi | null
  panel: Panel
  /** Jumlah pos yang sudah tuntas. Pos dibuka berurutan, jadi satu angka cukup. */
  selesai: number
  dekat: boolean
  suara: boolean
  /** Diisi true kalau WebGL 2 tidak tersedia. Pos tetap bisa dibaca tanpa 3D. */
  tanpa3d: boolean
  masuk: (ulang?: boolean) => void
  buka: (p: Panel) => void
  tuntas: () => void
}
export const JUMLAH = bab3.pos.length

export const useToko = create<Toko>()(
  persist(
    (set) => ({
      mulai: false, tingkat: 'kecil', kegiatan: null, maju: null, dikerjakan: null, teks: null, panel: null, selesai: 0, dekat: false, suara: true, tanpa3d: false,
      masuk: (ulang) => set((s) => ({ mulai: true, panel: null, kegiatan: null, maju: null, dikerjakan: null, dekat: false, selesai: ulang ? 0 : s.selesai })),
      buka: (panel) => set({ panel }),
      tuntas: () => set((s) => {
        const selesai = Math.min(s.selesai + 1, JUMLAH)
        return { selesai, dekat: false, panel: selesai === JUMLAH ? 'tamat' : null }
      }),
    }),
    {
      name: 'jejak-sirah:bab3',
      version: 1,
      partialize: (s) => ({ selesai: s.selesai, suara: s.suara, tingkat: s.tingkat }),
      merge: (simpan, awal) => {
        const s = (simpan ?? {}) as Partial<Toko>, n = Number(s.selesai)
        return { ...awal, suara: s.suara !== false, tingkat: s.tingkat && s.tingkat in TINGKAT ? s.tingkat : 'kecil', selesai: Number.isInteger(n) ? Math.min(Math.max(n, 0), JUMLAH) : 0 }
      },
    },
  ),
)
