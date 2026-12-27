import { beforeAll, describe, expect, it } from 'vitest'
import { BAB, DAFTAR_BAB } from '../src/data/bab'
import { MUKA_LAUT } from '../src/dunia/hijrah'
import { batasi, diJalur, jalur, lapang, lautan, letakPos, pakaiMedan, PANJANG, terdekat, tinggi } from '../src/dunia/medan'

for (const nomor of DAFTAR_BAB) describe(`medan Bab ${nomor}`, () => {
  beforeAll(() => pakaiMedan(nomor))
  it('jalur bisa didaki: tidak ada tanjakan lebih dari 45%', () => {
    for (let i = 1; i < jalur.length; i++) {
      const a = jalur[i - 1], b = jalur[i]
      expect(Math.abs(b.y - a.y) / Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.45)
    }
  })
  it('panjang jalur masuk akal untuk dijalani', () => {
    expect(PANJANG).toBeGreaterThan(150)
    expect(PANJANG).toBeLessThan(320)
  })
  it('jalur tidak saling berimpit', () => {
    for (let i = 0; i < jalur.length; i += 6) for (let j = i + 60; j < jalur.length; j += 6) {
      expect(Math.hypot(jalur[i].x - jalur[j].x, jalur[i].z - jalur[j].z)).toBeGreaterThan(jalur[i].lebar + jalur[j].lebar)
    }
  })
  it('tanah di jalur rata dengan ketinggian jalur', () => {
    for (let u = 0; u <= 1; u += 0.02) { const p = diJalur(u); expect(tinggi(p.x, p.z)).toBeCloseTo(p.y, 1) }
  })
  it('setiap pos di data punya letak yang bisa didatangi', () => {
    expect(letakPos).toHaveLength(BAB[nomor].pos.length)
    for (const p of letakPos) { const n = terdekat(p.x, p.z); expect(n.d).toBeLessThanOrEqual(n.lebar) }
  })
  it('pemain tidak bisa keluar jalur, sejauh apa pun didorong', () => {
    for (let i = 0; i < 400; i++) {
      const x = Math.sin(i * 12.9) * 200, z = Math.cos(i * 78.2) * 200
      const b = batasi(x, z), n = terdekat(b.x, b.z)
      expect(n.d).toBeLessThanOrEqual(n.lebar + 1.5)
    }
  })
  it('rehal tidak berdesakan dan tidak berada di tempat lapang', () => {
    letakPos.forEach((p, i) => {
      for (const l of lapang) expect(Math.hypot(p.x - l.x, p.z - l.z), BAB[nomor].pos[i].judul).toBeGreaterThan(l.jari + 1)
      for (const q of letakPos.slice(i + 1)) expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(5)
    })
  })
  it('perkemahan, rumah, dan kandang menyisakan jalan untuk unta', () => {
    for (const l of lapang) {
      const n = terdekat(l.x, l.z)
      expect(n.lebar + Math.min(n.lebar, n.d - l.jari)).toBeGreaterThan(4)
    }
  })
})
describe('laut di Bab 5', () => {
  beforeAll(() => pakaiMedan(5))
  it('tidak ada tanah yang terendam, dan tidak ada dasar laut yang menyembul', () => {
    for (let x = -160; x <= 160; x += 2) for (let z = -160; z <= 160; z += 2) {
      const l = lautan(x, z), y = tinggi(x, z)
      if (l < 0.02) expect(y, `darat ${x}, ${z}`).toBeGreaterThan(MUKA_LAUT + 0.2)
      if (l > 0.98) expect(y, `laut ${x}, ${z}`).toBeLessThan(MUKA_LAUT - 0.2)
    }
  })
  it('jalan, kitab, tempat kegiatan, dan rumah semuanya di darat', () => {
    for (const p of [...jalur, ...letakPos, ...lapang]) expect(lautan(p.x, p.z)).toBeLessThan(0.05)
  })
})
