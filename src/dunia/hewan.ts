import * as T from 'three'
import { pahat } from './bentang'
import { kain } from './benda'

const mat = (warna: string) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1 })

/** Batang di antara dua titik, dipakai untuk leher dan kaki. */
function ruas(a: number[], b: number[], r1: number, r2: number, m: T.Material) {
  const p = new T.Vector3().fromArray(a), q = new T.Vector3().fromArray(b), arah = q.clone().sub(p)
  const o = new T.Mesh(new T.CylinderGeometry(r2, r1, arah.length(), 7), m)
  o.position.copy(p).addScaledVector(arah, 0.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arah.normalize())
  return o
}
const gumpal = (r: number, skala: [number, number, number], p: [number, number, number], m: T.Material, benih: number) => {
  const o = new T.Mesh(pahat(new T.IcosahedronGeometry(r, 1), r * 0.1, benih), m)
  o.scale.set(...skala)
  o.position.set(...p)
  return o
}

export type Unta = ReturnType<typeof buatUnta>
/** Unta menghadap ke +z. Wajahnya sengaja tidak dirinci. */
export function buatUnta({ skala = 1, warna = '#c89b62', pelana = true }: { skala?: number; warna?: string; pelana?: boolean } = {}) {
  const grup = new T.Group(), badan = new T.Group(), bulu = mat(warna), gelap = mat(new T.Color(warna).multiplyScalar(0.72).getStyle())
  grup.scale.setScalar(skala)
  grup.add(badan)
  badan.add(
    gumpal(1, [0.5, 0.56, 1.02], [0, 1.72, 0], bulu, 3),
    gumpal(0.6, [0.6, 0.85, 0.85], [0, 2.22, -0.08], gelap, 4),
    gumpal(0.5, [0.8, 0.95, 0.8], [0, 1.68, 0.72], bulu, 5),
  )
  const leher = new T.Group()
  leher.position.set(0, 1.72, 0.95)
  leher.add(ruas([0, -0.05, -0.15], [0, -0.05, 0.42], 0.25, 0.2, bulu), ruas([0, -0.08, 0.36], [0, 0.4, 0.78], 0.2, 0.16, bulu), ruas([0, 0.36, 0.75], [0, 1.02, 0.92], 0.16, 0.13, bulu))
  const kepala = new T.Group()
  kepala.position.set(0, 1.08, 0.95)
  kepala.add(gumpal(0.24, [0.75, 0.85, 1.15], [0, 0.04, 0.06], bulu, 6), gumpal(0.17, [0.8, 0.78, 1.35], [0, -0.05, 0.34], gelap, 7))
  for (const s of [-1, 1]) {
    const t = new T.Mesh(new T.ConeGeometry(0.055, 0.17, 5), gelap)
    t.position.set(0.13 * s, 0.24, -0.06)
    t.rotation.z = -0.5 * s
    kepala.add(t)
  }
  leher.add(kepala)
  badan.add(leher)
  const ekor = new T.Group()
  ekor.position.set(0, 1.85, -1)
  ekor.add(ruas([0, 0, 0], [0, -0.75, -0.16], 0.05, 0.03, gelap), gumpal(0.09, [1, 1.7, 1], [0, -0.82, -0.17], gelap, 8))
  badan.add(ekor)

  // Unta melangkah dengan dua kaki di sisi yang sama secara bersamaan.
  const kaki = ([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([s, d]) => {
    const paha = new T.Group(), betis = new T.Group()
    paha.position.set(0.28 * s, 1.5, 0.66 * d)
    paha.add(ruas([0, 0.12, 0], [0, -0.76, 0], 0.17, 0.09, bulu))
    betis.position.y = -0.74
    betis.add(gumpal(0.1, [1, 1, 1], [0, 0, 0], gelap, 9), ruas([0, 0, 0], [0, -0.68, 0], 0.085, 0.065, bulu), gumpal(0.13, [1, 0.5, 1.2], [0, -0.7, 0.04], gelap, 10))
    paha.add(betis)
    grup.add(paha)
    return { paha, betis, s, d }
  })

  /** Tas di sisi kiri unta (x positif), tempat bekal masuk. */
  const tas = new T.Group()
  if (pelana) {
    const alas = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.95, 12, 1, true, -Math.PI / 2, Math.PI), kain('#a8402f', '#e7c487'))
    alas.rotation.set(-Math.PI / 2, 0, 0)
    alas.position.set(0, 1.86, -0.02)
    badan.add(alas)
    for (const s of [-1, 1]) {
      const kantong = new T.Mesh(pahat(new T.BoxGeometry(0.3, 0.62, 0.86, 1, 2, 2), 0.06, 14), mat('#7c4f2e'))
      const tutup = new T.Mesh(new T.BoxGeometry(0.34, 0.12, 0.9), mat('#a8402f'))
      kantong.position.set(0.66 * s, 1.62, -0.02)
      tutup.position.set(0.66 * s, 1.95, -0.02)
      ;(s > 0 ? tas : badan).add(kantong, tutup)
    }
    badan.add(tas)
  }
  grup.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })

  let fase = 0, tunduk = 0
  return {
    grup, tas, leher,
    /** 0 = tegak, 1 = menunduk lelah. */
    lelah: 0,
    gerak(dt: number, laju: number, jam: number) {
      const k = Math.min(1, laju / 2.2)
      fase += (dt * laju * 1.55) / skala
      for (const { paha, betis, s, d } of kaki) {
        const f = fase + (s > 0 ? Math.PI : 0) + (d > 0 ? 0 : 0.5)
        paha.rotation.x = -Math.sin(f) * 0.46 * k
        betis.rotation.x = Math.max(0, Math.cos(f)) * 0.75 * k
      }
      badan.position.y = Math.abs(Math.sin(fase)) * 0.05 * k + Math.sin(jam * 1.5) * 0.012
      badan.rotation.z = Math.sin(fase) * 0.035 * k
      tunduk += (this.lelah - tunduk) * (1 - Math.exp(-dt * 2.5))
      leher.rotation.x = tunduk * 0.85 + Math.sin(fase * 2) * 0.05 * k + Math.sin(jam * 0.7) * 0.035
      kepala.rotation.x = -tunduk * 0.35 + Math.sin(jam * 0.9 + 1) * 0.06
      ekor.rotation.z = Math.sin(jam * 2.1) * 0.22
    },
  }
}

/** Kambing kecil yang merumput di lembah. */
export function buatKambing(warna: string, benih: number) {
  const grup = new T.Group(), b = mat(warna), g = mat('#4b3a30')
  grup.add(gumpal(0.42, [0.72, 0.75, 1.15], [0, 0.66, 0], b, benih))
  for (const s of [-1, 1]) for (const d of [-1, 1]) grup.add(ruas([0.15 * s, 0.5, 0.28 * d], [0.15 * s, 0, 0.28 * d], 0.055, 0.04, g))
  const leher = new T.Group()
  leher.position.set(0, 0.78, 0.36)
  leher.add(ruas([0, -0.05, -0.05], [0, 0.2, 0.24], 0.13, 0.09, b), gumpal(0.15, [0.75, 0.8, 1.3], [0, 0.25, 0.34], b, benih + 1))
  for (const s of [-1, 1]) leher.add(ruas([0.05 * s, 0.33, 0.28], [0.1 * s, 0.52, 0.14], 0.03, 0.012, g))
  grup.add(leher)
  grup.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })
  return { grup, gerak: (jam: number) => { leher.rotation.x = 0.55 + 0.6 * Math.sin(jam * 0.5 + benih * 1.7) + 0.05 * Math.sin(jam * 5 + benih) } }
}
