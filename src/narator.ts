import { bangunkan, berbunyi, kerasnya, konteks, saluran } from './audio'
import { JEDA } from './data/jeda'
import { type IdNarasi, kalimat, ucapan } from './data/narasi'
import { SUARA_WARGA } from './data/warga'

/** Rekaman yang sudah ada di src/narasi. Vite mendaftarnya saat build, jadi berkas yang belum ada tidak diminta. */
const rekaman = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./narasi/*.mp3', { eager: true, query: '?url', import: 'default' })).map(([k, url]) => [k.replace(/^.*\/|\.mp3$/g, ''), url]),
)
/** Alamat semua rekaman. Dipakai untuk menyimpannya di perangkat. */
export const daftarRekaman = Object.values(rekaman)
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
/** Bab dan angka puluhan sebuah kalimat. Contoh id: 02-ayo-jalan (umum), 12-fajar-kisah (Bab 3, puluhan 1), b1-12-nasab-bantu (Bab 1, puluhan 1). */
const puluhan = (id: string) => { const [, b, n] = id.match(/^(?:b(\d+)-)?(\d)/) ?? []; return { bab: b, n: Number(n) } }
/**
 * Mengunduh lebih awal kalimat umum, lalu kalimat pos yang sedang dituju dan pos sesudahnya, supaya tidak terlambat di jaringan lambat.
 * Kalimat satu pos selalu sepuluhan dengan kisahnya. singgah = pos itu punya kegiatan di tempat singgah, yang kalimatnya bernomor 60 sampai 79.
 */
export function siapkanNarasi(bab: number, kisah: IdNarasi[], singgah = false) {
  const perlu = new Set([0, ...kisah.map((id) => puluhan(id).n), ...(singgah ? [6, 7] : [])])
  for (const [id, url] of Object.entries(rekaman)) {
    const { bab: b, n } = puluhan(id)
    if ((b ? +b === bab : bab === 3 || n === 0) && perlu.has(n)) void unduh(url).catch(() => {})
  }
}

let sumber: AudioBufferSourceNode | null = null
let bicara = false
let giliran = 0
let jeda = 0
/** Pemantau pergantian kalimat, dan waktu context ketika rekaman yang sedang diputar berada di detik nol. */
let detak = 0
let awal = 0
const catat = (apa: string) => { if (import.meta.env.MODE !== 'production') ((globalThis as { __suara?: string[] }).__suara ??= []).push(apa) }

/** Menghentikan narator. Lanjutan kalimat yang belum selesai ikut dibatalkan. */
export function diam() {
  giliran++
  clearTimeout(jeda)
  clearInterval(detak)
  bicara = false
  if (sumber) { sumber.onended = null; sumber.stop(); sumber.disconnect(); sumber = null }
  globalThis.speechSynthesis?.cancel()
}
/** Benar selama narator masih bicara, supaya petunjuk tidak memotong kalimatnya. */
export const sedangBicara = () => (bicara && berbunyi()) || !!globalThis.speechSynthesis?.speaking

/** Rekaman warga sekitar 2,5 dB lebih pelan dari narator. Dikeraskan saat diputar supaya setara, tetapi hanya sejauh puncaknya tidak pecah. */
function penguat(id: string, buffer: AudioBuffer) {
  if (!/^(0[6-9]|b\d-0[2-9])-/.test(id) && !SUARA_WARGA.has(id as IdNarasi)) return 1
  let puncak = 0
  for (const n of buffer.getChannelData(0)) puncak = Math.max(puncak, Math.abs(n))
  return Math.max(1, Math.min(1.33, 0.98 / puncak))
}
/** Memutar rekaman dari detik tertentu. Tanpa `sampai`, diputar sampai habis. */
async function putar(id: string, usai: () => void, gagal = usai, dari = 0, sampai?: number) {
  const ini = giliran, c = konteks()
  bicara = true
  bangunkan()
  try {
    // decodeAudioData mengosongkan data yang diterimanya, jadi yang diberikan salinannya.
    const buffer = await c.decodeAudioData((await unduh(rekaman[id])).slice(0))
    if (ini !== giliran) return
    const s = (sumber = new AudioBufferSourceNode(c, { buffer }))
    s.onended = () => { if (ini !== giliran) return; bicara = false; sumber = null; catat('selesai ' + id); usai() }
    const kuat = penguat(id, buffer)
    if (kuat === 1) s.connect(saluran('narator'))
    else s.connect(new GainNode(c, { gain: kuat })).connect(saluran('narator'))
    // Kalau suara belum diizinkan, kalimat ini menunggu di awal dan berbunyi begitu layar disentuh.
    s.start(0, dari, (sampai ?? buffer.duration) - dari)
    awal = c.currentTime - dari
    catat((c.state === 'running' ? 'mulai ' : 'antre ') + id)
  } catch (e) {
    if (ini !== giliran) return
    console.warn('Rekaman tidak bisa diputar:', id, e)
    bicara = false
    gagal()
  }
}
/** Kira-kira selama waktu membaca teksnya, dalam milidetik. Uji otomatis mempercepatnya lewat `__lajuBaca`. */
const lamaBaca = (teks: string) => (1500 + teks.length * 60) / ((import.meta.env.MODE !== 'production' && (globalThis as { __lajuBaca?: number }).__lajuBaca) || 1)
/** Membacakan teks tanpa rekaman: dengan suara bahasa Indonesia milik perangkat, atau hanya menunggu selama waktu membacanya. */
function bacakan(teks: string, bersuara: boolean, lalu?: (terdengar: boolean) => void) {
  const ini = giliran, usai = (terdengar: boolean) => { if (ini === giliran) { clearTimeout(jeda); lalu?.(terdengar) } }
  // Hanya suara yang terpasang di perangkat, supaya teksnya tidak dikirim ke server lain.
  const suara = bersuara && globalThis.speechSynthesis?.getVoices().find((v) => v.localService && /^(id|in)\b/i.test(v.lang.replace('_', '-')))
  if (!suara) { if (lalu) jeda = window.setTimeout(() => usai(false), lamaBaca(teks)); return }
  const u = new SpeechSynthesisUtterance(teks)
  u.voice = suara
  u.lang = 'id-ID'
  u.rate = 0.92
  u.volume = kerasnya('narator')
  u.onend = () => usai(true)
  speechSynthesis.speak(u)
}
/**
 * Memutar rekaman. Kalau belum ada, dibacakan suara bahasa Indonesia milik perangkat. lalu(false) = kalimatnya tidak terdengar.
 * `sebagian` = nomor kalimat yang berurutan, kalau tidak seluruh kisahnya dibacakan.
 */
export function ucapkan(id: IdNarasi, bersuara = true, lalu?: (terdengar: boolean) => void, sebagian?: number[] | null) {
  diam()
  const ini = giliran, teks = ucapan(id, sebagian), batas = JEDA[id]
  if (!bersuara || !rekaman[id] || (sebagian && !batas)) return bacakan(teks, bersuara, lalu)
  const usai = (terdengar: boolean) => { if (ini === giliran) { clearTimeout(jeda); lalu?.(terdengar) } }
  // Kalau suara tetap tidak diizinkan, permainan tidak boleh ikut tertahan.
  if (lalu) jeda = window.setTimeout(() => { if (!berbunyi()) usai(false) }, lamaBaca(teks))
  void putar(id, () => usai(true), () => { if (ini === giliran) { clearTimeout(jeda); bacakan(teks, false, lalu) } }, sebagian?.[0] ? batas![sebagian[0] - 1] : 0, sebagian ? batas![sebagian[sebagian.length - 1]] : undefined)
}
/** Menceritakan kisah mulai dari kalimat tertentu. `pindah` dipanggil setiap kali kalimatnya berganti, seirama dengan suaranya. */
export function ceritakan(id: IdNarasi, mulai: number, bersuara: boolean, pindah: (i: number) => void, usai: () => void) {
  diam()
  const ini = giliran, semua = kalimat(id), batas = JEDA[id]
  let kini = mulai
  pindah(kini)
  /** Tanpa rekaman, kalimatnya dibacakan satu per satu. */
  const satuSatu = (suara: boolean) => bacakan(semua[kini].replaceAll('ﷺ', "shallallahu 'alaihi wa sallam"), suara, () => {
    if (++kini >= semua.length) return usai()
    pindah(kini)
    satuSatu(suara)
  })
  if (!bersuara || !rekaman[id] || !batas) return satuSatu(bersuara)
  detak = window.setInterval(() => {
    if (!sumber || !berbunyi()) return
    const t = konteks().currentTime - awal, n = batas.filter((x) => x <= t).length
    if (n > kini) pindah((kini = n))
  }, 80)
  const tanpaSuara = () => { if (ini === giliran) { diam(); satuSatu(false) } }
  jeda = window.setTimeout(() => {
    if (!berbunyi()) return tanpaSuara()
    // Tombol lanjut menunggu kisahnya habis. Kalau rekamannya tidak kunjung terunduh, kisahnya diteruskan sebagai teks supaya anak tidak tertahan.
    if (!sumber) jeda = window.setTimeout(() => { if (!sumber) tanpaSuara() }, 9000)
  }, lamaBaca(semua[kini]))
  void putar(id, () => { clearInterval(detak); clearTimeout(jeda); usai() }, tanpaSuara, mulai ? batas[mulai - 1] : 0)
}
export const putarAyat = (surah: string) => { if (bacaanAyat(surah)) { diam(); void putar(`ayat-${surah}`, () => {}) } }
// Daftar suara di sebagian browser baru terisi setelah diminta sekali.
globalThis.speechSynthesis?.getVoices()
