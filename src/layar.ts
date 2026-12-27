import { useSyncExternalStore } from 'react'

/** iPhone tidak menyediakan layar penuh untuk halaman web, di Safari maupun Chrome. iPad, Android, dan laptop bisa. */
export const bisaPenuh = !!document.fullscreenEnabled
export const layarSentuh = matchMedia('(pointer: coarse)').matches
const arah = screen.orientation as (ScreenOrientation & { lock?: (a: 'landscape') => Promise<void> }) | undefined
/** Mengunci layar rebah hanya ada di browser Android, dan hanya selama layar penuh. */
export const bisaKunciRebah = bisaPenuh && layarSentuh && typeof arah?.lock === 'function'

/** Laptop berlayar sentuh juga boleh memakai analog, tetapi tidak menyala sendiri. */
export const bisaDisentuh = layarSentuh || navigator.maxTouchPoints > 0
/** iPhone tidak mengizinkan halaman web menggetarkan HP. */
export const bisaGetar = layarSentuh && 'vibrate' in navigator
let bergetar = true
export const aturGetar = (ya: boolean) => { bergetar = ya }
/** Browser menolak getaran sebelum layar pernah disentuh, jadi tidak perlu dicoba. */
export function getar(pola: number | number[]) { if (bergetar && bisaGetar && navigator.userActivation?.hasBeenActive) navigator.vibrate(pola) }

/** Harus dipanggil dari sentuhan pemain. Kalau browser menolak, game tetap jalan di tampilan biasa. */
export async function layarPenuh(ya: boolean) {
  try {
    if (!ya) { if (document.fullscreenElement) await document.exitFullscreen(); return }
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    if (bisaKunciRebah) await arah!.lock!('landscape')
  } catch (e) { console.info('Layar penuh tidak tersedia:', e) }
}

const tegak = matchMedia('(orientation: portrait)')
const ikuti = (ubah: () => void) => {
  tegak.addEventListener('change', ubah)
  document.addEventListener('fullscreenchange', ubah)
  return () => { tegak.removeEventListener('change', ubah); document.removeEventListener('fullscreenchange', ubah) }
}
export const useTegak = () => useSyncExternalStore(ikuti, () => tegak.matches)
export const usePenuh = () => useSyncExternalStore(ikuti, () => !!document.fullscreenElement)

/** Mencegah tampilan tersangkut dalam keadaan membesar atau tergeser. */
export function jagaLayar() {
  // Cubitan dua jari di Safari. Browser lain sudah ditahan oleh touch-action di gaya.css.
  document.addEventListener('gesturestart', (e) => e.preventDefault())
  // Setelah layar diputar, Safari kadang meninggalkan halaman dalam keadaan tergulir.
  const luruskan = () => { if (scrollX || scrollY) scrollTo(0, 0) }
  for (const j of ['resize', 'orientationchange']) addEventListener(j, () => { luruskan(); setTimeout(luruskan, 350) })
}
