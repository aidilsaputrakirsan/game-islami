import * as T from 'three'
import { campur, jepit, pengacak } from './acak'
import { arahnya, BADAN, type Iris, titik } from './irisUnta'
import { bacaPahatan, type Pahatan, SATUAN, susunKulit } from './kulit'
import { PAHATAN } from './pahatanUnta'

// Kulit unta dipahat oleh scripts/pahat-unta.mjs. Bulu panjang dan alas pelananya ditambahkan di sini.

let berkas: Pahatan | undefined

/** Seluruh kulit dan bulu panjangnya menjadi satu mesh yang digerakkan tulang. */
export function buatKulit(warna: string, tulang: T.Bone[]) {
  const terang = new T.Color(warna), gelap = terang.clone().multiplyScalar(0.72), surai = terang.clone().multiply(new T.Color(0.36, 0.3, 0.26)), c = new T.Color()
  const kulit = susunKulit((berkas ??= bacaPahatan(PAHATAN, true)), 4, (g, bayang) => c.copy(terang).lerp(gelap, jepit(g, 0, 1)).lerp(surai, jepit(g - 1, 0, 1)).multiplyScalar(bayang))
  pasangBulu(kulit.ikal)
  return kulit.jadi(tulang, new T.Sphere(new T.Vector3(0, 1.5, 0.4), 2.7))
}

/** Bulu panjang unta Arab: lebat di sepanjang tenggorokan, pendek di tengkuk, dan berjambul di ubun-ubun. Tanpa ini leher dan kepalanya tampak polos seperti tabung. */
function pasangBulu(ikal: (p: T.Vector3, luar: T.Vector3, arus: T.Vector3, tebal: number, t: number, g: number, angkat?: number) => void) {
  const acak = pengacak(17), LEHER = BADAN.slice(10), LANGKAH = 13
  for (let i = 0; i + 1 < LEHER.length; i++) for (let m = 0; m < LANGKAH; m++) {
    const r = LEHER[i].map((v, k) => campur(v ?? 0, LEHER[i + 1][k] ?? 0, m / LANGKAH)) as unknown as Iris, [ty, tz] = arahnya(LEHER, i), kulit = [...r.slice(0, 9), 1] as unknown as Iris
    // Berselang-seling, supaya helainya bertumpuk seperti bulu yang disisir ke bawah.
    for (const geser of m % 2 ? [-0.7, -0.34, 0, 0.34, 0.7] : [-0.9, -0.52, -0.17, 0.17, 0.52, 0.9]) {
      const s = -Math.PI / 2 + geser + (acak() - 0.5) * 0.2, n = 0.25 * (0.6 + acak() * 0.8) * (1 - Math.abs(geser) * 0.45)
      const p = new T.Vector3(...titik(kulit, ty, tz, s, 0.055 * Math.max(0, 1 - geser * geser * 1.3) - 0.008)), luar = new T.Vector3(...titik(kulit, ty, tz, s, 0.5)).sub(p).normalize()
      ikal(p, luar, new T.Vector3((acak() - 0.5) * 0.05, -ty * n, -tz * n).addScaledVector(luar, n * 0.2), 0.0085, r[6], 1.7 + acak() * 0.4 - Math.abs(geser) * 1.35, 0.16)
    }
    // Tengkuknya hanya berbulu pendek dan rapat.
    for (const geser of [-0.3, -0.1, 0.1, 0.3]) {
      const s = Math.PI / 2 + geser + (acak() - 0.5) * 0.2, n = 0.09 * (0.8 + acak() * 0.4), p = new T.Vector3(...titik(kulit, ty, tz, s, -0.01)), luar = new T.Vector3(...titik(kulit, ty, tz, s, 0.5)).sub(p).normalize()
      ikal(p, luar, new T.Vector3((acak() - 0.5) * 0.03, -ty * n, -tz * n).addScaledVector(luar, n * 0.16), 0.009, r[6], 0.6 + acak() * 0.4, 0.15)
    }
  }
  // Jambul di ubun-ubun: helai pendek yang rebah ke segala arah.
  for (let i = 0; i < 80; i++) {
    const a = i * 2.4, l = 0.0112 * Math.sqrt(i), p = new T.Vector3(Math.cos(a) * l, 3.028 - l * l * 2.2, 1.85 + Math.sin(a) * l * 1.5)
    ikal(p, new T.Vector3(Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35).normalize(), new T.Vector3(Math.cos(a) * 0.06, 0.004 + acak() * 0.014 - l * 0.4, Math.sin(a) * 0.075 + 0.02), 0.012, 3, 1.5 + acak() * 0.4, 0.12)
  }
  // Janggut di bawah rahang.
  for (let i = 0; i < 26; i++) {
    const x = ((i % 5) - 2) * 0.025 + (acak() - 0.5) * 0.02, z = 1.86 + (i / 25) * 0.24, n = 0.13 * (0.7 + acak() * 0.5) * (1 - (i / 25) * 0.4)
    ikal(new T.Vector3(x, 2.725 - Math.abs(x) * 0.2, z), new T.Vector3(x * 5, -0.6, 0.5).normalize(), new T.Vector3(x * 0.4, -n, -0.05), 0.013, 3, 1.4 + acak() * 0.4, 0.15)
  }
}

/** Alas pelana yang mengikuti punggung dan punuk. */
export function alasPelana() {
  const { baris, kolom, alas } = (berkas ??= bacaPahatan(PAHATAN, true)), uv: number[] = [], segi: number[] = [], n = kolom + 1
  for (let i = 0; i <= baris; i++) for (let k = 0; k <= kolom; k++) {
    uv.push(k / kolom, i / baris)
    if (i && k) { const d = n * i + k, c = d - 1, b = d - n, a = b - 1; segi.push(a, b, c, b, d, c) }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(Array.from(alas, (v) => v * SATUAN), 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(segi)
  geo.computeVertexNormals()
  return geo
}
