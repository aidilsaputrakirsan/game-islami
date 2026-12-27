import { beforeAll, describe, expect, it } from 'vitest'
import { awalBabak, BAB, babakKe, DAFTAR_BAB, jumlahBabak } from '../src/data/bab'
import { MUKA_LAUT } from '../src/dunia/laut'
import { batasi, diJalur, jalur, lapang, lautan, letakPos, pakaiMedan, PANJANG, terdekat, tinggi } from '../src/dunia/medan'

/** Satu baris untuk tiap dunia: bab tanpa babak punya satu, Bab 5 punya empat. */
const DUNIA = DAFTAR_BAB.flatMap((nomor) => Array.from({ length: jumlahBabak(nomor) }, (_, babak) => ({ nomor, babak, awal: awalBabak(nomor, babak), nama: `Bab ${nomor}${jumlahBabak(nomor) > 1 ? `, babak ${babak + 1}` : ''}` })))
for (const { nomor, babak, awal, nama } of DUNIA) describe(`medan ${nama}`, () => {
  beforeAll(() => pakaiMedan(nomor, babak))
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
    expect(letakPos).toHaveLength((babak + 1 < jumlahBabak(nomor) ? awalBabak(nomor, babak + 1) : BAB[nomor].pos.length) - awal)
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
      for (const l of lapang) expect(Math.hypot(p.x - l.x, p.z - l.z), BAB[nomor].pos[awal + i].judul).toBeGreaterThan(l.jari + 1)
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
describe('babak', () => {
  it('babaknya berurutan, dan tiap pos milik tepat satu babak', () => {
    for (const nomor of DAFTAR_BAB) {
      const babak = BAB[nomor].pos.map((_, i) => babakKe(nomor, i))
      expect(babak[0]).toBe(0)
      expect(babak.at(-1)).toBe(jumlahBabak(nomor) - 1)
      babak.forEach((b, i) => { if (i) expect([0, 1]).toContain(b - babak[i - 1]) })
      expect(babakKe(nomor, BAB[nomor].pos.length), 'setelah tamat, pemain tetap di babak terakhir').toBe(jumlahBabak(nomor) - 1)
    }
    expect(BAB[5].pos.map((_, i) => babakKe(5, i))).toEqual([0, 1, 2, 2, 3, 3, 3])
  })
  it('perjalanan dari satu kitab ke kitab berikutnya di Bab 5 terasa seperti perjalanan', () => {
    for (let babak = 0; babak < jumlahBabak(5); babak++) {
      pakaiMedan(5, babak)
      // Unta berjalan 7 meter per detik.
      letakPos.forEach((p, i) => { const detik = ((p.u - (letakPos[i - 1]?.u ?? 0)) * PANJANG) / 7; expect(detik, `babak ${babak + 1}, kitab ${i + 1}`).toBeGreaterThan(12); expect(detik).toBeLessThan(15) })
    }
  })
  it('pemandangan rumah hanya dipakai di babak yang punya rumah, dan tengara hanya di babak yang punya tempatnya', () => {
    for (const { nomor, babak, awal } of DUNIA) {
      pakaiMedan(nomor, babak)
      const adegan = BAB[nomor].pos.slice(awal, awal + letakPos.length).flatMap((p) => p.adegan)
      if (adegan.includes('kampung')) expect(lapang.some((l) => l.rumah), `Bab ${nomor} babak ${babak + 1}`).toBe(true)
      expect(adegan.includes('tengara'), `Bab ${nomor} babak ${babak + 1}`).toBe(lapang.some((l) => l.nama === 'tengara'))
    }
  })
})
describe('laut di Bab 5', () => {
  beforeAll(() => pakaiMedan(5, 2))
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
