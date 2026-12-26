import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bab3 } from './data/bab3'

export type Panel = 'baca' | 'catatan' | 'tentang' | 'tamat' | null
type Toko = {
  mulai: boolean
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
      mulai: false, panel: null, selesai: 0, dekat: false, suara: true, tanpa3d: false,
      masuk: (ulang) => set((s) => ({ mulai: true, panel: null, selesai: ulang ? 0 : s.selesai })),
      buka: (panel) => set({ panel }),
      tuntas: () => set((s) => {
        const selesai = Math.min(s.selesai + 1, JUMLAH)
        return { selesai, panel: selesai === JUMLAH ? 'tamat' : null }
      }),
    }),
    {
      name: 'jejak-sirah:bab3',
      version: 1,
      partialize: (s) => ({ selesai: s.selesai, suara: s.suara }),
      merge: (simpan, awal) => {
        const s = (simpan ?? {}) as Partial<Toko>, n = Number(s.selesai)
        return { ...awal, suara: s.suara !== false, selesai: Number.isInteger(n) ? Math.min(Math.max(n, 0), JUMLAH) : 0 }
      },
    },
  ),
)
