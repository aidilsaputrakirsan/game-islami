import { useSyncExternalStore } from 'react'
import { daftarRekaman } from './narator'

/** Nama ini juga dipakai di scripts/sw.js. */
const SUARA = 'jejak-sirah:suara'
type Ajakan = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
type Keadaan = {
  /** Game dibuka dari ikonnya, bukan dari tab browser. */
  terpasang: boolean
  /** Browser mengizinkan game menampilkan tombol pasangnya sendiri. */
  bisaPasang: boolean
  /** Baru saja dipasang, tetapi halamannya masih di tab browser. */
  baruDipasang: boolean
  /** Game sudah tersimpan, jadi tetap terbuka tanpa internet. */
  luring: boolean
  /** Rekaman narator yang sudah tersimpan. */
  suara: number
  mengunduh: boolean
  gagal: boolean
}
// Dibaca sekali di awal, karena mode layar penuh dari tombol di game juga terbaca sebagai "fullscreen".
const terpasang = (navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
/**
 * Di Chrome dan Edge untuk laptop, game bisa meminta dipasang kapan saja lewat navigator.install.
 * Chrome di Android belum punya itu, dan baru mengirim beforeinstallprompt setelah halamannya diketuk dan dibuka sekitar 30 detik.
 */
const bisaMeminta = 'install' in navigator
let kini: Keadaan = { terpasang, bisaPasang: bisaMeminta && !terpasang, baruDipasang: false, luring: false, suara: 0, mengunduh: false, gagal: false }
const pendengar = new Set<() => void>()
const ubah = (k: Partial<Keadaan>) => { kini = { ...kini, ...k }; pendengar.forEach((f) => f()) }
export const usePwa = () => useSyncExternalStore((f) => { pendengar.add(f); return () => pendengar.delete(f) }, () => kini)

export const JUMLAH_SUARA = daftarRekaman.length
/** iPhone dan iPad tidak punya tombol pasang. Pemain menambahkannya sendiri lewat menu Bagikan. */
export const lewatBagikan = 'standalone' in navigator
export const bisaLuring = 'serviceWorker' in navigator && 'caches' in globalThis

/** Benar kalau tautannya diakhiri `?pasang`, dan gamenya memang belum dipasang. */
export const mintaPasang = !terpasang && new URLSearchParams(location.search).has('pasang')

let ajakan: Ajakan | null = null
/** Harus dipanggil dari ketukan pemain. Browser menolak pemasangan yang muncul sendiri. */
export async function pasang() {
  const a = ajakan
  if (a) {
    // Satu ajakan hanya bisa dipakai sekali.
    ajakan = null
    ubah({ bisaPasang: bisaMeminta })
    return a.prompt()
  }
  try { await (navigator as { install?: () => Promise<unknown> }).install?.() } catch (e) {
    // AbortError berarti pemain memilih batal, jadi tombolnya tetap ada. Selain itu, pemain diberi langkah-langkahnya.
    if ((e as Error).name !== 'AbortError') { console.info('Tidak bisa dipasang dari sini:', e); ubah({ bisaPasang: false }) }
  }
}

const alamat = daftarRekaman.map((u) => new URL(u, document.baseURI).href)
const tersimpan = async () => new Set((await (await caches.open(SUARA)).keys()).map((r) => r.url))
/** Menyimpan semua rekaman narator, supaya kisahnya tetap bersuara tanpa internet. */
export async function simpanSuara() {
  if (!bisaLuring || kini.mengunduh) return
  ubah({ mengunduh: true, gagal: false })
  try {
    const c = await caches.open(SUARA), ada = await tersimpan(), sisa = alamat.filter((u) => !ada.has(u))
    ubah({ suara: alamat.length - sisa.length })
    await Promise.all([1, 2, 3, 4].map(async () => {
      for (let u; (u = sisa.shift()); ) {
        const r = await fetch(u)
        if (!r.ok) throw new Error(`${r.status} ${u}`)
        await c.put(u, r)
        ubah({ suara: kini.suara + 1 })
      }
    }))
  } catch (e) {
    console.info('Rekaman belum tersimpan semua:', e)
    ubah({ gagal: true })
  }
  ubah({ mengunduh: false })
}

/** Dipanggil sekali saat game dibuka. */
export function siapkanPwa() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ajakan = e as Ajakan; ubah({ bisaPasang: true }) })
  addEventListener('appinstalled', () => { ajakan = null; ubah({ bisaPasang: false, baruDipasang: true }); void simpanSuara() })
  if (!import.meta.env.PROD || !bisaLuring) return
  const daftar = async () => {
    try {
      // Cloudflare menyimpan sw.js sampai 4 jam. Tanpa nomor versi, pemain bisa menerima daftar berkas lama yang sudah tidak ada di server.
      await navigator.serviceWorker.register(`./sw.js?v=${document.documentElement.dataset.versi}`)
      await navigator.serviceWorker.ready
      const ada = await tersimpan()
      ubah({ luring: true, suara: alamat.filter((u) => ada.has(u)).length })
      if (!terpasang) return
      // Yang memasang game berarti ingin memainkannya di mana saja, jadi suaranya langsung disimpan, kecuali pemain sedang menghemat kuota.
      void navigator.storage?.persist?.()
      if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) setTimeout(() => void simpanSuara(), 6000)
    } catch (e) { console.info('Mode tanpa internet tidak tersedia:', e) }
  }
  if (document.readyState === 'complete') void daftar()
  else addEventListener('load', () => void daftar(), { once: true })
}
