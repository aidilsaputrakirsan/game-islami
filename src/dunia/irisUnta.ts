// Rangka bentuk unta: irisan tiap bagian badannya. Dipakai saat unta digerakkan, dan oleh scripts/pahat-unta.mjs yang memahat kulitnya.

/**
 * Irisan tabung: [x, y, z, lebar, tinggi atas, tinggi bawah, tulang, gelap, punuk, bulat].
 * gelap: 0 = warna badan, 1 = lebih gelap, 2 = warna surai. bulat: 1 = lonjong, makin kecil makin persegi.
 * Angka tulang boleh pecahan: 1.5 berarti kulitnya ikut tulang ke-1 dan ke-2 sama kuat, sehingga sendinya melengkung.
 */
export type Iris = [x: number, y: number, z: number, w: number, a: number, b: number, t: number, g?: number, h?: number, q?: number]

/** Titik di permukaan irisan. Punuk hanya mengangkat bagian atasnya. */
export function titik([x, y, z, w, a, b, , , h = 0, q = 1]: Iris, ty: number, tz: number, sudut: number, tebal = 0) {
  const kotak = (v: number) => Math.sign(v) * Math.abs(v) ** q
  const s = kotak(Math.sin(sudut)), n = s * ((s > 0 ? a : b) + tebal) + h * Math.max(0, s) ** 3
  return [x + kotak(Math.cos(sudut)) * (w + tebal), y + tz * n, z - ty * n] as const
}
/** Arah tabung di irisan ke-i, dilihat dari irisan tetangganya. */
export function arahnya(iris: Iris[], i: number) {
  const p = iris[Math.max(0, i - 1)], q = iris[Math.min(iris.length - 1, i + 1)], n = Math.hypot(q[1] - p[1], q[2] - p[2]) || 1
  return [(q[1] - p[1]) / n, (q[2] - p[2]) / n] as const
}

export const BADAN: Iris[] = [
  [0, 1.8, -1.12, 0.12, 0.12, 0.18, 0],
  [0, 1.74, -1.02, 0.27, 0.28, 0.32, 0],
  [0, 1.7, -0.8, 0.4, 0.42, 0.4, 0],
  [0, 1.68, -0.5, 0.46, 0.46, 0.42, 0, 0, 0.1],
  [0, 1.67, -0.26, 0.49, 0.49, 0.46, 0, 0, 0.4],
  [0, 1.66, -0.04, 0.5, 0.5, 0.5, 0, 0, 0.5],
  [0, 1.65, 0.18, 0.5, 0.5, 0.54, 0, 0, 0.36],
  [0, 1.63, 0.42, 0.48, 0.49, 0.56, 0, 0, 0.1],
  [0, 1.62, 0.7, 0.41, 0.45, 0.53, 0],
  [0, 1.61, 0.94, 0.31, 0.36, 0.4, 0.35],
  [0, 1.6, 1.16, 0.205, 0.25, 0.28, 1],
  [0, 1.65, 1.39, 0.155, 0.195, 0.225, 1.4],
  [0, 1.79, 1.6, 0.128, 0.165, 0.19, 1.8],
  [0, 2.01, 1.75, 0.11, 0.145, 0.165, 2],
  [0, 2.28, 1.82, 0.098, 0.125, 0.145, 2.3],
  [0, 2.55, 1.83, 0.09, 0.112, 0.13, 2.65],
  [0, 2.8, 1.83, 0.085, 0.1, 0.11, 3],
]
/** Tengkorak dan moncong atas. Dahinya lebar, batang hidungnya menyempit, lalu moncongnya melebar lagi dan persegi. */
export const KEPALA: Iris[] = [
  [0, 2.9, 1.68, 0.06, 0.055, 0.07, 3],
  [0, 2.91, 1.75, 0.118, 0.1, 0.13, 3, 0, 0, 0.85],
  [0, 2.92, 1.87, 0.142, 0.112, 0.15, 3, 0, 0, 0.72],
  [0, 2.91, 1.99, 0.152, 0.1, 0.13, 3, 0, 0, 0.62],
  [0, 2.88, 2.08, 0.108, 0.068, 0.1, 3, 0.1, 0, 0.62],
  [0, 2.85, 2.21, 0.09, 0.056, 0.072, 3, 0.25, 0, 0.62],
  [0, 2.835, 2.33, 0.108, 0.07, 0.07, 3, 0.7, 0, 0.55],
  [0, 2.815, 2.44, 0.114, 0.066, 0.078, 3, 1, 0, 0.52],
  [0, 2.79, 2.5, 0.086, 0.042, 0.066, 3, 1.15, 0, 0.6],
]
/** Rahang bawah terpisah dari moncong atasnya, dan lebih pendek. */
export const RAHANG: Iris[] = [
  [0, 2.83, 1.8, 0.075, 0.04, 0.07, 3, 0.3, 0, 0.75],
  [0, 2.785, 1.94, 0.102, 0.05, 0.085, 3, 0.35, 0, 0.7],
  [0, 2.765, 2.12, 0.08, 0.04, 0.062, 3, 0.6, 0, 0.7],
  [0, 2.748, 2.28, 0.09, 0.03, 0.058, 3, 1, 0, 0.62],
  [0, 2.724, 2.39, 0.078, 0.022, 0.052, 3, 1.2, 0, 0.65],
  [0, 2.708, 2.43, 0.05, 0.016, 0.034, 3, 1.25, 0, 0.7],
]
/** Telinga kiri: daun pendek yang berdiri miring ke luar. */
export const TELINGA: Iris[] = [
  [0.1, 2.965, 1.8, 0.036, 0.03, 0.03, 3],
  [0.148, 3.015, 1.785, 0.06, 0.03, 0.03, 3, 0.2],
  [0.188, 3.065, 1.77, 0.058, 0.026, 0.026, 3, 0.6],
  [0.214, 3.11, 1.76, 0.034, 0.02, 0.02, 3, 1],
]
export const EKOR: Iris[] = [
  [0, 1.95, -1.06, 0.06, 0.06, 0.06, 0.3],
  [0, 1.75, -1.17, 0.045, 0.045, 0.045, 1],
  [0, 1.25, -1.2, 0.03, 0.03, 0.03, 1, 0.3],
  [0, 1.1, -1.2, 0.06, 0.06, 0.06, 1, 1.4],
  [0, 0.92, -1.2, 0.07, 0.07, 0.07, 1, 1.9],
  [0, 0.74, -1.19, 0.02, 0.02, 0.02, 1, 2],
]
/** Kaki kiri dari bahu ke telapak. Kaki belakang bersendi ke belakang, seperti unta sungguhan. */
export const KAKI: Record<'depan' | 'belakang', Iris[]> = {
  depan: [
    [0.2, 1.76, 0.6, 0.08, 0.13, 0.13, 0],
    [0.27, 1.55, 0.62, 0.15, 0.2, 0.22, 0.5],
    [0.3, 1.32, 0.64, 0.14, 0.18, 0.2, 1],
    [0.29, 1.06, 0.65, 0.105, 0.125, 0.135, 1],
    [0.28, 0.88, 0.66, 0.085, 0.095, 0.095, 1.15],
    [0.28, 0.76, 0.66, 0.1, 0.115, 0.1, 1.5, 0.45],
    [0.28, 0.63, 0.66, 0.074, 0.08, 0.08, 1.9, 0.1],
    [0.28, 0.38, 0.66, 0.06, 0.064, 0.064, 2],
    [0.28, 0.18, 0.67, 0.07, 0.078, 0.072, 2, 0.15],
    [0.28, 0.09, 0.68, 0.112, 0.112, 0.108, 2, 0.4],
    [0.28, 0.02, 0.68, 0.142, 0.14, 0.13, 2, 0.6],
  ],
  belakang: [
    [0.18, 1.84, -0.64, 0.08, 0.15, 0.13, 0],
    [0.26, 1.66, -0.66, 0.17, 0.27, 0.24, 0.4],
    [0.29, 1.4, -0.67, 0.165, 0.27, 0.25, 1],
    [0.29, 1.16, -0.7, 0.125, 0.19, 0.18, 1],
    [0.28, 0.95, -0.77, 0.09, 0.12, 0.12, 1.1],
    [0.28, 0.78, -0.83, 0.085, 0.09, 0.115, 1.5, 0.35],
    [0.28, 0.63, -0.81, 0.07, 0.075, 0.08, 1.9, 0.1],
    [0.28, 0.38, -0.76, 0.06, 0.064, 0.064, 2],
    [0.28, 0.18, -0.72, 0.07, 0.078, 0.072, 2, 0.15],
    [0.28, 0.09, -0.7, 0.108, 0.108, 0.104, 2, 0.4],
    [0.28, 0.02, -0.7, 0.136, 0.134, 0.126, 2, 0.6],
  ],
}
