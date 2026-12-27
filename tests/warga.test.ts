import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BAB, DAFTAR_BAB, type NomorBab } from '../src/data/bab'
import { INFO_SUMBER } from '../src/data/infoSumber'
import { kalimat, NARASI } from '../src/data/narasi'
import { jawabSalam, PENDAMPING, perempuan, SALAM_DULU, SAPAAN, SUARA_WARGA, ucapanWarga } from '../src/data/warga'
import { diSamping, letakPos, pakaiMedan, terdekat } from '../src/dunia/medan'
import { JARAK_SAPA, LETAK_SAPA } from '../src/dunia/warga'

const rapi = (t: string) => t.normalize('NFC').replace(/[⦗(]\d+[⦘)]/g, '').replace(/\s+/g, ' ').trim()
const semua = DAFTAR_BAB.flatMap((bab) => SAPAAN[bab].map((s, i) => ({ bab, i, ...s })))

describe('ucapan warga', () => {
  for (const { nama, k } of [...semua.map((s) => ({ nama: `${s.peran}, Bab ${s.bab}`, k: s.kutipan })), { nama: 'adab memberi salam', k: SALAM_DULU }]) it(`${nama}: haditsnya dari Bukhari atau Muslim dan sama persis dengan edisi cetak`, () => {
    const { sumber, label } = k.rujukan, s = JSON.parse(readFileSync(new URL(`../data/sumber/${sumber}.json`, import.meta.url), 'utf8'))
    expect(sumber).toMatch(/^(bukhari|muslim)-\d+$/)
    expect(label.match(/\d+$/)![0]).toBe(sumber.split('-')[1])
    expect(rapi(s.teks)).toContain(rapi(k.arab))
    expect(INFO_SUMBER[sumber]).toEqual({ juz: s.juz, halaman: s.halaman, url: s.url, edisi: s.edisi })
  })
  it('tidak menyebut beliau ﷺ, keluarga, atau sahabat, jadi tidak ada dialog karangan tentang mereka', () => {
    for (const s of semua) { expect(ucapanWarga(NARASI[s.ucap]), s.ucap).toBe(true); expect(NARASI[s.ucap]).not.toMatch(/Nabi|Abu |Aisyah|Jibril/) }
    expect(ucapanWarga('Rasulullah ﷺ bersabda')).toBe(false)
  })
  it('tidak ada orang di lentera, fajar, gua, bukit, dan kegiatan mencuci pakaian', () => {
    for (const j of ['lentera', 'fajar', 'hening', 'usia', 'cuci', 'bukit'] as const) expect(PENDAMPING[j as keyof typeof PENDAMPING], j).toBeUndefined()
  })
  it('laki-laki dan perempuan menjawab salam dengan suaranya sendiri, dan tidak ada perempuan di bab yang mengisahkan Khadijah sebagai pedagang atau penyiap bekal', () => {
    for (const s of semua) expect(jawabSalam(s), s.peran).toBe(perempuan(s.busana) ? '09-salam-jawab-ibu' : '06-salam-jawab')
    expect(semua.filter((s) => perempuan(s.busana)).map((s) => s.bab)).toEqual([1, 4])
  })
  it('naskah pengisi suara memisahkan kalimat laki-laki dan perempuan sesuai orangnya', () => {
    const naskah = readFileSync(new URL('../docs/naskah-narator-warga.md', import.meta.url), 'utf8'), bagian = (judul: string) => naskah.split(`\n## ${judul}\n`)[1].split('\n## ')[0]
    for (const s of semua) for (const id of [s.ucap, jawabSalam(s)]) expect(bagian(perempuan(s.busana) ? 'Suara perempuan' : 'Suara laki-laki'), id).toContain(`\`${id}.mp3\``)
  })
  it('warga yang menemani kegiatan hanya meminta tolong dan menanggapi: tanpa petunjuk layar, kisah, atau nasab', () => {
    const naskah = readFileSync(new URL('../docs/naskah-narator-warga-kegiatan.md', import.meta.url), 'utf8')
    const baris = [...naskah.matchAll(/^\| (\d+) \| `([^`]+)\.mp3` \| (.+?) \| (.+?) \|/gm)].map(([, no, id, teks, peran]) => ({ no: +no, id: id as keyof typeof NARASI, teks, peran }))
    expect(baris.map((b) => b.no)).toEqual(baris.map((_, i) => 131 + i))
    const orang = Object.values(PENDAMPING).map((p) => p.peran)
    for (const { id, teks, peran } of baris) {
      expect(NARASI[id], id).toBeDefined()
      expect(orang, id).toContain(peran)
      expect(ucapanWarga(teks), id).toBe(true)
      expect(teks, id).not.toMatch(/ketuk|geser|Kinanah|Quraisy|Hasyim|Nabi|Abu |Jibril/i)
      // Setelah direkam, teks di layar harus sama dengan yang diucapkan.
      if (SUARA_WARGA.has(id)) expect(NARASI[id], id).toBe(teks)
    }
    for (const id of SUARA_WARGA) expect(baris.map((b) => b.id)).toContain(id)
  })
  it('orang hanya disorot saat kisahnya tentang penduduk Makkah atau orang Quraisy secara umum', () => {
    // Daftarnya ditulis tangan, supaya kalimat baru harus dibaca dulu sebelum boleh memperlihatkan orang.
    const boleh = ['b2-14-giring-kisah 3', 'b4-14-bukit-kisah 3', 'b4-44-air-kisah 1', 'b4-44-air-kisah 2']
    const ada = DAFTAR_BAB.flatMap((n) => BAB[n].pos.flatMap((p) => p.adegan.flatMap((a, i) => (a === 'warga' ? [`${p.kisah} ${i + 1}`] : []))))
    expect(ada).toEqual(boleh)
    for (const b of boleh) { const [id, n] = b.split(' '); expect(kalimat(id as keyof typeof NARASI)[+n - 1], b).not.toMatch(/Khadijah|Abu Bakar|sahabat/) }
  })
})
for (const bab of DAFTAR_BAB) describe(`letak warga Bab ${bab}`, () => {
  beforeAll(() => pakaiMedan(bab as NomorBab))
  it('tiap orang yang bisa disapa punya tempat, dan sebaliknya', () => expect(LETAK_SAPA[bab]).toHaveLength(SAPAAN[bab].length))
  it('jauh dari kitab, supaya tulisan nama beliau ﷺ tidak tampak seperti nama orang itu', () => {
    for (const l of LETAK_SAPA[bab]) { const p = diSamping(l.u, l.sisi); for (const q of letakPos) expect(Math.hypot(p.x - q.x, p.z - q.z), `u ${l.u}`).toBeGreaterThan(7) }
  })
  it('di tepi jalan: tidak menghalangi unta, tetapi terjangkau untuk disapa', () => {
    for (const l of LETAK_SAPA[bab]) { const p = diSamping(l.u, l.sisi), n = terdekat(p.x, p.z); expect(n.d, `u ${l.u}`).toBeGreaterThan(3); expect(n.d).toBeLessThan(JARAK_SAPA) }
  })
})
