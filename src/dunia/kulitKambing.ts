import * as T from 'three'
import { campur, derau, halus, jepit, pengacak } from './acak'
import { bacaPahatan, type Pahatan, susunKulit } from './kulit'
import { PAHATAN } from './pahatanKambing'

// Kulit kambing dipahat oleh scripts/pahat-kambing.mjs. Tanduk dan janggutnya ditambahkan di sini.
let berkas: Pahatan | undefined
const KEPALA = 2, TANDUK = [[0.03, 1.27, 0.665, 0.021], [0.036, 1.33, 0.66, 0.019], [0.046, 1.39, 0.632, 0.0165], [0.06, 1.43, 0.585, 0.0135], [0.076, 1.44, 0.53, 0.01], [0.09, 1.425, 0.485, 0.0055]]

/** Seluruh kambing satu mesh, jadi HP cukup satu kali menggambarnya. anak = belum bertanduk dan belum berjanggut. */
export function buatKulitKambing(warna: string, benih: number, tulang: T.Bone[], anak: boolean) {
  const r = pengacak(benih * 31 + 7), dasar = new T.Color(warna), { l: cerah } = dasar.getHSL({ h: 0, s: 0, l: 0 }), pola = Math.floor(r() * 3), geser = r() * 50
  // Kambing berwarna muda berbelang cokelat, dan yang tua berbelang krem. Kuku dan ujung moncongnya selalu gelap.
  const gelap = dasar.clone().multiplyScalar(0.7), ujung = new T.Color('#3b2d25'), belang = new T.Color(cerah > 0.55 ? '#80583c' : '#d8c6a5'), c = new T.Color()
  const kulit = susunKulit((berkas ??= bacaPahatan(PAHATAN)), 4, (g, bayang, x, y, z) => {
    c.copy(dasar)
    const depan = halus(0.3, 0.46, z + 0.05 * derau(x * 9 + geser, y * 9)), noda = halus(0.08, 0.2, derau(Math.abs(x) * 2 + z * 3.4 + geser, y * 3 - geser + Math.sign(x) * 3))
    if (pola === 1) c.lerp(belang, depan * 0.9)
    else if (pola === 2) c.lerp(belang, noda * (1 - depan) * 0.85)
    // Kaki dan moncongnya lebih tua. g sampai 2 di kukunya.
    c.lerp(gelap, jepit(g, 0, 1) * 0.8).lerp(ujung, jepit(g - 1, 0, 1))
    return c.multiplyScalar(bayang)
  })
  if (!anak) {
    const tanduk = new T.Color('#6d5c4b'), n = 6
    for (const s of [-1, 1]) {
      let lama: number[] = []
      TANDUK.forEach(([x, y, z, t], i) => {
        const p = TANDUK[Math.max(0, i - 1)], q = TANDUK[Math.min(TANDUK.length - 1, i + 1)], maju = new T.Vector3((q[0] - p[0]) * s, q[1] - p[1], q[2] - p[2]).normalize(), sisi = new T.Vector3(1, 0, 0).cross(maju).normalize(), atas = maju.clone().cross(sisi)
        const kini = Array.from({ length: n }, (_, k) => {
          const a = (k / n) * Math.PI * 2, arah = sisi.clone().multiplyScalar(Math.cos(a)).addScaledVector(atas, Math.sin(a))
          return kulit.tambah([x * s + arah.x * t, y + arah.y * t, z + arah.z * t], arah.toArray(), KEPALA, KEPALA, 0, tanduk.clone().multiplyScalar(campur(0.62, 1.1, i / 5) * (i % 2 ? 0.86 : 1)), 1)
        })
        if (lama.length) for (let k = 0; k < n; k++) { const j = (k + 1) % n; kulit.segi.push(lama[k], lama[j], kini[k], lama[j], kini[j], kini[k]) }
        lama = kini
      })
    }
    // Janggut di bawah dagunya.
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 0.014, z = 0.862 + (i / 8) * 0.045
      kulit.ikal(new T.Vector3(x, 1.09 - (z - 0.862) * 0.5, z), new T.Vector3(x * 8, -0.3, 0.9).normalize(), new T.Vector3(x * 0.5, -0.115 * (0.7 + r() * 0.5), -0.035 + r() * 0.02), 0.011, KEPALA, 0.5 + r() * 0.5, 0.12, KEPALA)
    }
  }
  return kulit.jadi(tulang, new T.Sphere(new T.Vector3(0, 0.7, 0.1), 1.05))
}
