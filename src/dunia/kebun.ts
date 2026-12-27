import * as T from 'three'
import { campur, hash, pengacak } from './acak'
import { butirKurma, gabung } from './benda'
import { diLapang, hijau, lapang, letakPos, luar, terdekat, tinggi } from './medan'

const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })

/** Pohon kurma. Alasnya di titik nol, dan tingginya sekitar `t` meter. */
export function pohonKurma(t: number, benih: number, berbuah = true) {
  const g = new T.Group(), r = pengacak(benih), batang = mat('#8a6a4a'), daun = mat('#6f8f3d', { side: T.DoubleSide }), muda = mat('#86a64a', { side: T.DoubleSide }), tangkai = mat('#e2b04a')
  const condong = (r() - 0.5) * 0.5, RUAS = 7, di = (k: number) => new T.Vector3(condong * k * k * t * 0.32, k * t, 0)
  for (let i = 0; i < RUAS; i++) {
    const a = di(i / RUAS), b = di((i + 1) / RUAS), o = new T.Mesh(new T.CylinderGeometry(0.15 * campur(1.1, 0.8, i / RUAS), 0.12 * campur(1.1, 0.8, i / RUAS), a.distanceTo(b) * 1.04, 7), batang)
    o.position.copy(a).lerp(b, 0.5)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    g.add(o)
  }
  const puncak = di(1), banyak = 13
  for (let i = 0; i < banyak; i++) {
    // Pelepah: bilah yang melengkung turun, dengan lipatan di tengahnya supaya tampak seperti atap.
    const atas = i % 3 === 0, p = (atas ? 1.35 : 1.75) * (0.9 + r() * 0.25), naik = atas ? 0.95 : 0.42, pos: number[] = [], idx: number[] = [], N = 6
    for (let k = 0; k <= N; k++) {
      const u = k / N, x = p * u, y = p * (naik * u - (atas ? 0.85 : 0.95) * u * u), l = 0.24 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12))
      pos.push(x, y - l * 0.45, -l, x, y, 0, x, y - l * 0.45, l)
      if (k < N) { const q = k * 3; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4) }
    }
    const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(idx)
    geo.computeVertexNormals()
    const o = new T.Mesh(geo, atas ? muda : daun)
    o.position.copy(puncak)
    o.rotation.y = (i / banyak) * Math.PI * 2 + r() * 0.3
    g.add(o)
  }
  // Tandannya berupa butir-butir di ujung tangkai kuning, sama dengan kurma di keranjang.
  if (berbuah) for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + r(), luar = new T.Vector3(Math.cos(a), 0, Math.sin(a)), ujung = puncak.clone().addScaledVector(luar, 0.42).setY(puncak.y - 0.42), pangkal = puncak.clone().addScaledVector(luar, 0.08)
    const o = new T.Mesh(new T.CylinderGeometry(0.02, 0.025, pangkal.distanceTo(ujung), 5), tangkai)
    o.position.copy(pangkal).lerp(ujung, 0.5)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pangkal.sub(ujung).normalize())
    g.add(o)
    for (let k = 0; k < 9; k++) {
      const s = k * 2.4, l = 0.05 * Math.sqrt(k)
      g.add(butirKurma(k + i, ujung.clone().add(new T.Vector3(Math.cos(s) * l, 0.09 - k * 0.032, Math.sin(s) * l)), new T.Vector3(-Math.cos(s) * 0.5, 1, -Math.sin(s) * 0.5), 0.95))
    }
  }
  return gabung(g)
}

/** Benar kalau titik ini menutupi pandangan ke pintu sebuah rumah. */
const menutupi = (x: number, z: number) => lapang.filter((l) => l.rumah).some((l) => {
  const q = l.ke ? { x: l.ke[0], z: l.ke[1] } : terdekat(l.x, l.z), dx = q.x - l.x, dz = q.z - l.z, t = Math.max(0, Math.min(1, ((x - l.x) * dx + (z - l.z) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(x - l.x - dx * t, z - l.z - dz * t) < l.jari - 1.5
})
/** Kebun kurma di Madinah dan di kebun Bab 4. Tiga bentuk pohon dipakai berulang-ulang, dan hanya sebagian kecil yang berbuah, supaya ringan. */
export function buatKebun(r: () => number) {
  const grup = new T.Group(), letak: { x: number; z: number }[] = []
  for (let i = 0; i < 4000 && letak.length < 80; i++) {
    const x = campur(-66, 60, r()), z = campur(-140, 146, r())
    // Makin hijau tanahnya, makin rapat pohonnya. Di perkampungan pohonnya jarang, dan di jalan serta pelataran tidak ada.
    if (luar(x, z) < 3 || hijau(x, z) < 0.12 + r() * 0.5 || diLapang(x, z, 1.4) || menutupi(x, z)) continue
    if (letakPos.some((p) => Math.hypot(p.x - x, p.z - z) < 7) || letak.some((l) => Math.hypot(l.x - x, l.z - z) < 5.5)) continue
    letak.push({ x, z })
  }
  // Yang berbuah dipilih yang paling dekat jalan. Butir kurmanya banyak, dan dari jauh tidak kelihatan.
  const BERBUAH = 5, dekat = new Map(letak.map((l) => [l, luar(l.x, l.z)]))
  letak.sort((a, b) => dekat.get(a)! - dekat.get(b)!)
  const o = new T.Object3D()
  // Tiap bentuk dibagi lagi menurut letaknya, supaya kebun yang jauh di belakang pemain tidak ikut digambar.
  for (let v = 0; v < 3; v++) for (const m of pohonKurma([5.2, 4.5, 5.8][v], 31 + v, v === 0).children as T.Mesh[]) {
    for (const [dari, ke] of [[-200, -30], [-30, 62], [62, 200]]) {
      const milik = letak.filter((l, i) => (i < BERBUAH ? 0 : 1 + (i % 2)) === v && l.z >= dari && l.z < ke)
      if (!milik.length) continue
      const banyak = new T.InstancedMesh(m.geometry, m.material, milik.length)
      milik.forEach((l, i) => { o.position.set(l.x, tinggi(l.x, l.z) - 0.1, l.z); o.rotation.y = i * 2.4; o.scale.setScalar(0.88 + hash(i, v) * 0.3); o.updateMatrix(); banyak.setMatrixAt(i, o.matrix) })
      banyak.castShadow = banyak.receiveShadow = true
      banyak.computeBoundingSphere()
      grup.add(banyak)
    }
  }
  return grup
}
