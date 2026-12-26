import { bangunkan, berbunyi, konteks } from './audio'
import { type IdNarasi, ucapan } from './data/narasi'

/** Rekaman yang sudah ada di src/narasi. Vite mendaftarnya saat build, jadi berkas yang belum ada tidak diminta. */
const rekaman = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./narasi/*.mp3', { eager: true, query: '?url', import: 'default' })).map(([k, url]) => [k.replace(/^.*\/|\.mp3$/g, ''), url]),
)
/** Bacaan ayat hanya diputar kalau ada rekaman orang asli. Suara buatan mesin tidak dipakai untuk Al-Qur'an. */
export const bacaanAyat = (surah: string): string | undefined => rekaman[`ayat-${surah}`]

/** Berkas yang sudah diunduh, masih dalam bentuk MP3 supaya hemat memori. */
const unduhan = new Map<string, Promise<ArrayBuffer>>()
function unduh(url: string) {
  let d = unduhan.get(url)
  if (!d) {
    d = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.arrayBuffer() })
    unduhan.set(url, d)
    // Unduhan yang gagal dilupakan, supaya dicoba lagi saat kalimatnya dibutuhkan.
    d.catch(() => unduhan.delete(url))
  }
  return d
}
/** Mengunduh lebih awal kalimat umum dan kalimat pos ke-n sebuah bab, supaya tidak terlambat di jaringan lambat. */
export function siapkanNarasi(bab: number, n: number) {
  for (const [id, url] of Object.entries(rekaman)) {
    // Contoh id: 02-ayo-jalan (umum), 12-fajar-kisah (Bab 3, pos 1), b1-12-nasab-bantu (Bab 1, pos 1).
    const [, b, pos] = id.match(/^(?:b(\d+)-)?(\d)/) ?? [], milik = b ? +b === bab : bab === 3 || pos === '0'
    if (milik && [0, n + 1, n + 2].includes(Number(pos))) void unduh(url).catch(() => {})
  }
}

let sumber: AudioBufferSourceNode | null = null
let bicara = false
let giliran = 0
let jeda = 0
const catat = (apa: string) => { if (import.meta.env.MODE !== 'production') ((globalThis as { __suara?: string[] }).__suara ??= []).push(apa) }

/** Menghentikan narator. Lanjutan kalimat yang belum selesai ikut dibatalkan. */
export function diam() {
  giliran++
  clearTimeout(jeda)
  bicara = false
  if (sumber) { sumber.onended = null; sumber.stop(); sumber.disconnect(); sumber = null }
  globalThis.speechSynthesis?.cancel()
}
/** Benar selama narator masih bicara, supaya petunjuk tidak memotong kalimatnya. */
export const sedangBicara = () => (bicara && berbunyi()) || !!globalThis.speechSynthesis?.speaking

async function putar(id: string, usai: () => void, gagal = usai) {
  const ini = giliran, c = konteks()
  bicara = true
  bangunkan()
  try {
    // decodeAudioData mengosongkan data yang diterimanya, jadi yang diberikan salinannya.
    const buffer = await c.decodeAudioData((await unduh(rekaman[id])).slice(0))
    if (ini !== giliran) return
    const s = (sumber = new AudioBufferSourceNode(c, { buffer }))
    s.onended = () => { if (ini !== giliran) return; bicara = false; sumber = null; catat('selesai ' + id); usai() }
    s.connect(c.destination)
    // Kalau suara belum diizinkan, kalimat ini menunggu di awal dan berbunyi begitu layar disentuh.
    s.start()
    catat((c.state === 'running' ? 'mulai ' : 'antre ') + id)
  } catch (e) {
    if (ini !== giliran) return
    console.warn('Rekaman tidak bisa diputar:', id, e)
    bicara = false
    gagal()
  }
}
/** Memutar rekaman. Kalau belum ada, dibacakan suara bahasa Indonesia milik perangkat. lalu(false) = kalimatnya tidak terdengar. */
export function ucapkan(id: IdNarasi, bersuara = true, lalu?: (terdengar: boolean) => void) {
  diam()
  const ini = giliran, usai = (terdengar: boolean) => { if (ini === giliran) { clearTimeout(jeda); lalu?.(terdengar) } }
  // Tanpa suara, lanjutannya menunggu kira-kira selama waktu membaca teksnya.
  const baca = () => { if (ini === giliran && lalu) jeda = window.setTimeout(() => usai(false), 1500 + ucapan(id).length * 60) }
  if (!bersuara) return baca()
  if (rekaman[id]) {
    // Kalau suara tetap tidak diizinkan, permainan tidak boleh ikut tertahan.
    if (lalu) jeda = window.setTimeout(() => { if (!berbunyi()) usai(false) }, 1500 + ucapan(id).length * 60)
    return void putar(id, () => usai(true), baca)
  }
  // Hanya suara yang terpasang di perangkat, supaya teksnya tidak dikirim ke server lain.
  const suara = globalThis.speechSynthesis?.getVoices().find((v) => v.localService && /^(id|in)\b/i.test(v.lang.replace('_', '-')))
  if (!suara) return baca()
  const u = new SpeechSynthesisUtterance(ucapan(id))
  u.voice = suara
  u.lang = 'id-ID'
  u.rate = 0.92
  u.onend = () => usai(true)
  speechSynthesis.speak(u)
}
export const putarAyat = (surah: string) => { if (bacaanAyat(surah)) { diam(); void putar(`ayat-${surah}`, () => {}) } }
// Daftar suara di sebagian browser baru terisi setelah diminta sekali.
globalThis.speechSynthesis?.getVoices()
