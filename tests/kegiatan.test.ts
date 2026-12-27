import { describe, expect, it } from 'vitest'
import { PELAMPUNG, rute, terhalang } from '../src/dunia/pelayaran'
import { cariPas, SOAL } from '../src/dunia/timbangan'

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
