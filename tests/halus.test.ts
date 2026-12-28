import { expect, it } from 'vitest'
import { matBatu } from '../src/dunia/bentang'
import { batuPipih } from '../src/dunia/hijrah'
import { deraUbin } from '../src/dunia/halus'

it('tekstur pasir, batu, dan awan sambung di semua tepinya', () => {
  for (const kisi of [3, 5, 11, 46]) for (let i = 0; i <= 20; i++) {
    const t = i / 20
    expect(deraUbin(0, t, kisi, 7)).toBeCloseTo(deraUbin(1, t, kisi, 7), 6)
    expect(deraUbin(t, 0, kisi, 7)).toBeCloseTo(deraUbin(t, 1, kisi, 7), 6)
    expect(Math.abs(deraUbin(t, 1 - t, kisi, 7))).toBeLessThanOrEqual(1)
  }
})
it('batu yang dipindahkan pemain tidak diberi tekstur, karena teksturnya tidak ikut bergerak', () => {
  expect(matBatu().userData.tekstur).toBe('batu')
  for (let i = 0; i < 4; i++) expect(batuPipih(i).material.userData.tekstur).toBeUndefined()
})
