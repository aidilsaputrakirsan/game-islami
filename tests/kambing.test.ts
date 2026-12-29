import * as T from 'three'
import { describe, expect, it } from 'vitest'
import { benda, butirKurma, gabung, isiMangkuk } from '../src/dunia/benda'
import { buatKambing, JANGKAU_KAMBING, type Kambing } from '../src/dunia/hewan'
import { BADAN, KAKI } from '../src/dunia/irisKambing'

const kulitnya = (k: Kambing) => k.grup.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
/** Menjalankan gerakannya beberapa detik, lalu mengukur letak moncongnya. */
const setelah = (k: Kambing, sikap: Kambing['sikap'], detik = 3) => {
  k.sikap = sikap
  for (let t = 0; t <= detik; t += 1 / 30) k.gerak(t)
  k.grup.updateMatrixWorld(true)
  return k.moncong()
}

describe('kambing', () => {
  it('satu mesh saja, dan kulitnya menyatu: setiap rusuk dipakai paling banyak dua segitiga', () => {
    const k = buatKambing('#8a6a50', 41, true), mesh: T.Object3D[] = []
    k.grup.traverse((o) => { if (o instanceof T.Mesh) mesh.push(o) })
    expect(mesh).toHaveLength(1)
    const muka = kulitnya(k).geometry.getIndex()!, banyak = new Map<string, number>()
    for (let i = 0; i < muka.count; i += 3) for (let j = 0; j < 3; j++) { const a = muka.getX(i + j), b = muka.getX(i + ((j + 1) % 3)), n = a < b ? `${a},${b}` : `${b},${a}`; banyak.set(n, (banyak.get(n) ?? 0) + 1) }
    expect([...banyak.values()].filter((n) => n !== 2).length).toBe(0)
  })
  it('kaki kanan mengikuti tulang kaki kanan, dan kukunya di tanah', () => {
    const g = kulitnya(buatKambing('#8a6a50', 41)).geometry, pos = g.getAttribute('position'), nomor = g.getAttribute('skinIndex'), bobot = g.getAttribute('skinWeight')
    let bawah = 9
    for (let i = 0; i < pos.count; i++) for (const k of [0, 1]) {
      if (bobot.getComponent(i, k) < 0.05) continue
      const t = nomor.getComponent(i, k)
      expect(t).toBeLessThan(13)
      if (t > 4) { bawah = Math.min(bawah, pos.getY(i)); if (Math.abs(pos.getX(i)) > 0.02) expect(pos.getX(i) > 0, `titik ${i} ikut tulang ${t}`).toBe([7, 8, 11, 12].includes(t)) }
    }
    expect(bawah).toBeGreaterThanOrEqual(-0.005)
    expect(bawah).toBeLessThan(0.03)
  })
  it('yang masih anak tidak bertanduk dan tidak berjanggut', () => {
    const puncak = (anak: boolean) => { const g = kulitnya(buatKambing('#efe6d6', 31, anak)).geometry; g.computeBoundingBox(); return g.boundingBox!.max.y }
    expect(puncak(false)).toBeGreaterThan(puncak(true) + 0.05)
  })
  it('bentuknya dibatasi irisan yang tercatat, tanpa bagian tambahan di bawah perut', () => {
    // Bagian yang menggantung di antara kaki pernah tampak tidak pantas, jadi perutnya dijaga tetap polos.
    const g = kulitnya(buatKambing('#8a6a50', 41)).geometry, pos = g.getAttribute('position'), nomor = g.getAttribute('skinIndex'), bobot = g.getAttribute('skinWeight')
    let perut = 9
    for (let i = 0; i < pos.count; i++) if (nomor.getX(i) === 0 && bobot.getX(i) > 0.97) perut = Math.min(perut, pos.getY(i))
    expect(perut).toBeGreaterThan(0.4)
    expect(BADAN.length + Object.keys(KAKI).length).toBeGreaterThan(2)
  })
  it('saat makan moncongnya turun ke mangkuk, tepat sejauh jangkauannya', () => {
    for (const anak of [true, false]) {
      const m = setelah(buatKambing('#8a6a50', 41, anak), 'makan')
      expect(Math.abs(m.z - JANGKAU_KAMBING)).toBeLessThan(0.07)
      expect(m.y).toBeGreaterThan(0.2)
      expect(m.y).toBeLessThan(0.34)
    }
    expect(setelah(buatKambing('#8a6a50', 41, true), 'tunggu').y).toBeGreaterThan(1)
  })
})

describe('gerabah', () => {
  /** Jarak dari sumbu mangkuk ke dindingnya di ketinggian y: dinding dalam dan dinding luar. */
  const dinding = (y: number) => {
    const g = benda.mangkuk()
    g.updateMatrixWorld(true)
    const kena = new T.Raycaster(new T.Vector3(0, y, 0), new T.Vector3(1, 0, 0.03).normalize()).intersectObject(g, true).map((k) => k.distance)
    return [Math.min(...kena), Math.max(...kena)]
  }
  it('susunya selalu menyentuh dinding mangkuk dan tidak pernah menembusnya', () => {
    const { o, isi } = isiMangkuk(new T.MeshStandardMaterial())
    for (let k = 0.05; k <= 1; k += 0.05) {
      isi(k)
      const [dalam, luar] = dinding(o.position.y)
      expect(o.scale.x, `isi ${k.toFixed(2)}`).toBeGreaterThan(dalam - 0.012)
      expect(o.scale.x, `isi ${k.toFixed(2)}`).toBeLessThan(luar - 0.005)
    }
    isi(0)
    expect(o.visible).toBe(false)
  })
  it('butir kurma dan kelopaknya cukup digambar sekali, dan warnanya tidak ada yang cokelat tua', () => {
    const isi = gabung(new T.Group().add(...Array.from({ length: 10 }, (_, i) => butirKurma(i, new T.Vector3(i, 0, 0), new T.Vector3(0, 1, 0))))).children as T.Mesh[]
    expect(isi.length).toBe(1)
    const w = isi[0].geometry.attributes.color
    // Merahnya selalu di atas separuh. Cokelat tua ada di sekitar 0,1.
    for (let i = 0; i < w.count; i++) expect(w.getX(i)).toBeGreaterThan(0.35)
  })
  it('bahan yang teksturnya berbeda tidak tertukar saat benda-bendanya digabung', () => {
    const polos = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ color: '#c37b4c', side: T.DoubleSide })), g = gabung(new T.Group().add(benda.kendi(), polos))
    const tekstur = g.children.map((m) => ((m as T.Mesh).material as T.Material).userData.tekstur)
    expect(tekstur.filter((t) => t === 'liat').length).toBe(2)
    expect(tekstur.filter((t) => t === undefined).length).toBe(1)
  })
})
