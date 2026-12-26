/**
 * Satu AudioContext untuk narator, angin, dan ketukan.
 * iPhone hanya mengizinkan suara yang dibuka lewat sentuhan. Dulu tiap kalimat memakai elemen audio baru,
 * jadi kalimat yang muncul karena unta sampai, bukan karena sentuhan, bisa ditolak. Context cukup dibuka sekali.
 */
let ctx: AudioContext | undefined

export function konteks(): AudioContext {
  if (ctx) return ctx
  // Di iPhone, tanpa ini suara ikut mati saat tombol senyap menyala, padahal game ini bergantung pada narator.
  const sesi = (navigator as { audioSession?: { type: string } }).audioSession
  if (sesi) sesi.type = 'playback'
  const c = (ctx = new AudioContext())
  // Telepon masuk, layar terkunci, atau pindah aplikasi bisa mematikan suara. Sentuhan berikutnya menyalakannya lagi.
  for (const j of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(j, bangunkan, { capture: true, passive: true })
  addEventListener('pageshow', bangunkan)
  // Saat halaman ditinggalkan, suara berhenti di tempat, lalu dilanjutkan saat pemain kembali.
  document.addEventListener('visibilitychange', () => { if (document.hidden) void c.suspend().catch(() => {}); else bangunkan() })
  return c
}
/** Dipanggil dari sentuhan pemain. Aman dipanggil berkali-kali. */
export function bangunkan() {
  const c = konteks()
  if (c.state !== 'running' && !document.hidden) c.resume().catch(() => {})
}
/** Benar kalau suara sungguh keluar, bukan sekadar mengantre. */
export const berbunyi = () => ctx?.state === 'running'
