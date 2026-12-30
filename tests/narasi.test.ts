import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AYAT } from '../src/data/ayat'
import { type IdNarasi, kalimat, NARASI, ucapan } from '../src/data/narasi'

const kunci = Object.keys(NARASI) as IdNarasi[]
/** Pesan Bab 4 yang dibacakan setelah kegiatannya selesai. Isinya hadits, jadi tidak bisa sependek ajakan. */
const PESAN: IdNarasi[] = ['b4-15-jujur', 'b4-67-tanam-sedekah', 'b4-77-malam-pesan', 'b4-88-waktu-pesan']
describe('narasi', () => {
  it('naskah untuk pengisi suara sama dengan teks di game', () => {
    const naskah = ['naskah-narator', 'naskah-narator-bab-1', 'naskah-narator-bab-1-tambahan', 'naskah-narator-bab-2', 'naskah-narator-bab-2-tambahan', 'naskah-narator-bab-3-tambahan', 'naskah-narator-bab-4', 'naskah-narator-bab-4-tambahan', 'naskah-narator-bab-5', 'naskah-narator-warga', 'naskah-narator-warga-kegiatan'].map((n) => readFileSync(new URL(`../docs/${n}.md`, import.meta.url), 'utf8')).join('\n')
    for (const k of kunci) expect(naskah).toContain(`| \`${k}.mp3\` | ${ucapan(k)} |`)
  })
  it('nama berkas rekaman dikenali game', () => {
    const berkas = readdirSync(new URL('../src/narasi', import.meta.url)).filter((f) => !f.startsWith('.'))
    const sah = [...kunci, ...Object.keys(AYAT).map((a) => `ayat-${a}`)].map((k) => `${k}.mp3`)
    expect(berkas.filter((f) => !sah.includes(f))).toEqual([])
  })
  it('nama Rasulullah selalu diikuti shalawat', () => {
    for (const k of kunci) expect(NARASI[k].replaceAll('Rasulullah ﷺ', ''), k).not.toContain('Rasulullah')
  })
  it('kalimat ajakan cukup pendek untuk anak lima tahun', () => {
    for (const k of kunci) if (!PESAN.includes(k) && !/kisah|mulai|tamat|50-|^(b[245]-)?9/.test(k)) expect(NARASI[k].split(' ').length, k).toBeLessThanOrEqual(18)
  })
  it('pesan setelah kegiatan boleh lebih panjang, tetapi tetap singkat dan menyebut dari siapa ajarannya', () => {
    for (const k of PESAN) {
      expect(NARASI[k].split(' ').length, k).toBeLessThanOrEqual(32)
      for (const x of kalimat(k)) expect(x.split(' ').length, x).toBeLessThanOrEqual(22)
      expect(NARASI[k], k).toContain('Rasulullah ﷺ meng')
    }
  })
})
