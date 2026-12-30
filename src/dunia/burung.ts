import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { campur, halus, hash } from './acak'

/** Badan burung kecil yang menghadap +z: badan, kepala, paruh, dan ekor. Polos, tanpa mata. */
function badanBurung() {
  const w = new T.Color(), warnai = (g: T.BufferGeometry, atas: string, bawah: string) => {
    const o = g.index ? g.toNonIndexed() : g, p = o.attributes.position, c = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) w.set(bawah).lerp(new T.Color(atas), halus(-0.03, 0.035, p.getY(i))).toArray(c, i * 3)
    o.deleteAttribute('uv')
    return o.setAttribute('color', new T.BufferAttribute(c, 3))
  }
  return mergeGeometries([
    warnai(new T.SphereGeometry(0.1, 12, 9).scale(0.72, 0.74, 1.4), '#a98a6c', '#fff4e2'),
    warnai(new T.SphereGeometry(0.056, 11, 8).translate(0, 0.072, 0.125), '#a08063', '#f3dfc6'),
    warnai(new T.ConeGeometry(0.016, 0.055, 6).rotateX(Math.PI / 2).translate(0, 0.066, 0.2), '#d18f3c', '#d18f3c'),
    warnai(new T.BoxGeometry(0.066, 0.012, 0.19).translate(0, 0.012, -0.2), '#7d6350', '#c9b198'),
  ])
}
/** Satu sayap yang direntangkan ke +x. */
function sayapBurung() {
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.07, 0, 0, -0.07, 0.15, 0.012, 0.055, 0.15, 0.012, -0.075, 0.31, 0, -0.06], 3)).setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3])
  g.computeVertexNormals()
  return g
}

/** Sedikit lebih besar dari burung kecil yang sebenarnya, supaya terlihat di layar HP. */
const BESAR = 1.75
/** Lama terbang dari kejauhan sampai hinggap, dalam detik. */
const DATANG = 3.6
/**
 * Beberapa burung kecil yang datang dan hinggap di pelepah kurma. Semuanya digambar dengan dua panggilan saja, supaya ringan.
 * hinggap = letak kakinya. Burungnya berangkat dari belakang pohon, jadi tidak melintas di depan pemain.
 */
export function buatBurung(hinggap: T.Vector3[], ke: T.Vector3) {
  const n = hinggap.length, grup = new T.Group(), o = new T.Object3D(), s = new T.Object3D(), v = new T.Vector3()
  const badan = new T.InstancedMesh(badanBurung(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), n), sayap = new T.InstancedMesh(sayapBurung(), new T.MeshStandardMaterial({ color: '#8c6f57', roughness: 1, side: T.DoubleSide }), n * 2)
  badan.castShadow = true
  badan.frustumCulled = sayap.frustumCulled = false
  grup.add(badan, sayap)
  o.add(s)
  o.scale.setScalar(BESAR)
  const semua = hinggap.map((p, i) => {
    const jauh = p.clone().addScaledVector(ke, -26 - hash(i, 3) * 8).add(new T.Vector3((hash(i, 4) - 0.5) * 16, 7 + hash(i, 5) * 5, 0))
    return { p, jauh, tunda: i * 0.38, arah: Math.atan2(ke.x, ke.z) + (hash(i, 6) - 0.5) * 2.2 }
  })
  /** Kapan mulai berangkat. Infinity = belum datang, dan -Infinity = sudah lama hinggap. */
  let sejak = Infinity, berangkat = false, tenang = false
  const letakkan = (jam: number) => semua.forEach(({ p, jauh, tunda, arah }, i) => {
    const t = halus(0, 1, (jam - sejak - tunda) / DATANG), terbang = t < 1
    o.position.lerpVectors(jauh, p, t).y += Math.sin(t * Math.PI) * 1.1
    // Setelah hinggap, sesekali menunduk atau menoleh sebentar.
    const ulah = Math.sin(jam * 0.9 + i * 2.1), tunduk = terbang ? 0 : halus(0.72, 0.95, ulah) * 0.5, toleh = terbang ? 0 : halus(0.6, 0.9, -ulah) * 0.7
    v.subVectors(p, jauh)
    const mau = Math.atan2(v.x, v.z), beda = Math.atan2(Math.sin(arah - mau), Math.cos(arah - mau))
    o.rotation.set(tunduk - 0.3 * halus(0.95, 1, t) + campur(-0.05, -0.25, halus(0.8, 0.97, t)) * +terbang, mau + beda * halus(0.86, 1, t) + toleh, 0, 'YXZ')
    o.updateMatrixWorld()
    badan.setMatrixAt(i, o.matrixWorld)
    // Sayapnya mengepak selama terbang, lalu terlipat di sisi badannya.
    const kepak = Math.sin(jam * 17 + i * 1.7) * 0.75, lipat = halus(0.965, 1, t)
    for (const [k, sisi] of [1, -1].entries()) {
      s.position.set(sisi * campur(0.055, 0.068, lipat), campur(0.045, 0.03, lipat), campur(0.02, 0.075, lipat))
      // Terlipat, sayapnya berdiri menutupi sisi badan, dengan ujungnya di dekat ekor.
      s.rotation.set(lipat * 1.15, lipat * sisi * 1.5, sisi * campur(kepak, 0, lipat), 'YXZ')
      s.scale.set(sisi * campur(1, 0.8, lipat), 1, campur(1, 0.72, lipat))
      s.updateMatrixWorld()
      sayap.setMatrixAt(i * 2 + k, s.matrixWorld)
    }
  })
  grup.visible = false
  return {
    grup,
    /** langsung = sudah hinggap, tanpa terlihat datang. */
    datang(langsung: boolean) { if (grup.visible) return; if (langsung) sejak = -Infinity; else berangkat = true; grup.visible = true; tenang = false },
    pergi() { grup.visible = berangkat = false; sejak = Infinity },
    /** Benar kalau semuanya sudah hinggap. */
    get hinggap() { return tenang },
    gerak(jam: number) {
      if (!grup.visible) return
      if (berangkat) { sejak = jam; berangkat = false }
      letakkan(jam)
      tenang = jam - sejak > DATANG + n * 0.38
      badan.instanceMatrix.needsUpdate = sayap.instanceMatrix.needsUpdate = true
    },
  }
}
