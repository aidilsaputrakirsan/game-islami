import { beforeEach, describe, expect, it, vi } from 'vitest'

let buatIrama: typeof import('../src/dunia/irama').buatIrama
beforeEach(async () => { vi.resetModules(); ({ buatIrama } = await import('../src/dunia/irama')) })
/** Menjalankan n gambar. gambar = jedanya saat menggambar, kosong = jedanya saat tidak menggambar apa-apa. */
function jalan(irama: ReturnType<typeof buatIrama>, n: number, gambar: number, kosong: number, bisaTurun = true) {
  let turun = 0, lewat = 0, tadi = 'gambar'
  for (let i = 0; i < n; i++) { tadi = irama.catat(tadi === 'lewati' ? kosong : gambar, bisaTurun); if (tadi === 'turunkan') turun++; if (tadi === 'lewati') lewat++ }
  return { turun, lewat }
}
describe('penjaga kelancaran', () => {
  it('tidak berbuat apa-apa di perangkat yang lancar', () => {
    for (const ms of [8.3, 16.7, 24]) expect(jalan(buatIrama(), 3000, ms, ms)).toEqual({ turun: 0, lewat: 0 })
  })
  it('HP yang membatasi 30 gambar per detik hanya diuji sekali, dan kualitasnya tidak pernah diturunkan', () => {
    const irama = buatIrama(), h = jalan(irama, 5000, 33.3, 33.3)
    expect(h.turun).toBe(0)
    expect(h.lewat).toBeLessThan(9)
    expect(irama.batas).toBeCloseTo(33.3)
    // Babak berikutnya tidak perlu mengujinya lagi.
    expect(jalan(buatIrama(), 5000, 33.3, 33.3)).toEqual({ turun: 0, lewat: 0 })
  })
  it('HP yang kewalahan tetap diturunkan kualitasnya, bertahap', () => {
    const irama = buatIrama()
    expect(jalan(irama, 120, 36, 16.7).turun).toBe(1)
    expect(jalan(irama, 400, 36, 16.7).turun).toBeGreaterThan(1)
    expect(irama.batas).toBe(0)
  })
  it('kalau sudah tidak ada yang bisa diringankan, gambarnya tidak dihentikan lagi untuk menguji', () => {
    expect(jalan(buatIrama(), 3000, 50, 16.7, false)).toEqual({ turun: 0, lewat: 0 })
  })
  it('HP yang membatasi diri dan juga kewalahan tetap ditolong', () => {
    const irama = buatIrama()
    jalan(irama, 400, 33.3, 33.3)
    expect(jalan(irama, 400, 55, 33.3).turun).toBeGreaterThan(0)
  })
  it('setelah batasnya dicabut, penilaiannya kembali seperti biasa', () => {
    const irama = buatIrama()
    jalan(irama, 400, 33.3, 33.3)
    jalan(irama, 200, 16.7, 16.7)
    expect(irama.batas).toBe(0)
    expect(jalan(irama, 300, 36, 16.7).turun).toBeGreaterThan(0)
  })
  it('layar yang sempat ditinggal tidak dianggap tersendat', () => {
    const irama = buatIrama()
    for (let i = 0; i < 2000; i++) expect(irama.catat(i % 40 ? 16.7 : 900, true)).toBe('gambar')
  })
})
