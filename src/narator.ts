import { type IdNarasi, ucapan } from './data/narasi'

/** Rekaman yang sudah ada di src/narasi. Vite mendaftarnya saat build, jadi berkas yang belum ada tidak diminta. */
const rekaman = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./narasi/*.mp3', { eager: true, query: '?url', import: 'default' })).map(([k, url]) => [k.replace(/^.*\/|\.mp3$/g, ''), url]),
)
/** Bacaan ayat hanya diputar kalau ada rekaman orang asli. Suara buatan mesin tidak dipakai untuk Al-Qur'an. */
export const bacaanAyat = (surah: string): string | undefined => rekaman[`ayat-${surah}`]

let audio: HTMLAudioElement | null = null
let giliran = 0
let jeda = 0
/** Menghentikan narator. Lanjutan kalimat yang belum selesai ikut dibatalkan. */
export function diam() {
  giliran++
  clearTimeout(jeda)
  audio?.pause()
  audio = null
  globalThis.speechSynthesis?.cancel()
}
/** Benar selama narator masih bicara, supaya petunjuk tidak memotong kalimatnya. */
export const sedangBicara = () => (!!audio && !audio.paused && !audio.ended) || !!globalThis.speechSynthesis?.speaking
function putar(url: string, usai: () => void, gagal = usai) {
  audio = new Audio(url)
  // Browser boleh menolak suara sebelum pemain menyentuh layar. Teksnya tetap tampil.
  audio.onended = usai
  audio.play().catch(gagal)
}
/** Memutar rekaman. Kalau belum ada, dibacakan suara bahasa Indonesia milik perangkat. */
export function ucapkan(id: IdNarasi, bersuara = true, lalu?: () => void) {
  diam()
  const ini = giliran, usai = () => { if (ini === giliran) lalu?.() }
  // Tanpa suara, lanjutannya menunggu kira-kira selama waktu membaca teksnya.
  const baca = () => { if (ini === giliran && lalu) jeda = window.setTimeout(usai, 1500 + ucapan(id).length * 60) }
  if (!bersuara) return baca()
  if (rekaman[id]) return putar(rekaman[id], usai, baca)
  // Hanya suara yang terpasang di perangkat, supaya teksnya tidak dikirim ke server lain.
  const suara = globalThis.speechSynthesis?.getVoices().find((v) => v.localService && /^(id|in)\b/i.test(v.lang.replace('_', '-')))
  if (!suara) return baca()
  const u = new SpeechSynthesisUtterance(ucapan(id))
  u.voice = suara
  u.lang = 'id-ID'
  u.rate = 0.92
  u.onend = usai
  speechSynthesis.speak(u)
}
export const putarAyat = (surah: string) => { const url = bacaanAyat(surah); if (url) { diam(); putar(url, () => {}) } }
// Daftar suara di sebagian browser baru terisi setelah diminta sekali.
globalThis.speechSynthesis?.getVoices()
