import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BAB, BAB_NANTI, DAFTAR_BAB } from '../src/data/bab'
import { ayatMenurutKunci } from '../src/data/ayat'
import { INFO_SUMBER } from '../src/data/infoSumber'
import { JEDA } from '../src/data/jeda'
import { kalimat, NARASI } from '../src/data/narasi'
import { DASAR_UCAPAN, DI_JALAN } from '../src/data/perjalanan'
import { Bab } from '../src/data/skema'

const berkas = (n: string) => new URL(`../data/sumber/${n}.json`, import.meta.url)
const baca = (n: string) => JSON.parse(readFileSync(berkas(n), 'utf8'))
// NFC menyamakan urutan kode syaddah dan harakat. Huruf dan harakatnya sendiri tetap wajib sama.
const rapi = (t: string) => t.normalize('NFC').replace(/[⦗(][\d٠-٩]+[⦘)]/g, '').replace(/\s+/g, ' ').trim()
/** Satu nomor di edisi cetaknya bisa memuat beberapa riwayat di halaman yang berbeda. Berkasnya dibedakan dengan awalan, misalnya isra-muslim-162. */
const SHAHIHAIN = /^([a-z]+-)?(bukhari|muslim)-\d+$/
const tanpaHarakat = (t: string) => rapi(t).replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, '')

it('daftar bab lengkap dari 1 sampai 9, dan judul bab yang belum dibuat sama dengan risetnya', () => {
  expect([...DAFTAR_BAB, ...BAB_NANTI.map((b) => b.nomor)]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
  const riset = readFileSync(new URL('../docs/riset-sirah-tahap-1.md', import.meta.url), 'utf8')
  for (const b of BAB_NANTI) expect(riset).toContain(`\n### Bab ${b.nomor}. ${b.judul}\n`)
})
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
        expect(p.kutipan.rujukan.sumber).toMatch(SHAHIHAIN)
      })
      it('terjemahan sama persis dengan penerbitnya, dan haditsnya shahih', () => {
        const s = baca(p.terjemah.sumber)
        expect(rapi(s.teks)).toContain(rapi(p.terjemah.teks))
        // HadeethEnc menilai derajat tiap hadits. Yang lain tidak, jadi halamannya harus memuat hadits Bukhari atau Muslim yang sama.
        if (p.terjemah.sumber.startsWith('hadeethenc')) expect(s.derajat.toLowerCase()).toContain('sahih')
        else {
          // Satu halaman terjemahan bisa memuat dua hadits yang bersambung, misalnya "Shahih al-Bukhari 3905 dan 3906".
          const [, kitab, no] = p.kutipan.rujukan.label.match(/^(.+) (\d+)$/)!
          expect(s.takhrij.startsWith(kitab + ' ')).toBe(true)
          expect(s.takhrij.match(/\d+/g)).toContain(no)
        }
      })
      for (const k of [...(p.terkait ?? []), ...(p.ulama ?? [])]) {
        it(`kutipan ${k.rujukan.label} ada di sumbernya`, () => {
          expect(tanpaHarakat(baca(k.rujukan.sumber).teks)).toContain(tanpaHarakat(k.arab))
        })
      }
      const pesan = p.singgah?.pesan ?? p.pesan
      if (pesan) it(`pesan "${pesan.judul}": haditsnya dari Bukhari atau Muslim, dan semua kutipannya ada di sumbernya`, () => {
        expect(p.singgah && p.pesan, 'pesannya hanya satu').toBeFalsy()
        expect(pesan.kutipan.rujukan.sumber).toMatch(SHAHIHAIN)
        expect(rapi(baca(pesan.kutipan.rujukan.sumber).teks)).toContain(rapi(pesan.kutipan.arab))
        expect(rapi(baca(pesan.terjemah.sumber).teks)).toContain(rapi(pesan.terjemah.teks))
        for (const k of pesan.ulama) expect(tanpaHarakat(baca(k.rujukan.sumber).teks), k.rujukan.label).toContain(tanpaHarakat(k.arab))
        for (const { rujukan: r } of [pesan.kutipan, ...pesan.ulama]) { const s = baca(r.sumber); expect(INFO_SUMBER[r.sumber]).toEqual({ juz: s.juz, halaman: s.halaman, url: s.url, edisi: s.edisi }) }
      })
      it('nomor pada label cocok dengan berkas sumber dan halamannya tercatat', () => {
        for (const r of [p.kutipan.rujukan, ...[...(p.terkait ?? []), ...(p.ulama ?? [])].map((k) => k.rujukan)]) {
          expect(existsSync(berkas(r.sumber))).toBe(true)
          const no = r.label.match(/(\d+)$/)?.[1]
          if (no) expect(r.sumber.endsWith('-' + no)).toBe(true)
          const s = baca(r.sumber)
          expect(INFO_SUMBER[r.sumber]).toEqual({ juz: s.juz, halaman: s.halaman, url: s.url, edisi: s.edisi })
        }
      })
      it('tiap kalimat kisahnya punya pemandangan, dan pergantiannya terukur di rekamannya', () => {
        const n = kalimat(p.kisah).length, jeda = JEDA[p.kisah]
        expect(kalimat(p.kisah).join(' '), 'tidak ada kata yang hilang saat dipotong').toBe(NARASI[p.kisah])
        expect(p.adegan).toHaveLength(n)
        if (p.adegan.includes('karya')) expect(p.kegiatan, 'hasil kegiatan hanya ada di pos yang punya kegiatan').toBeDefined()
        if (p.adegan.includes('gunung')) expect(bab.nomor).toBe(3)
        // Gambar di halaman kitab hanya dipakai kalau halamannya memang sedang disorot.
        if (p.halaman) { expect(p.halaman).toHaveLength(n); p.halaman.forEach((h, i) => { if (h) expect(p.adegan[i], `kalimat ${i + 1}`).toBe('lembaran') }) }
        const rekaman = new URL(`../src/narasi/${p.kisah}.mp3`, import.meta.url)
        // Kisah yang belum direkam dibacakan per kalimat oleh suara perangkat, jadi belum ada jeda yang bisa diukur.
        if (!existsSync(rekaman)) return expect(jeda, 'jeda diukur dari rekaman yang sudah ada').toBeUndefined()
        expect(jeda).toHaveLength(n - 1)
        const lama = (statSync(rekaman).size * 8) / 128_000
        ;[0, ...jeda!, lama].forEach((d, i, a) => { if (i) expect(d - a[i - 1], `kalimat ke-${i}`).toBeGreaterThan(1) })
      })
      it('jawaban tantangan sah', () => {
        const t = p.tantangan
        // Mulai Bab 5 hanya ada satu versi, tanpa kuis.
        if (bab.nomor > 4) return expect(t).toBeUndefined()
        if (!t) throw new Error('Bab 1–4 punya kuis untuk umur 8 tahun ke atas')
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
describe('kalimat narator di tengah perjalanan', () => {
  for (const [nomor, daftar] of Object.entries(DI_JALAN)) for (const t of daftar) it(`Bab ${nomor}, babak ${t.babak + 1}, setelah bacaan ${t.selesai}: ada rekamannya, ada dasarnya, dan berada di babaknya`, () => {
    const bab = BAB[+nomor as keyof typeof BAB], awal = bab.babak?.[t.babak]?.dari ?? 0, akhir = bab.babak?.[t.babak + 1]?.dari ?? bab.pos.length
    expect(t.selesai).toBeGreaterThanOrEqual(awal)
    expect(t.selesai).toBeLessThan(akhir)
    const semua = bab.pos.flatMap((p) => p.terkait ?? [])
    for (const id of [t.ucap, t.lalu]) {
      expect(existsSync(new URL(`../src/narasi/${id}.mp3`, import.meta.url)), id).toBe(true)
      expect(semua.map((k) => k.rujukan.label), 'haditsnya bisa dibaca lengkap di "Untuk pendamping"').toContain(DASAR_UCAPAN[id]!.label)
    }
    // Zikirnya ditulis Arab juga. Ajakannya sendiri bukan zikir.
    expect(DASAR_UCAPAN[t.ucap]!.arab).toBeUndefined()
    expect(DASAR_UCAPAN[t.lalu]!.arab).toMatch(/^(اللهُ أَكْبَرُ|سُبْحَانَ اللهِ)$/)
  })
})

describe('Isra dan Mi\'raj', () => {
  const [isra, miraj, shalat] = BAB[4].pos.slice(6, 9)
  it('dipecah menjadi tiga kitab yang berurutan di babak malam', () => {
    expect([isra, miraj, shalat].map((p) => p.id)).toEqual(['isra', 'miraj', 'shalat-lima-waktu'])
    expect(BAB[4].babak!.map((b) => b.dari)).toContain(6)
  })
  it('Buraq, Sidratul Muntaha, para nabi, dan malaikat tidak digambar', () => {
    for (const p of [isra, miraj, shalat]) kalimat(p.kisah).forEach((k, i) => { if (/Buraq|Sidratul|Nabi |Malaikat|Jibril/.test(k) && p.halaman?.[i]) expect(p.halaman[i], k).toBe('bintang') })
    const sidrah = kalimat(miraj.kisah).findIndex((k) => k.includes('Sidratul Muntaha'))
    expect(miraj.halaman![sidrah]).toBeNull()
  })
  it('basmalah di kegiatan malam punya dasar dan tulisan Arabnya', () => {
    expect(DASAR_UCAPAN['b4-72-bismillah']).toEqual({ label: 'Shahih al-Bukhari 3280', arab: 'بِسْمِ اللهِ' })
    expect(JSON.stringify(BAB[4].pos[9])).toContain('bukhari-3280')
  })
})
