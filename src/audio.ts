/**
 * Satu AudioContext untuk narator, angin, dan ketukan.
 * iPhone hanya mengizinkan suara yang dibuka lewat sentuhan. Dulu tiap kalimat memakai elemen audio baru,
 * jadi kalimat yang muncul karena unta sampai, bukan karena sentuhan, bisa ditolak. Context cukup dibuka sekali.
 */
let ctx: AudioContext | undefined
/** Narator dan suara alam punya pengatur volume sendiri-sendiri. */
export type Saluran = 'narator' | 'alam'
const keras: Record<Saluran, number> = { narator: 1, alam: 1 }
const pintu: Partial<Record<Saluran, GainNode>> = {}
export function saluran(n: Saluran): GainNode {
  const c = konteks()
  if (!pintu[n]) { pintu[n] = new GainNode(c, { gain: keras[n] }); pintu[n].connect(c.destination) }
  return pintu[n]
}
/** nilai = 0 sampai 10. Dikuadratkan, karena telinga mendengar perubahan yang kecil lebih jelas di suara pelan. */
export function aturKeras(n: Saluran, nilai: number) {
  keras[n] = (nilai / 10) ** 2
  if (ctx) pintu[n]?.gain.setTargetAtTime(keras[n], ctx.currentTime, 0.05)
}
export const kerasnya = (n: Saluran) => keras[n]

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
