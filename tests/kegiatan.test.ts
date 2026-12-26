import { describe, expect, it } from 'vitest'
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
