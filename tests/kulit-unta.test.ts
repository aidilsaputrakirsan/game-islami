import * as T from 'three'
import { describe, expect, it } from 'vitest'
import { alasPelana, buatKulit } from '../src/dunia/kulitUnta'

const tulang = () => Array.from({ length: 13 }, () => new T.Bone())
const geo = buatKulit('#c89b62', tulang()).geometry, pos = geo.getAttribute('position'), muka = geo.getIndex()!

describe('kulit unta', () => {
  it('menyatu: setiap rusuk kulitnya dipakai tepat dua segitiga', () => {
    // Bulu panjangnya ditambahkan sesudah kulit, dan memang hanya helaian terbuka.
    const banyak = new Map<string, number>(), titikKulit = Math.max(...Array.from({ length: 37200 }, (_, i) => muka.getX(i)))
    for (let i = 0; i < muka.count; i += 3) {
      const s = [0, 1, 2].map((k) => muka.getX(i + k))
      if (s.some((v) => v > titikKulit)) continue
      for (let k = 0; k < 3; k++) { const a = s[k], b = s[(k + 1) % 3], n = a < b ? `${a},${b}` : `${b},${a}`; banyak.set(n, (banyak.get(n) ?? 0) + 1) }
    }
    expect([...banyak.values()].filter((n) => n !== 2).length).toBe(0)
  })

  it('mukanya menghadap ke luar, searah dengan arah kulitnya', () => {
    const [a, b, c, n, m] = Array.from({ length: 5 }, () => new T.Vector3()), arah = geo.getAttribute('normal')
    let salah = 0
    for (let i = 0; i < 37200; i += 3) {
      const [p, q, r] = [0, 1, 2].map((k) => muka.getX(i + k))
      n.subVectors(b.fromBufferAttribute(pos, q), a.fromBufferAttribute(pos, p)).cross(c.fromBufferAttribute(pos, r).sub(a))
      m.fromBufferAttribute(arah, p).add(a.fromBufferAttribute(arah, q)).add(a.fromBufferAttribute(arah, r))
      if (n.dot(m) < 0) salah++
    }
    expect(salah).toBeLessThan(40)
  })

  it('setangkup, dan kaki kanan mengikuti tulang kaki kanan', () => {
    const nomor = geo.getAttribute('skinIndex'), bobot = geo.getAttribute('skinWeight')
    for (let i = 0; i < pos.count; i++) for (const k of [0, 1]) {
      if (bobot.getComponent(i, k) < 0.05) continue
      const t = nomor.getComponent(i, k)
      expect(t).toBeLessThan(13)
      if (t > 4 && Math.abs(pos.getX(i)) > 0.02) expect(pos.getX(i) > 0, `titik ${i} ikut tulang ${t}`).toBe([7, 8, 11, 12].includes(t))
    }
  })

  it('telapaknya di tanah, dan bagian bawah dadanya tidak terbenam saat duduk', () => {
    const nomor = geo.getAttribute('skinIndex'), bobot = geo.getAttribute('skinWeight')
    let kaki = 9, dada = 9
    for (let i = 0; i < pos.count; i++) { if (nomor.getX(i) > 4) kaki = Math.min(kaki, pos.getY(i)); else if (!nomor.getX(i) && bobot.getX(i) > 0.95) dada = Math.min(dada, pos.getY(i)) }
    expect(kaki).toBeGreaterThanOrEqual(0)
    expect(kaki).toBeLessThan(0.02)
    expect(dada).toBeGreaterThan(1)
  })

  it('alas pelananya di atas punggung', () => {
    const alas = alasPelana().getAttribute('position')
    for (let i = 0; i < alas.count; i++) { expect(Math.abs(alas.getX(i))).toBeLessThan(0.62); expect(alas.getY(i)).toBeGreaterThan(1.5); expect(alas.getY(i)).toBeLessThan(2.8) }
  })
})
