import * as T from 'three'
import { campur, halus, hash } from './acak'
import { terdekat, tinggi } from './medan'

/** Muka laut. Semua tanah lebih tinggi dari ini, dan semua dasar lautnya lebih rendah. */
export const MUKA_LAUT = -0.55
/** Laut di sebelah kiri jalan yang melebar sampai cakrawala, dengan buih di tepinya. */
export function buatLaut() {
  const grup = new T.Group(), N = 26, M = 76, pos: number[] = [], warna: number[] = [], idx: number[] = [], c = new T.Color(), dangkal = new T.Color('#86c9bd'), dalam = new T.Color('#2f7f9f')
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    // Kisinya rapat di dekat pantai, dan renggang di kejauhan.
    const d = 640 * Math.pow(i / N, 2.2), x = 8 - d, z = campur(-160 - d * 0.7, 160 + d * 0.7, j / M), goyah = i > 1 ? 0.16 : 0
    const tepi = Math.abs(x) < 160 && Math.abs(z) < 160 ? MUKA_LAUT - tinggi(x, z) : 5
    pos.push(x + (hash(i, j) - 0.5) * goyah * 8, MUKA_LAUT + (hash(i, j + 900) - 0.5) * goyah, z)
    c.copy(dangkal).lerp(dalam, halus(0.2, 3.4, tepi)).multiplyScalar(0.95 + hash(j, i) * 0.1).toArray(warna, warna.length)
    if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(warna, 3)).setIndex(idx)
  geo.computeVertexNormals()
  const air = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.42, side: T.DoubleSide }))
  air.receiveShadow = true

  const tepi: number[] = [], sisi: number[] = []
  let n = 0
  for (let z = 146; z > -146; z -= 1.4) {
    const x0 = terdekat(0, z).x
    let x = x0 - 8
    while (x > x0 - 60 && tinggi(x, z) > MUKA_LAUT) x -= 0.25
    if (x <= x0 - 60) { n = 0; continue }
    const l = 0.5 + 0.35 * hash(n, 7) + 0.25 * Math.sin(z * 0.9)
    tepi.push(x - l, 0, z, x + l * 0.8, 0, z)
    if (n++) { const a = tepi.length / 3 - 4; sisi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  }
  const buih = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tepi, 3)).setIndex(sisi), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }))
  buih.position.y = MUKA_LAUT + 0.1
  grup.add(air, buih)
  return {
    grup,
    gerak(jam: number, waktu: number) {
      const a = Math.sin(jam * 0.75)
      air.position.y = a * 0.035
      buih.position.set(-0.3 + a * 0.45, MUKA_LAUT + 0.1 + a * 0.035, 0)
      // Buihnya ikut redup di malam hari, karena bahannya tidak terkena cahaya.
      buih.material.opacity = (0.34 + 0.2 * a) * campur(0.25, 1, halus(0.2, 0.9, waktu))
    },
  }
}

/** Beberapa burung laut yang berputar di atas air. Bentuknya hanya sayap dan badan, tanpa wajah. */
export function buatCamar(pusat: readonly { x: number; z: number }[]) {
  const grup = new T.Group(), bahan = new T.MeshStandardMaterial({ color: '#f7f4ec', roughness: 1, flatShading: true, side: T.DoubleSide }), badan = new T.OctahedronGeometry(0.2, 0).scale(0.7, 0.6, 2.2)
  const sayap = [-1, 1].map((s) => {
    // Sayapnya menekuk di tengah, dan ujungnya meruncing ke belakang.
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.22, 0, 0, -0.2, s * 0.62, 0.12, 0.16, s * 0.62, 0.12, -0.16, s * 1.45, 0, -0.3], 3)).setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3])
    g.computeVertexNormals()
    return g
  })
  const burung = pusat.flatMap((p, k) => [0, 1, 2].map((i) => {
    const g = new T.Group(), s = sayap.map((geo) => new T.Mesh(geo, bahan))
    g.add(new T.Mesh(badan, bahan), ...s)
    g.scale.setScalar(0.8 + hash(k, i) * 0.35)
    grup.add(g)
    return { g, s, p, jari: 6 + i * 3.4 + hash(i, k) * 2, naik: 6.5 + i * 1.7 + hash(k + 5, i), awal: i * 2.3 + k * 1.1, arah: (i + k) % 2 ? 1 : -1 }
  }))
  return {
    grup,
    gerak(jam: number) {
      burung.forEach(({ g, s, p, jari, naik, awal, arah }, i) => {
        const a = awal + jam * arah * (3.4 / jari)
        g.position.set(p.x + Math.cos(a) * jari * 1.5, naik + Math.sin(jam * 0.6 + awal) * 0.6, p.z + Math.sin(a) * jari)
        g.rotation.set(0, Math.atan2(-Math.sin(a) * 1.5 * arah, Math.cos(a) * arah), -0.28 * arah, 'YXZ')
        // Mengepak beberapa kali, lalu melayang.
        const kepak = Math.sin(jam * 7 + i) * halus(-0.1, 0.5, Math.sin(jam * 0.55 + i * 1.9)) * 0.5 + 0.12
        s[0].rotation.z = -kepak
        s[1].rotation.z = kepak
      })
    },
  }
}
