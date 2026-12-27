import { describe, expect, it } from 'vitest'
import { sikapDuduk, TURUN } from '../src/dunia/hewan'

const N = 200, semua = Array.from({ length: N + 1 }, (_, i) => sikapDuduk(i / N))
describe('unta duduk dan berdiri', () => {
  it('berdiri tegak persis seperti sebelum bergerak', () => {
    const s = semua[0]
    for (const v of [s.y, s.z, s.condong, s.depan.paha, s.depan.betis, s.belakang.paha, s.belakang.betis]) expect(v).toBeCloseTo(0, 6)
  })
  it('saat duduk badannya rata dan keempat lututnya di tanah', () => {
    const s = semua[N]
    expect(s.condong).toBeCloseTo(0, 6)
    expect(s.y).toBeCloseTo(-TURUN, 6)
    for (const k of [s.depan, s.belakang]) { expect(k.lutut.y).toBeGreaterThan(0.03); expect(k.lutut.y).toBeLessThan(0.2) }
  })
  it('lutut dan telapaknya tidak pernah menembus tanah', () => {
    for (const s of semua) for (const k of [s.depan, s.belakang]) { expect(k.lutut.y).toBeGreaterThan(0.03); expect(k.telapak.y).toBeGreaterThan(-0.005) }
  })
  it('kaki depan menekuk lebih dulu, dan gerakannya tidak menyentak', () => {
    expect(semua[N * 0.3].depan.y).toBeLessThan(semua[N * 0.3].belakang.y - 0.3)
    // Duduknya 2,3 detik, jadi 200 langkah kira-kira 87 gambar per detik.
    semua.forEach((s, i) => {
      if (!i) return
      const l = semua[i - 1]
      for (const n of ['depan', 'belakang'] as const) for (const r of ['paha', 'betis'] as const) expect(Math.abs(s[n][r] - l[n][r]), `${n} ${r} di ${i}`).toBeLessThan(0.07)
      expect(Math.abs(s.condong - l.condong)).toBeLessThan(0.02)
    })
  })
})
