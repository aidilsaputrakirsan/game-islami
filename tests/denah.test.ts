import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { awalBabak, BAB, DAFTAR_BAB, jumlahBabak } from '../src/data/bab'
import { DENAH, LETAK, proyeksikan, sisiTulisan } from '../src/data/denah'
import { hitungDenah } from '../src/dunia/denah'
import { diJalur, pakaiMedan } from '../src/dunia/medan'

describe('peta tiap bab', () => {
  it('punya satu bagian dan satu gambar untuk tiap babak, tanpa gambar yang tidak dipakai', () => {
    const perlu = new Set<string>()
    for (const n of DAFTAR_BAB) {
      expect(DENAH[n]).toHaveLength(jumlahBabak(n))
      DENAH[n].forEach((g, i) => {
        perlu.add(`${n}-${i}.webp`)
        if (!g.jadi) return
        perlu.add(`${n}-${i}-jadi.webp`)
        // Gambar keduanya baru dipakai di tengah babak itu, bukan sejak awalnya.
        expect(g.jadi).toBeGreaterThan(awalBabak(n, i))
        expect(g.jadi).toBeLessThanOrEqual(BAB[n].pos.length)
      })
    }
    for (const f of perlu) expect(existsSync(`src/denah/${f}`), f).toBe(true)
    expect(readdirSync('src/denah').filter((f) => f.endsWith('.webp')).sort()).toEqual([...perlu].sort())
  })
  it('letak tandanya cocok dengan bentang alam yang sekarang (kalau gagal: node scripts/foto-denah.mjs)', () => {
    for (const n of DAFTAR_BAB) DENAH[n].forEach((g, i) => { pakaiMedan(n, i); expect(hitungDenah(g.tempat), `Bab ${n} babak ${i + 1}`).toEqual(LETAK[n][i]) })
  })
  it('seluruh jalan, kitab, dan tempatnya muat di dalam gambar', () => {
    for (const n of DAFTAR_BAB) DENAH[n].forEach((_, i) => {
      pakaiMedan(n, i)
      const { p, kitab, tempat } = LETAK[n][i], jalan = Array.from({ length: 41 }, (_, k) => proyeksikan(p, diJalur(k / 40)))
      for (const [x, y] of [...jalan, ...kitab, ...tempat]) { expect(x).toBeGreaterThan(4); expect(x).toBeLessThan(96); expect(y).toBeGreaterThan(4); expect(y).toBeLessThan(97) }
      // Perjalanannya dimulai dari bawah peta dan berakhir di atasnya. Jalan ke Gua Hira melingkari gunungnya, jadi mulainya dari samping.
      expect(jalan[0][1]).toBeGreaterThan(jalan[40][1] + (n === 3 && i === 0 ? 8 : 30))
    })
  })
  it("tidak menyebut tokoh dan makam, dan Ka'bah tidak ditampilkan di Bab 1", () => {
    for (const n of DAFTAR_BAB) for (const g of DENAH[n]) for (const nama of [g.nama, ...g.tempat.map((t) => t.nama)]) expect(nama).not.toMatch(/Rasulullah|Nabi|Muhammad|Abu Bakar|Khadijah|Arafah|makam/i)
    expect(JSON.stringify(DENAH[1])).not.toContain("Ka'bah")
    expect(DENAH[2][1].tempat.find((t) => t.nama === "Ka'bah")?.sejak).toBe(DENAH[2][1].jadi)
  })
  it('tulisan "Kamu di sini" menghindari kitab, lalu nama tempat, dan tidak keluar dari gambar', () => {
    expect(sisiTulisan([50, 50], [], [])).toBe('atas')
    expect(sisiTulisan([50, 50], [[52, 42]], [])).toBe('bawah')
    expect(sisiTulisan([50, 50], [[52, 42]], [{ di: [50, 56], sisi: 'bawah' }])).toBe('bawah')
    expect(sisiTulisan([50, 50], [], [{ di: [50, 45], sisi: 'atas' }])).toBe('bawah')
    expect(sisiTulisan([50, 94], [[50, 86]], [])).toBe('atas')
    expect(sisiTulisan([50, 6], [], [])).toBe('bawah')
    expect(sisiTulisan([50, 15.3], [[50, 25]], [])).toBe('bawah')
    expect(sisiTulisan([50, 84.5], [[50, 75]], [])).toBe('atas')
  })
})
