import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bab3 } from '../src/data/bab3'
import { type IdNarasi, NARASI, ucapan } from '../src/data/narasi'
import { KEMAH, letakPos, terdekat } from '../src/dunia/medan'

const kunci = Object.keys(NARASI) as IdNarasi[]
describe('narasi', () => {
  it('naskah untuk pengisi suara sama dengan teks di game', () => {
    const naskah = readFileSync(new URL('../docs/naskah-narator.md', import.meta.url), 'utf8')
    for (const k of kunci) expect(naskah).toContain(`| \`${k}.mp3\` | ${ucapan(k)} |`)
  })
  it('nama berkas rekaman dikenali game', () => {
    const berkas = readdirSync(new URL('../src/narasi', import.meta.url)).filter((f) => !f.startsWith('.'))
    const sah = [...kunci, 'ayat-quran-96', 'ayat-quran-74'].map((k) => `${k}.mp3`)
    expect(berkas.filter((f) => !sah.includes(f))).toEqual([])
  })
  it('nama Rasulullah selalu diikuti shalawat', () => {
    for (const k of kunci) expect(NARASI[k].replaceAll('Rasulullah ﷺ', ''), k).not.toContain('Rasulullah')
  })
  it('kalimat ajakan cukup pendek untuk anak lima tahun', () => {
    for (const k of kunci) if (!/kisah|mulai|tamat|50-/.test(k)) expect(NARASI[k].split(' ').length, k).toBeLessThanOrEqual(18)
  })
})
describe('letak kegiatan', () => {
  it('rehal tidak berdesakan dan tidak berada di dalam perkemahan', () => {
    letakPos.forEach((p, i) => {
      expect(Math.hypot(p.x - KEMAH.x, p.z - KEMAH.z), bab3.pos[i].judul).toBeGreaterThan(KEMAH.jari + 1)
      for (const q of letakPos.slice(i + 1)) expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(5)
    })
  })
  it('perkemahan menyisakan jalan untuk unta', () => {
    const n = terdekat(KEMAH.x, KEMAH.z)
    expect(n.lebar * 2 - (n.lebar - KEMAH.sisi + KEMAH.jari * 2)).toBeGreaterThan(4)
  })
})
