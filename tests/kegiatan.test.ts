import { describe, expect, it } from 'vitest'
import { PELAMPUNG, rute, terhalang } from '../src/dunia/pelayaran'
import { cariPas, SOAL } from '../src/dunia/timbangan'
import { AWAL, bayangan, terangLangit, WAKTU } from '../src/dunia/waktuShalat'

const jumlah = (a: number[]) => a.reduce((n, b) => n + b, 0)
describe('soal timbangan', () => {
  for (const [tingkat, { kiri, keranjang }] of Object.entries(SOAL)) {
    it(`tingkat ${tingkat} punya jawaban, dan tidak perlu semua keranjang`, () => {
      const pas = cariPas(keranjang, jumlah(kiri))!
      expect(jumlah(pas.map((i) => keranjang[i]))).toBe(jumlah(kiri))
      expect(pas.length).toBeLessThan(keranjang.length)
    })
    it(`tingkat ${tingkat} tidak bisa selesai hanya dengan satu keranjang`, () => expect(keranjang).not.toContain(jumlah(kiri)))
  }
  it('mengaku tidak ada jawaban kalau beratnya memang tidak bisa pas', () => expect(cariPas([2, 4], 5)).toBeNull())
})
describe('kolam perahu', () => {
  const akhir = PELAMPUNG.length - 1
  it('tidak bisa langsung ke dermaga, dan jalan terpendeknya empat kali berlayar', () => {
    expect(terhalang(PELAMPUNG[0], PELAMPUNG[akhir])).toBe(true)
    expect(rute(0)).toHaveLength(4)
  })
  it('setiap singgahan di jalan terpendek memang tidak terhalang batu', () => {
    [0, ...rute(0)].forEach((n, i, a) => { if (i) expect(terhalang(PELAMPUNG[a[i - 1]], PELAMPUNG[n]), `${a[i - 1]} ke ${n}`).toBe(false) })
  })
  it('pemain tidak pernah buntu: dari pelampung mana pun dermaganya bisa dicapai', () => {
    for (let i = 0; i < akhir; i++) expect(rute(i).length, `pelampung ${i}`).toBeGreaterThan(0)
  })
})

describe('lima waktu shalat, sesuai Shahih Muslim 612 dan 613', () => {
  const [subuh, zuhur, asar, magrib, isya] = WAKTU.map((w) => w.sudut)
  it('urutannya benar, dan mataharinya mulai dari malam', () => {
    expect(WAKTU.map((w) => w.nama)).toEqual(['Subuh', 'Zuhur', 'Asar', 'Magrib', 'Isya'])
    ;[AWAL, ...WAKTU.map((w) => w.sudut)].forEach((s, i, a) => { if (i) expect(s).toBeGreaterThan(a[i - 1]) })
  })
  it('Subuh setelah fajar terbit tetapi sebelum matahari terbit', () => {
    expect(subuh).toBeLessThan(0)
    expect(terangLangit(subuh)).toBeGreaterThan(terangLangit(AWAL) + 0.2)
    expect(bayangan(subuh)).toBe(0)
  })
  it('Zuhur setelah matahari condong dari tengah langit, jadi bayangannya sudah pindah ke timur', () => {
    expect(zuhur).toBeGreaterThan(90)
    expect(bayangan(80)).toBeGreaterThan(0)
    expect(bayangan(zuhur)).toBeLessThan(0)
    expect(Math.abs(bayangan(zuhur))).toBeLessThan(0.2)
  })
  it('Asar ketika bayangan sama panjang dengan bendanya', () => expect(Math.abs(bayangan(asar))).toBeCloseTo(1, 5))
  it('Magrib setelah matahari terbenam, dan Isya setelah cahaya merahnya hilang', () => {
    expect(magrib).toBeGreaterThan(180)
    expect(terangLangit(magrib)).toBeGreaterThan(0.4)
    expect(terangLangit(isya)).toBeLessThan(0.2)
  })
  it('langitnya makin terang sampai siang, lalu makin gelap, tanpa melompat', () => {
    for (let s = AWAL; s < isya; s++) {
      const a = terangLangit(s), b = terangLangit(s + 1)
      expect(Math.abs(b - a), `sudut ${s}`).toBeLessThan(0.06)
      if (s < 50) expect(b).toBeGreaterThanOrEqual(a)
      if (s > 140) expect(b).toBeLessThanOrEqual(a)
    }
  })
})
