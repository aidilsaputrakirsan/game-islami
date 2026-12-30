import { beforeAll, describe, expect, it, vi } from 'vitest'

type Toko = typeof import('../src/toko')
let t: Toko
beforeAll(async () => {
  // Tokonya membaca keadaan layar saat dimuat, dan di sini tidak ada browser.
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('document', { fullscreenEnabled: false })
  vi.stubGlobal('screen', {})
  const isi = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => isi.get(k) ?? null, setItem: (k: string, v: string) => isi.set(k, v), removeItem: (k: string) => isi.delete(k) })
  t = await import('../src/toko')
})
describe('simpanan lama Bab 4, sebelum Isra dan Mi\'raj menjadi tiga bacaan', () => {
  const pindah = (n: unknown) => t.pindahkan({ bab: 4, kemajuan: { 1: 3, 4: n } }, 1, '2026-12-30') as { kemajuan: Record<number, unknown>; tanam?: string }
  it.each([[0, 0], [5, 5], [6, 6], [7, 9], [8, 10]])('bacaan yang sudah tuntas: %i menjadi %i', (lama, baru) => expect(pindah(lama).kemajuan).toEqual({ 1: 3, 4: baru }))
  it('yang sudah pernah menanam kurma dianggap menanamnya hari ini', () => {
    expect(pindah(5).tanam).toBeUndefined()
    expect(pindah(6).tanam).toBe('2026-12-30')
  })
  it('simpanan versi baru, kosong, atau rusak tidak diubah', () => {
    expect(t.pindahkan({ kemajuan: { 4: 8 } }, 2)).toEqual({ kemajuan: { 4: 8 } })
    expect(t.pindahkan(null, 0)).toEqual({})
    expect(pindah('rusak').kemajuan[4]).toBe('rusak')
  })
})
describe('umur pohon kurma', () => {
  it('dihitung per hari menurut tanggal di perangkatnya', () => {
    expect(t.tanggal(new Date(2027, 0, 5, 23, 50))).toBe('2027-01-05')
    expect(t.umurPohon('2026-12-30', '2026-12-30')).toBe(0)
    expect(t.umurPohon('2026-12-30', '2026-12-31')).toBe(1)
    expect(t.umurPohon('2026-12-30', '2027-01-09')).toBe(10)
  })
  it('belum pernah menanam, atau jam perangkatnya mundur: tidak ada pohon', () => {
    expect(t.umurPohon(null)).toBe(0)
    expect(t.umurPohon('2026-12-30', '2026-12-01')).toBe(0)
  })
})
