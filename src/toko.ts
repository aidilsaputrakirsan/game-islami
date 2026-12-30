import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { BAB, babakKe, DAFTAR_BAB, type NomorBab } from './data/bab'
import type { IdLihat } from './data/lihat'
import type { IdNarasi } from './data/narasi'
import type { JenisKegiatan } from './data/skema'
import type { Sikap } from './dunia/Dunia'
import type { Maju } from './dunia/kegiatan'
import { layarSentuh } from './layar'

export type Panel = 'baca' | 'menu' | 'peta' | 'catatan' | 'tentang' | 'tamat' | 'setelan' | 'pasang' | null
/** kecil = 5–7 tahun, sedang = 8–12 tahun, besar = remaja dan dewasa. */
export type Tingkat = 'kecil' | 'sedang' | 'besar'
export const TINGKAT: Record<Tingkat, string> = { kecil: '5–7 tahun', sedang: '8–12 tahun', besar: 'Remaja dan dewasa' }
/** Umur yang dibuka untuk pemain. Dua tingkat lainnya sudah jadi di Bab 1–4 tetapi disembunyikan. Tambahkan di sini untuk membukanya lagi. */
const UMUR_DIBUKA: Tingkat[] = ['kecil']
/** Selama pengembangan, semua umur bisa dibuka dengan mengisi `jejak-sirah:semua-umur` di localStorage. Uji otomatis memakainya supaya tingkat yang disembunyikan tidak rusak. */
export const umurTersedia = () => (import.meta.env.MODE !== 'production' && localStorage.getItem('jejak-sirah:semua-umur') ? (Object.keys(TINGKAT) as Tingkat[]) : UMUR_DIBUKA)
/** Pengaturan perangkat ini. Tidak ikut berubah saat bab atau umurnya diganti. */
export type Setelan = {
  /** Kerasnya narator, 0 sampai 10. */
  narator: number
  /** Kerasnya angin dan ketukan, 0 sampai 10. */
  alam: number
  analog: boolean
  sisi: 'kiri' | 'kanan'
  ukuran: 'kecil' | 'sedang' | 'besar'
  /** Gambar lebih sederhana dan 30 gambar per detik, supaya baterainya awet. */
  hemat: boolean
  /** Tekstur, debu, dan awan. */
  halus: boolean
  getar: boolean
  /** Dunia dilihat dari punggung unta, bukan dari belakangnya. */
  tunggang: boolean
}
export const SETELAN: Setelan = { narator: 10, alam: 10, analog: layarSentuh, sisi: 'kiri', ukuran: 'sedang', hemat: false, halus: true, getar: true, tunggang: false }
const PILIHAN: { [K in keyof Setelan]?: Setelan[K][] } = { sisi: ['kiri', 'kanan'], ukuran: ['kecil', 'sedang', 'besar'] }
/** Simpanan yang rusak atau dari versi lain diganti nilai bawaan, satu per satu. */
export function setelanSah(simpan: unknown): Setelan {
  const s = (simpan ?? {}) as Record<string, unknown>
  return Object.fromEntries(Object.entries(SETELAN).map(([k, awal]) => {
    const n = s[k], boleh = PILIHAN[k as keyof Setelan] as unknown[] | undefined
    return [k, boleh ? (boleh.includes(n) ? n : awal) : typeof n !== typeof awal ? awal : typeof n === 'number' ? (n >= 0 && n <= 10 ? Math.round(n) : awal) : n]
  })) as Setelan
}
type Kemajuan = Partial<Record<NomorBab, number>>
type Toko = {
  mulai: boolean
  bab: NomorBab
  /** Jumlah pos yang sudah tuntas di tiap bab. */
  kemajuan: Kemajuan
  tingkat: Tingkat
  /** Kegiatan 3D yang sedang berlangsung. */
  kegiatan: JenisKegiatan | null
  maju: Maju | null
  /** Pos yang kegiatannya sudah dikerjakan, jadi bacaannya bisa dibuka lagi tanpa mengulang. */
  dikerjakan: number | null
  /** Kalimat narator yang sedang tampil sebagai teks. */
  teks: IdNarasi | null
  /** Nomor kalimat yang ditampilkan, kalau hanya sebagian dari kisahnya. */
  sebagian: number[] | null
  panel: Panel
  /** Kemajuan bab yang sedang dibuka. Pos dibuka berurutan, jadi satu angka cukup. */
  selesai: number
  /** Babak yang dunianya sedang tampil. */
  babak: number
  /** Pergantian babak: untanya berjalan pergi, lalu layarnya tertutup selama dunia berikutnya disiapkan. */
  pindah: 'berangkat' | 'tirai' | null
  dekat: boolean
  /** Yang sedang dilakukan unta pemain. */
  sikap: Sikap
  /** Untanya sedang duduk dulu sebelum kegiatan atau kisahnya dimulai. */
  bersiap: boolean
  /** Nomor orang di tepi jalan yang sekarang bisa disapa. */
  dekatWarga: number | null
  /** Percakapan yang sedang berlangsung. langkah: 0 = pemain memberi salam, 1 = dijawab, 2 = ia berbicara. */
  obrolan: { i: number; langkah: number } | null
  /** Yang sekarang bisa dilihat dari dekat, dan yang sedang dilihat. */
  dekatLihat: IdLihat | null
  melihat: IdLihat | null
  /** Barangnya sudah dimuat ke unta dan sedang diantar. */
  antar: boolean
  /** Pesan singgahannya sedang dibacakan, sebelum pemain berjalan ke kitabnya. */
  pesan: boolean
  suara: boolean
  /** Hari pertama pemain menanam kurma di Bab 4, misalnya "2026-12-30". Pohonnya tetap ada, dan lebih tinggi di hari-hari berikutnya. */
  tanam: string | null
  setelan: Setelan
  /** Gambar halusnya sedang dimatikan sendiri oleh gamenya, karena perangkatnya kewalahan. */
  kewalahan: boolean
  /** Diisi true kalau WebGL 2 tidak tersedia. Pos tetap bisa dibaca tanpa 3D. */
  tanpa3d: boolean
  masuk: (ulang?: boolean) => void
  /** Hanya dipanggil dari layar judul. */
  pilihBab: (bab: NomorBab) => void
  /** Kembali ke layar judul tanpa mengubah kemajuan. */
  keluar: () => void
  buka: (p: Panel) => void
  atur: (s: Partial<Setelan>) => void
  tuntas: () => void
  /** Dipanggil setelah layarnya tertutup: dunianya diganti dengan babak yang sesuai kemajuan. */
  gantiBabak: () => void
}
/** Umur 5–7 tahun mendengar kisahnya kalimat demi kalimat di dunia 3D. Yang lain membaca di panel. */
export const bercerita = (s: Pick<Toko, 'panel' | 'tingkat' | 'tanpa3d'>) => s.panel === 'baca' && s.tingkat === 'kecil' && !s.tanpa3d
/** Bab yang sedang dibuka. */
export const useBab = () => BAB[useToko((s) => s.bab)]
export const babKini = () => BAB[useToko.getState().bab]

const NAMA = 'jejak-sirah', NAMA_LAMA = 'jejak-sirah:bab3'
/** Simpanan dari masa ketika game baru berisi Bab 3. Pemain lama tetap melanjutkan Bab 3. */
function dariLama(isi: string | null) {
  try {
    const s = JSON.parse(isi ?? '').state
    return JSON.stringify({ state: { bab: s.selesai > 0 ? 3 : 1, kemajuan: { 3: s.selesai }, suara: s.suara, tingkat: s.tingkat }, version: 1 })
  } catch { return null }
}
/** Tanggal di perangkat pemain. */
export const tanggal = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
/** Sudah berapa hari sejak kurmanya ditanam. 0 = belum pernah, atau baru hari ini. */
export function umurPohon(tanam: string | null, kini = tanggal()) {
  const hari = tanam ? Math.round((Date.parse(kini) - Date.parse(tanam)) / 86_400_000) : 0
  return hari > 0 ? hari : 0
}
/**
 * Versi 2: di Bab 4, Isra, Mi'raj, dan shalat lima waktu menjadi tiga bacaan, jadi nomor bacaan sesudahnya bergeser dua.
 * Yang sudah pernah menanam kurma dianggap menanamnya hari ini, karena harinya dulu belum dicatat.
 */
export function pindahkan(simpan: unknown, versi: number, kini = tanggal()) {
  const s = (simpan ?? {}) as { kemajuan?: Record<number, unknown> }, n = Number(s.kemajuan?.[4])
  if (versi > 1 || !(n > 5)) return s
  return { ...s, kemajuan: { ...s.kemajuan, 4: n > 6 ? n + 2 : n }, tanam: kini }
}
const sah = (bab: NomorBab, n: unknown) => (Number.isInteger(n) ? Math.min(Math.max(n as number, 0), BAB[bab].pos.length) : 0)
const HENING = { panel: null, kegiatan: null, maju: null, dikerjakan: null, dekat: false, bersiap: false, dekatWarga: null, obrolan: null, dekatLihat: null, melihat: null, antar: false, pesan: false, pindah: null } as const

export const useToko = create<Toko>()(
  persist(
    (set) => ({
      mulai: false, bab: 1, kemajuan: {}, tingkat: 'kecil', kegiatan: null, maju: null, dikerjakan: null, teks: null, sebagian: null, panel: null, selesai: 0, babak: 0, pindah: null, dekat: false, sikap: { duduk: false, lari: false }, bersiap: false, dekatWarga: null, obrolan: null, dekatLihat: null, melihat: null, antar: false, pesan: false, suara: true, tanam: null, setelan: SETELAN, kewalahan: false, tanpa3d: false,
      masuk: (ulang) => set((s) => {
        const selesai = ulang ? 0 : s.selesai, babak = babakKe(s.bab, selesai)
        // Mengulang bab bisa memindahkan pemain ke babak pertama. Layarnya ditutup dulu selama dunianya diganti.
        const lewatTirai = !s.tanpa3d && babak !== s.babak
        return { ...HENING, mulai: true, selesai, kemajuan: { ...s.kemajuan, [s.bab]: selesai }, ...(lewatTirai ? { pindah: 'tirai' as const } : { babak }) }
      }),
      pilihBab: (bab) => set((s) => { const selesai = s.kemajuan[bab] ?? 0; return { ...HENING, mulai: false, teks: null, bab, selesai, babak: babakKe(bab, selesai) } }),
      keluar: () => set((s) => ({ ...HENING, mulai: false, teks: null, babak: babakKe(s.bab, s.selesai) })),
      gantiBabak: () => set((s) => ({ babak: babakKe(s.bab, s.selesai) })),
      buka: (panel) => set({ panel }),
      atur: (baru) => set((s) => ({ setelan: { ...s.setelan, ...baru } })),
      tuntas: () => set((s) => {
        const jumlah = BAB[s.bab].pos.length, selesai = Math.min(s.selesai + 1, jumlah), babak = babakKe(s.bab, selesai)
        return { ...(babak === s.babak ? {} : s.tanpa3d ? { babak } : { pindah: 'berangkat' as const }), selesai, kemajuan: { ...s.kemajuan, [s.bab]: selesai }, dekat: false, panel: selesai === jumlah ? 'tamat' : null }
      }),
    }),
    {
      name: NAMA,
      version: 2,
      migrate: (s, versi) => pindahkan(s, versi),
      storage: createJSONStorage(() => {
        const l = localStorage
        return { getItem: (k) => l.getItem(k) ?? dariLama(l.getItem(NAMA_LAMA)), setItem: (k, v) => l.setItem(k, v), removeItem: (k) => l.removeItem(k) }
      }),
      partialize: (s) => ({ bab: s.bab, kemajuan: s.kemajuan, suara: s.suara, tingkat: s.tingkat, tanam: s.tanam, setelan: s.setelan }),
      merge: (simpan, awal) => {
        const s = (simpan ?? {}) as Partial<Toko>, bab = DAFTAR_BAB.find((b) => b === s.bab) ?? 1
        const kemajuan = Object.fromEntries(DAFTAR_BAB.map((b) => [b, sah(b, s.kemajuan?.[b])])) as Kemajuan
        return { ...awal, bab, kemajuan, suara: s.suara !== false, tanam: /^\d{4}-\d\d-\d\d$/.test(s.tanam ?? '') ? s.tanam! : null, setelan: setelanSah(s.setelan), tingkat: umurTersedia().find((t) => t === s.tingkat) ?? 'kecil', selesai: kemajuan[bab] ?? 0, babak: babakKe(bab, kemajuan[bab] ?? 0) }
      },
    },
  ),
)
