import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BAB } from '../src/data/bab'
import { ayatMenurutKunci } from '../src/data/ayat'
import { INFO_SUMBER } from '../src/data/infoSumber'
import { Bab } from '../src/data/skema'

const berkas = (n: string) => new URL(`../data/sumber/${n}.json`, import.meta.url)
const baca = (n: string) => JSON.parse(readFileSync(berkas(n), 'utf8'))
// NFC menyamakan urutan kode syaddah dan harakat. Huruf dan harakatnya sendiri tetap wajib sama.
const rapi = (t: string) => t.normalize('NFC').replace(/[⦗(]\d+[⦘)]/g, '').replace(/\s+/g, ' ').trim()
const tanpaHarakat = (t: string) => rapi(t).replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, '')

for (const bab of Object.values(BAB)) describe(`isi Bab ${bab.nomor}`, () => {
  it('sesuai skema, dan setiap pos punya rujukan', () => expect(() => Bab.parse(bab)).not.toThrow())
  it('nama beliau ﷺ baru muncul di pos yang haditsnya tentang kelahiran, atau sejak awal bab', () => {
    if (bab.namaDari === undefined) return
    const p = bab.pos[bab.namaDari]
    expect(p.kegiatan, 'kegiatan lentera yang memunculkan tulisannya').toBe('lentera')
    expect(p.kutipan.arab).toContain('وُلِدْتُ')
  })
  it('id pos tidak ada yang sama', () => expect(new Set(bab.pos.map((p) => p.id)).size).toBe(bab.pos.length))

  for (const p of bab.pos) {
    describe(p.judul, () => {
      it('kutipan hadits sama persis dengan edisi cetak, termasuk harakat', () => {
        expect(rapi(baca(p.kutipan.rujukan.sumber).teks)).toContain(rapi(p.kutipan.arab))
      })
      it('hadits utamanya dari Shahih al-Bukhari atau Shahih Muslim', () => {
        expect(p.kutipan.rujukan.sumber).toMatch(/^(bukhari|muslim)-\d+$/)
      })
      it('terjemahan sama persis dengan penerbitnya, dan haditsnya shahih', () => {
        const s = baca(p.terjemah.sumber)
        expect(rapi(s.teks)).toContain(rapi(p.terjemah.teks))
        // HadeethEnc menilai derajat tiap hadits. Islam Q&A tidak, jadi artikelnya harus mengutip hadits Bukhari atau Muslim yang sama.
        if (p.terjemah.sumber.startsWith('hadeethenc')) expect(s.derajat.toLowerCase()).toContain('sahih')
        else expect(s.takhrij).toBe(p.kutipan.rujukan.label)
      })
      for (const k of [p.terkait, ...(p.ulama ?? [])]) {
        if (k) it(`kutipan ${k.rujukan.label} ada di sumbernya`, () => {
          expect(tanpaHarakat(baca(k.rujukan.sumber).teks)).toContain(tanpaHarakat(k.arab))
        })
      }
      it('nomor pada label cocok dengan berkas sumber dan halamannya tercatat', () => {
        for (const r of [p.kutipan.rujukan, p.terkait?.rujukan, ...(p.ulama ?? []).map((k) => k.rujukan)]) {
          if (!r) continue
          expect(existsSync(berkas(r.sumber))).toBe(true)
          const no = r.label.match(/(\d+)$/)?.[1]
          if (no) expect(r.sumber.endsWith('-' + no)).toBe(true)
          const s = baca(r.sumber)
          expect(INFO_SUMBER[r.sumber]).toEqual({ juz: s.juz, halaman: s.halaman, url: s.url, edisi: s.edisi })
        }
      })
      it('jawaban tantangan sah', () => {
        const t = p.tantangan
        if (t.jenis === 'pilih') {
          expect(t.benar.every((b) => b < t.opsi.length)).toBe(true)
          expect(t.benar.length).toBeLessThan(t.opsi.length)
        } else {
          expect(new Set(t.urutan).size).toBe(t.urutan.length)
          if (t.arab) expect(t.urutan.every((k) => ayatMenurutKunci.has(k))).toBe(true)
        }
      })
    })
  }
})
