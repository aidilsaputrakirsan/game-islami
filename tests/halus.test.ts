import { expect, it } from 'vitest'
import { babakHalus, deraUbin } from '../src/dunia/halus'

it('tekstur pasir, batu, dan awan sambung di semua tepinya', () => {
  for (const kisi of [3, 5, 11, 46]) for (let i = 0; i <= 20; i++) {
    const t = i / 20
    expect(deraUbin(0, t, kisi, 7)).toBeCloseTo(deraUbin(1, t, kisi, 7), 6)
    expect(deraUbin(t, 0, kisi, 7)).toBeCloseTo(deraUbin(t, 1, kisi, 7), 6)
    expect(Math.abs(deraUbin(t, 1 - t, kisi, 7))).toBeLessThanOrEqual(1)
  }
})
it('percobaannya baru dipasang di satu babak', () => {
  const dipakai = ([1, 2, 3, 4, 5] as const).flatMap((bab) => [0, 1, 2, 3].filter((b) => babakHalus(bab, b)).map((b) => `${bab}.${b}`))
  expect(dipakai).toEqual(['5.0'])
})
