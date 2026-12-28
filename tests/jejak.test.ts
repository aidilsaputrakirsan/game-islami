import * as T from 'three'
import { describe, expect, it } from 'vitest'
import { buatTanah } from '../src/dunia/bentang'
import { buatUnta } from '../src/dunia/hewan'
import { BANYAK_JEJAK, buatJejak, mukaTanah } from '../src/dunia/jejak'
import { diJalur, diSamping, pakaiMedan } from '../src/dunia/medan'

const langit = () => ({ arah: { value: new T.Vector3(0, 1, 0) }, siang: { value: 1 } })
describe('jejak kaki unta', () => {
  it('menempel di tanah yang digambar, dengan kemiringan yang sama', () => {
    for (const [bab, babak] of [[1, 0], [3, 0], [5, 2]] as const) {
      pakaiMedan(bab, babak)
      const tanah = buatTanah(150), p = tanah.geometry.attributes.position as T.BufferAttribute, sinar = new T.Raycaster()
      for (const u of [0.1, 0.45, 0.8]) for (const sisi of [-2, 0.3, 2]) {
        const { x, z } = diSamping(u, sisi), m = mukaTanah(p, x, z)!
        sinar.set(new T.Vector3(x, 200, z), new T.Vector3(0, -1, 0))
        const kena = sinar.intersectObject(tanah)[0]
        expect(m.y).toBeCloseTo(kena.point.y, 3)
        expect(m.miring.dot(kena.face!.normal)).toBeGreaterThan(0.9999)
      }
    }
  // Membuat tiga bentang tanah bisa lebih dari lima detik di komputer yang sibuk, misalnya di server penerbitan.
  }, 30000)
  it('muncul bergantian kiri dan kanan selama unta berjalan, dan tidak muncul saat ia diam atau duduk', () => {
    const unta = buatUnta({ skala: 0.8, pelana: false }), jejak: { x: number; z: number; kaki: number }[] = []
    unta.pijak = (x, z, kaki) => jejak.push({ x, z, kaki })
    const jalan = (detik: number, laju: number) => { for (let t = 0; t < detik; t += 1 / 60) { unta.grup.position.z += laju / 60; unta.gerak(1 / 60, laju, t) } }
    jalan(3, 0)
    expect(jejak).toEqual([])
    jalan(4, 7)
    // Satu putaran langkah kira-kira 3,2 meter dan meninggalkan empat jejak.
    expect(jejak.length).toBeGreaterThan(30)
    expect(jejak.length).toBeLessThan(40)
    expect(new Set(jejak.map((j) => j.kaki)).size).toBe(4)
    for (const j of jejak) expect(Math.abs(Math.abs(j.x) - 0.224)).toBeLessThan(0.001)
    const depan = jejak.filter((j) => j.kaki < 2)
    depan.slice(1).forEach((j, i) => { expect(Math.sign(j.x)).toBe(-Math.sign(depan[i].x)); expect(j.z).toBeGreaterThan(depan[i].z + 1) })
    unta.duduk = true
    jalan(3, 0)
    const n = jejak.length
    jalan(3, 0)
    expect(jejak.length).toBe(n)
  })
  it('jumlahnya terbatas, tidak menumpuk di satu titik, dan hilang saat dihapus', () => {
    pakaiMedan(1, 0)
    const j = buatJejak(buatTanah(150), langit()), p = diJalur(0.4)
    for (let i = 0; i < 20; i++) j.pijak(p.x + i * 0.001, p.z, 0, 0)
    expect(j.mesh.count).toBe(1)
    for (let i = 1; i < BANYAK_JEJAK * 2; i++) j.pijak(p.x, p.z + (i % 2), 0, 0)
    expect(j.mesh.count).toBe(BANYAK_JEJAK)
    j.hapus()
    expect(j.mesh.count).toBe(0)
  })
})
