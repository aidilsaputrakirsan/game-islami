import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AYAT, NAMA_SURAH } from '../src/data/ayat'
import { BAB, DAFTAR_BAB, jumlahBabak } from '../src/data/bab'
import { INFO_SUMBER } from '../src/data/infoSumber'
import { LIHAT } from '../src/data/lihat'
import { kalimat, NARASI } from '../src/data/narasi'
import { jawabSalam, PENDAMPING, perempuan, SALAM_DULU, SAPAAN, SUARA_WARGA, ucapanWarga } from '../src/data/warga'
import { diJalur, diSamping, letakPos, pakaiMedan, PANJANG, terdekat } from '../src/dunia/medan'
import { JARAK_SAPA, LETAK_SAPA, PEJALAN } from '../src/dunia/warga'

const rapi = (t: string) => t.normalize('NFC').replace(/[⦗(]\d+[⦘)]/g, '').replace(/\s+/g, ' ').trim()
const baca = (nama: string) => readFileSync(new URL(`../docs/naskah-narator-${nama}.md`, import.meta.url), 'utf8')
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
    expect(semua.filter((s) => perempuan(s.busana)).map((s) => s.bab)).toEqual([1, 4, 5])
  })
  it('naskah pengisi suara memisahkan kalimat laki-laki dan perempuan sesuai orangnya', () => {
    const bagian = (judul: string) => ['warga', 'bab-5'].map((n) => baca(n).split(`\n## ${judul}\n`)[1].split('\n## ')[0]).join('\n')
    for (const s of semua) for (const id of [s.ucap, jawabSalam(s)]) expect(bagian(perempuan(s.busana) ? 'Suara perempuan' : 'Suara laki-laki'), id).toContain(`\`${id}.mp3\``)
  })
  it('warga yang menemani kegiatan hanya meminta tolong dan menanggapi: tanpa petunjuk layar, kisah, atau nasab', () => {
    const susun = (naskah: string) => [...naskah.matchAll(/^\| (\d+) \| `([^`]+)\.mp3` \| (.+?) \| (.+?) \|/gm)].map(([, no, id, teks, peran]) => ({ no: +no, id: id as keyof typeof NARASI, teks, peran }))
    const lama = susun(baca('warga-kegiatan')), semua5 = susun(baca('bab-5'))
    expect(lama.map((b) => b.no)).toEqual(lama.map((_, i) => 131 + i))
    expect(semua5.map((b) => b.no), 'nomor rekaman Bab 5 melanjutkan nomor terakhir').toEqual(semua5.map((_, i) => 161 + i))
    // Di naskah Bab 5, ucapan orang di tepi jalan satu tabel dengan pendamping kegiatan. Yang di tepi jalan sudah diperiksa di atas.
    const baris = [...lama, ...susun(baca('bab-5').split('\n## Suara laki-laki\n')[1].split('\n## ')[0]).filter((b) => !SAPAAN[5].some((s) => s.ucap === b.id))]
    const orang = Object.values(PENDAMPING).map((p) => p.peran)
    for (const { id, teks, peran } of baris) {
      expect(NARASI[id], id).toBeDefined()
      expect(orang, id).toContain(peran)
      expect(ucapanWarga(teks), id).toBe(true)
      expect(teks, id).not.toMatch(/ketuk|geser|Kinanah|Quraisy|Hasyim|Nabi|Abu |Jibril/i)
      // Setelah direkam, teks di layar harus sama dengan yang diucapkan.
      if (SUARA_WARGA.has(id)) expect(NARASI[id], id).toBe(teks)
    }
    // Naskah tambahan Bab 1 memuat narator dan ibu pembawa air dalam satu tabel.
    const tambahan = susun(baca('bab-1-tambahan')), ibu = tambahan.filter((b) => b.peran === 'Perempuan')
    expect(tambahan.map((b) => b.no), 'melanjutkan nomor terakhir Bab 5').toEqual(tambahan.map((_, i) => 203 + i))
    for (const p of [PENDAMPING.kantung!, PENDAMPING.antar!]) { expect(p.peran).toBe('Ibu pembawa air'); expect(perempuan(p.busana)).toBe(true) }
    for (const { id, teks } of ibu) { expect(NARASI[id], id).toBe(teks); expect(ucapanWarga(teks), id).toBe(true); expect(teks, id).not.toMatch(/ketuk|geser|Nabi|Aminah|ibunda/i) }
    for (const b of tambahan) expect(SUARA_WARGA.has(b.id), b.id).toBe(b.peran === 'Perempuan')
    // Begitu juga naskah tambahan Bab 2, dengan narator dan musafir.
    const tambahan2 = susun(baca('bab-2-tambahan')), musafir = tambahan2.filter((b) => b.peran === 'Laki-laki')
    expect(tambahan2.map((b) => b.no), 'melanjutkan nomor terakhir Bab 1').toEqual(tambahan2.map((_, i) => 213 + i))
    expect(PENDAMPING.kembali!.peran).toBe('Musafir')
    expect(perempuan(PENDAMPING.kembali!.busana)).toBe(false)
    for (const { id, teks } of musafir) { expect(NARASI[id], id).toBe(teks); expect(ucapanWarga(teks), id).toBe(true); expect(teks, id).not.toMatch(/ketuk|geser|Nabi|Jubair|Arafah|unta|haji/i) }
    for (const b of tambahan2) expect(SUARA_WARGA.has(b.id), b.id).toBe(b.peran === 'Laki-laki')
    for (const id of SUARA_WARGA) expect([...baris, ...ibu, ...musafir].map((b) => b.id)).toContain(id)
  })
  it('di Bab 3 dan Bab 4 tidak ada laki-laki yang berjalan sendirian, supaya tidak ada yang bisa disangka Rasulullah ﷺ', () => {
    for (const bab of [3, 4] as const) for (const p of PEJALAN[bab]) expect(p.teman, `Bab ${bab}, babak ${(p.babak ?? 0) + 1}`).toBeTruthy()
  })
  it('orang hanya disorot saat kisahnya tentang penduduk Makkah atau orang Quraisy secara umum', () => {
    // Daftarnya ditulis tangan, supaya kalimat baru harus dibaca dulu sebelum boleh memperlihatkan orang.
    const boleh = ['b2-14-giring-kisah 3', 'b4-14-bukit-kisah 3', 'b4-44-air-kisah 1']
    const ada = DAFTAR_BAB.flatMap((n) => BAB[n].pos.flatMap((p) => p.adegan.flatMap((a, i) => (a === 'warga' ? [`${p.kisah} ${i + 1}`] : []))))
    expect(ada).toEqual(boleh)
    for (const b of boleh) { const [id, n] = b.split(' '); expect(kalimat(id as keyof typeof NARASI)[+n - 1], b).not.toMatch(/Khadijah|Abu Bakar|sahabat/) }
  })
})
describe('yang bisa dilihat dari dekat', () => {
  it.each(Object.entries(LIHAT))('%s: naratornya singkat dan ada di naskah pengisi suara', (id, l) => {
    // Dibacakan sambil berdiri di depannya, jadi kalimatnya pendek.
    expect(NARASI[l.ucap].split(/\s+/).length, id).toBeLessThanOrEqual(32)
    // Yang terpanjang kalimat tentang batu yang memberi salam. Isinya tidak bisa dipotong tanpa menghilangkan waktunya, yaitu sebelum beliau ﷺ diutus.
    for (const k of kalimat(l.ucap)) expect(k.split(/\s+/).length, k).toBeLessThanOrEqual(20)
    expect(baca('bab-5') + baca('bab-1-tambahan') + baca('bab-2-tambahan') + baca('bab-3-tambahan') + baca('bab-4-tambahan'), id).toContain(`\`${l.ucap}.mp3\``)
    expect(!!l.kutipan !== !!l.ayat, 'dasarnya satu: hadits atau ayat').toBe(true)
  })
  for (const [id, l] of Object.entries(LIHAT)) if (l.ayat) it(`${l.judul}: ayatnya sama persis dengan sumbernya`, () => {
    const a = AYAT[l.ayat!], s = JSON.parse(readFileSync(new URL(`../data/sumber/${l.ayat}.json`, import.meta.url), 'utf8'))
    expect([NAMA_SURAH[l.ayat!], a.ayat.length], id).toEqual(id === 'bintang' ? ["al-An'am 97", 1] : [expect.stringMatching(/^al-Ghasyiyah 17.20$/), 4])
    for (const b of a.ayat) expect(JSON.stringify(s), b.arab).toContain(b.arab)
  })
  for (const [id, l] of Object.entries(LIHAT)) if (l.kutipan) it(`${l.judul}: haditsnya dari Bukhari atau Muslim dan sama persis dengan edisi cetak`, () => {
    const k = l.kutipan!, { sumber, label } = k.rujukan, s = JSON.parse(readFileSync(new URL(`../data/sumber/${sumber}.json`, import.meta.url), 'utf8'))
    expect(sumber).toMatch(/^(bukhari|muslim)-\d+$/)
    expect(label.match(/\d+$/)![0]).toBe(sumber.split('-')[1])
    expect(rapi(s.teks), id).toContain(rapi(k.arab))
    expect(INFO_SUMBER[sumber]).toEqual({ juz: s.juz, halaman: s.halaman, url: s.url, edisi: s.edisi })
  })
})
for (const bab of DAFTAR_BAB) describe(`letak warga Bab ${bab}`, () => {
  /** Orang di tiap dunia, dengan bentang yang sesuai. */
  const tiap = (cek: (l: (typeof LETAK_SAPA)[typeof bab][number]) => void) => { for (let b = 0; b < jumlahBabak(bab); b++) { pakaiMedan(bab, b); for (const l of LETAK_SAPA[bab]) if ((l.babak ?? 0) === b) cek(l) } }
  it('tiap orang yang bisa disapa punya tempat, dan sebaliknya', () => { expect(LETAK_SAPA[bab]).toHaveLength(SAPAAN[bab].length); let n = 0; tiap(() => n++); expect(n).toBe(SAPAAN[bab].length) })
  it('jauh dari kitab, supaya tulisan nama beliau ﷺ tidak tampak seperti nama orang itu', () => {
    tiap((l) => { const p = diSamping(l.u, l.sisi); for (const q of letakPos) expect(Math.hypot(p.x - q.x, p.z - q.z), `u ${l.u}`).toBeGreaterThan(7) })
  })
  it('di tepi jalan: tidak menghalangi unta, tetapi terjangkau untuk disapa', () => {
    tiap((l) => { const p = diSamping(l.u, l.sisi), n = terdekat(p.x, p.z); expect(n.d, `u ${l.u}`).toBeGreaterThan(3); expect(n.d).toBeLessThan(JARAK_SAPA) })
  })
  it('sudah bisa disapa sebelum unta berada tepat di sampingnya, juga di tikungan', () => {
    tiap((l) => { const p = diSamping(l.u, l.sisi), q = diJalur(l.u - 3.5 / PANJANG); expect(Math.hypot(p.x - q.x, p.z - q.z), `u ${l.u}`).toBeLessThan(JARAK_SAPA - 0.2) })
  })
})
