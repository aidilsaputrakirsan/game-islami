// Memahat kulit unta menjadi satu permukaan yang menyatu, lalu menyimpannya ke src/dunia/pahatanUnta.ts.
// Bentuk dasarnya dari src/dunia/irisUnta.ts, ditambah otot, punuk, bantalan lutut, dan jari kaki di bawah ini.
// Jalankan setelah salah satunya berubah: node scripts/pahat-unta.mjs
import { writeFile } from 'node:fs/promises'
import { MeshoptSimplifier } from 'meshoptimizer'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { arahnya, BADAN, KEPALA, RAHANG, TELINGA, EKOR, KAKI } = await server.ssrLoadModule('/src/dunia/irisUnta.ts')
const { halus, jepit, campur } = await server.ssrLoadModule('/src/dunia/acak.ts')
await server.close()

// ---------- Jarak ke permukaan. Unta setangkup, jadi hanya sisi kirinya (x positif) yang dihitung. ----------
/** Irisan yang jarang dihaluskan menjadi rapat, supaya lekuknya mengalir dan tidak patah di tiap irisan. */
function rapatkan(iris, n = 7) {
  const isi = iris.map((r) => Array.from({ length: 10 }, (_, k) => r[k] ?? (k === 9 ? 1 : 0))), hasil = []
  for (let i = 0; i + 1 < isi.length; i++) for (let j = 0; j < n; j++) {
    const a = isi[Math.max(0, i - 1)], b = isi[i], c = isi[i + 1], d = isi[Math.min(isi.length - 1, i + 2)], t = j / n
    const jarak = (p, q) => Math.max(1e-4, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])), ab = jarak(a, b), bc = jarak(b, c), cd = jarak(c, d)
    hasil.push(b.map((v, k) => {
      const m1 = i ? ((v - a[k]) / ab * bc + (c[k] - v) / bc * ab) / (ab + bc) * bc : c[k] - v, m2 = i + 2 < isi.length ? ((c[k] - v) / bc * cd + (d[k] - c[k]) / cd * bc) / (bc + cd) * bc : c[k] - v
      const t2 = t * t, t3 = t2 * t
      return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m2
    }))
  }
  return [...hasil, isi.at(-1)]
}
/** Tabung dari irisan. rantai = nomor tulang untuk tiap langkah angka tulangnya. */
function tabung(iris, rantai) {
  const r = rapatkan(iris), ruas = [], batas = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
  for (let i = 0; i + 1 < r.length; i++) {
    const a = r[i], b = r[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d)
    // Arah irisannya hanya miring ke depan dan belakang, sama seperti di `titik`.
    const n = Math.hypot(d[1], d[2]) || 1
    ruas.push({ a, b, d, l2: l * l, ty: d[1] / n, tz: d[2] / n })
    for (const q of [a, b]) { const m = Math.max(q[3], q[4], q[5]); for (let k = 0; k < 3; k++) { batas[k] = Math.min(batas[k], q[k] - m); batas[k + 3] = Math.max(batas[k + 3], q[k] + m) } }
  }
  return (x, y, z, dekat) => {
    const luar = Math.hypot(Math.max(0, batas[0] - x, x - batas[3]), Math.max(0, batas[1] - y, y - batas[4]), Math.max(0, batas[2] - z, z - batas[5]))
    if (luar > dekat) return { d: luar, t: 0, g: 0, rantai }
    let min = Infinity, t = 0, g = 0
    for (const s of ruas) {
      const px = x - s.a[0], py = y - s.a[1], pz = z - s.a[2], f = jepit((px * s.d[0] + py * s.d[1] + pz * s.d[2]) / s.l2, 0, 1), c = (k) => s.a[k] + (s.b[k] - s.a[k]) * f
      const vx = px - s.d[0] * f, vy = py - s.d[1] * f, vz = pz - s.d[2] * f, n = vy * s.tz - vz * s.ty, maju = vy * s.ty + vz * s.tz
      const w = c(3), h = n > 0 ? c(4) : c(5), q = 2 / c(9), tutup = 0.45 * Math.min(w, h)
      const e = (Math.abs(vx / w) ** q + Math.abs(n / h) ** q) ** (1 / q), i = Math.hypot(e, maju / tutup), r = Math.hypot(vx, n, maju), v = i < 1e-3 ? -Math.min(w, h) : r * (1 - 1 / i)
      if (v < min) { min = v; t = c(6); g = c(7) }
    }
    return { d: min, t, g, rantai }
  }
}
/** Bola lonjong, dengan putaran di sekitar sumbu x. */
const lonjong = (p, r, rantai, t = 0, g = 0, putar = 0) => {
  const c = Math.cos(putar), s = Math.sin(putar)
  return (x, y, z) => {
    const u = x - p[0], v0 = y - p[1], w0 = z - p[2], v = v0 * c + w0 * s, w = w0 * c - v0 * s
    const k0 = Math.hypot(u / r[0], v / r[1], w / r[2]), k1 = Math.hypot(u / r[0] ** 2, v / r[1] ** 2, w / r[2] ** 2)
    return { d: k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1, t, g, rantai }
  }
}

// Nomor tulang sama dengan urutan pembuatannya di buatUnta: badan, leher, tengkuk, kepala, ekor, lalu paha dan betis tiap kaki.
const LEHER = [0, 1, 2, 3], DEPAN = [0, 7, 8], BELAKANG = [0, 11, 12]
const polos = BADAN.map((r) => { const s = [...r]; s[8] = 0; return s })
/** Gumpalan bulu di sepanjang tenggorokan. Helaiannya ditambahkan di src/dunia/kulitUnta.ts. */
const TEBAL = [0.5, 0.85, 1, 1, 1, 1, 0.9, 0.6]
const SURAI = BADAN.slice(9).map((r, i) => { const [ty, tz] = arahnya(BADAN, i + 9), n = -r[5] * 0.9, k = TEBAL[i]; return [0, r[1] + tz * n, r[2] - ty * n, 0.094 * k, 0.08 * k, 0.085 * k, r[6], 2] })
/** [bentuk, seberapa lebar peralihannya ke bentuk sebelumnya]. */
const BAGIAN = [
  [tabung(polos, LEHER), 0],
  // Punuk: kerucut membulat yang sedikit condong ke belakang.
  [lonjong([0, 2.08, -0.1], [0.32, 0.5, 0.46], LEHER, 0, 0.25, -0.12), 0.2],
  [lonjong([0, 2.36, -0.13], [0.2, 0.3, 0.27], LEHER, 0, 0.95, -0.12), 0.16],
  // Tulang belikat, otot dada, pinggul, dan tulang punggung di atas ekor.
  [lonjong([0.27, 1.74, 0.6], [0.17, 0.34, 0.2], LEHER, 0, 0, 0.3), 0.12],
  [lonjong([0.13, 1.42, 0.9], [0.17, 0.2, 0.17], LEHER, 0.15), 0.12],
  [lonjong([0.24, 1.84, -0.74], [0.17, 0.24, 0.26], LEHER, 0, 0, -0.35), 0.12],
  [lonjong([0, 1.98, -0.72], [0.12, 0.12, 0.34], LEHER, 0, 0.1, -0.22), 0.14],
  // Bantalan dada, tempat unta bertumpu saat duduk.
  [lonjong([0, 1.12, 0.52], [0.16, 0.085, 0.19], LEHER, 0, 0.8), 0.07],
  [tabung(EKOR, [0, 4]), 0.05],
  [tabung(KAKI.depan, DEPAN), 0.13],
  [tabung(KAKI.belakang, BELAKANG), 0.15],
  // Lengan atas, bantalan siku, dan lutut depan yang menonjol.
  [lonjong([0.31, 1.36, 0.6], [0.11, 0.24, 0.17], DEPAN, 1, 0, 0.1), 0.09],
  [lonjong([0.27, 1.17, 0.5], [0.06, 0.08, 0.07], DEPAN, 1, 0.7), 0.05],
  [lonjong([0.28, 0.77, 0.725], [0.082, 0.1, 0.06], DEPAN, 1.5, 1.3), 0.05],
  // Paha belakang yang tebal, lalu tumit yang runcing ke belakang.
  [lonjong([0.29, 1.52, -0.72], [0.15, 0.31, 0.25], BELAKANG, 0.8, 0, -0.1), 0.11],
  [lonjong([0.28, 0.83, -0.91], [0.045, 0.1, 0.05], BELAKANG, 1.45, 0.9, 0.2), 0.05],
  // Buku kaki, lalu telapak yang lebar dengan dua jari dan kukunya.
  ...[[0.68, DEPAN], [-0.7, BELAKANG]].flatMap(([z, r]) => [
    [lonjong([0.28, 0.2, z], [0.078, 0.07, 0.085], r, 2, 0.2), 0.05],
    ...[-1, 1].flatMap((s) => [
      [lonjong([0.28 + 0.066 * s, 0.05, z + 0.065], [0.08, 0.062, 0.128], r, 2, 0.5), 0.03],
      [lonjong([0.28 + 0.07 * s, 0.055, z + 0.178], [0.036, 0.032, 0.036], r, 2, 1.8), 0.01],
    ]),
  ]),
  [tabung(KEPALA, LEHER), 0.045],
  // Tulang pipi, supaya kepalanya tidak seperti lanjutan leher.
  [lonjong([0.085, 2.86, 1.88], [0.055, 0.085, 0.12], LEHER, 3), 0.04],
  [lonjong([0.05, 2.81, 1.94], [0.075, 0.115, 0.15], LEHER, 3), 0.05],
  // Mulutnya tidak dirinci: rahang dan moncongnya menyatu, dan bibir atasnya sedikit menjuntai.
  [tabung(RAHANG, LEHER), 0.05],
  [lonjong([0, 2.8, 2.18], [0.108, 0.088, 0.3], LEHER, 3, 0.35), 0.05],
  [lonjong([0, 2.885, 2.16], [0.075, 0.05, 0.22], LEHER, 3, 0.1, 0.24), 0.05],
  [lonjong([0, 2.755, 2.44], [0.082, 0.055, 0.055], LEHER, 3, 0.95), 0.05],
  [tabung(SURAI, LEHER), 0.07],
  [tabung(TELINGA, LEHER), 0.02],
]
/** Gabungan semua bagian. isi = true kalau tulang dan warnanya juga diperlukan. */
function medan(x, y, z, isi) {
  x = Math.abs(x)
  let d = Infinity
  const semua = isi ? [] : null
  for (const [f, k] of BAGIAN) {
    const h = f(x, y, z, 0.35)
    if (d === Infinity) d = h.d
    else { const e = Math.max(0, k - Math.abs(d - h.d)) / (k || 1); d = Math.min(d, h.d) - (e * e * k) / 4 }
    semua?.push([h, k])
  }
  // Telapaknya rata dengan tanah.
  d = Math.max(d, -y)
  return isi ? { d, semua } : d
}
const kemiringan = (x, y, z, e = 0.004) => {
  const g = [medan(x + e, y, z) - medan(x - e, y, z), medan(x, y + e, z) - medan(x, y - e, z), medan(x, y, z + e) - medan(x, y, z - e)], n = Math.hypot(...g) || 1
  return g.map((v) => v / n)
}

// ---------- Permukaannya dijadikan segitiga. Satu titik di tiap petak yang dilewati permukaan. ----------
const P = 0.021, NX = Math.ceil(0.62 / P) + 1, Y0 = -0.03, NY = Math.ceil(3.25 / P), Z0 = -1.4, NZ = Math.ceil(4.05 / P)
// Petak pertama mengapit bidang tengah, jadi titiknya tepat di x = 0 dan belahan cerminnya menyambung.
const gx = (i) => (i - 0.5) * P, gy = (j) => Y0 + j * P, gz = (k) => Z0 + k * P, di = (i, j, k) => i + NX * (j + NY * k)
const nilai = new Float32Array(NX * NY * NZ)
// Jauh dari permukaan cukup dihitung sekali untuk satu blok.
const B = 6
for (let k = 0; k < NZ; k += B) for (let j = 0; j < NY; j += B) for (let i = 0; i < NX; i += B) {
  const jauh = medan(gx(i + B / 2), gy(j + B / 2), gz(k + B / 2)), lewat = Math.abs(jauh) > B * P * 1.6
  for (let c = k; c < Math.min(NZ, k + B); c++) for (let b = j; b < Math.min(NY, j + B); b++) for (let a = i; a < Math.min(NX, i + B); a++) nilai[di(a, b, c)] = lewat ? jauh : medan(gx(a), gy(b), gz(c))
}
const titikDi = new Map(), pos = [], muka = []
const SUDUT = Array.from({ length: 8 }, (_, n) => [n & 1, (n >> 1) & 1, n >> 2]), RUSUK = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
for (let k = 0; k + 1 < NZ; k++) for (let j = 0; j + 1 < NY; j++) for (let i = 0; i + 1 < NX; i++) {
  const v = SUDUT.map(([a, b, c]) => nilai[di(i + a, j + b, k + c)])
  if (v.every((n) => n > 0) || v.every((n) => n <= 0)) continue
  let n = 0, x = 0, y = 0, z = 0
  for (const [a, b] of RUSUK) if (v[a] > 0 !== v[b] > 0) { const t = v[a] / (v[a] - v[b]), p = SUDUT[a], q = SUDUT[b]; x += p[0] + (q[0] - p[0]) * t; y += p[1] + (q[1] - p[1]) * t; z += p[2] + (q[2] - p[2]) * t; n++ }
  let p = [gx(i) + (x / n) * P, gy(j) + (y / n) * P, gz(k) + (z / n) * P]
  // Didekatkan lagi ke permukaan yang sebenarnya.
  for (let u = 0; u < 3; u++) { const d = medan(...p), g = kemiringan(...p); p = p.map((c, m) => c - g[m] * jepit(d, -P / 2, P / 2)) }
  if (i === 0) p[0] = 0
  titikDi.set(di(i, j, k), pos.length / 3)
  pos.push(Math.max(0, p[0]), Math.max(0, p[1]), p[2])
}
for (let k = 1; k + 1 < NZ; k++) for (let j = 1; j + 1 < NY; j++) for (let i = 0; i + 1 < NX; i++) {
  const a = nilai[di(i, j, k)] > 0
  const segi = (b, sudut) => { const n = nilai[b] > 0; if (a === n) return; const q = sudut.map((s) => titikDi.get(s)); if (q.some((s) => s === undefined)) return; const [e, f, g, h] = a ? q : [q[0], q[3], q[2], q[1]]; muka.push(e, g, f, e, h, g) }
  if (i + 1 < NX - 1) segi(di(i + 1, j, k), [di(i, j - 1, k - 1), di(i, j, k - 1), di(i, j, k), di(i, j - 1, k)])
  // Rusuk di bidang tengah hanya punya petak di satu sisi, jadi mukanya dibuat dari i = 1.
  if (i > 0) { segi(di(i, j + 1, k), [di(i - 1, j, k - 1), di(i - 1, j, k), di(i, j, k), di(i, j, k - 1)]); segi(di(i, j, k + 1), [di(i - 1, j - 1, k), di(i, j - 1, k), di(i, j, k), di(i - 1, j, k)]) }
}
await MeshoptSimplifier.ready
const SASARAN = +(process.argv[2] ?? 6200)
const [tipis, galat] = MeshoptSimplifier.simplify(new Uint32Array(muka), new Float32Array(pos), 3, SASARAN * 3, 0.02, ['LockBorder'])
const pakai = new Map(), urut = [...tipis].map((n) => { if (!pakai.has(n)) pakai.set(n, pakai.size); return pakai.get(n) })

// ---------- Tulang, warna, dan bayangan di tiap titik. ----------
const N = pakai.size, isi = { letak: new Int16Array(N * 3), arah: new Int8Array(N * 3), tulang: new Uint8Array(N * 2), rupa: new Uint8Array(N * 3) }
for (const [lama, n] of pakai) {
  const p = [pos[lama * 3], pos[lama * 3 + 1], pos[lama * 3 + 2]], g = kemiringan(...p), { semua } = medan(...p, true)
  if (p[0] === 0) { const l = Math.hypot(g[1], g[2]) || 1; g[0] = 0; g[1] /= l; g[2] /= l }
  // Titik di dekat sambungan mengikuti tulang kedua bagiannya, sebanding dengan dekatnya.
  const bobot = new Map(), dekat = Math.min(...semua.map(([h]) => h.d))
  let warna = 0, jumlah = 0
  for (const [h] of semua) {
    const w = Math.exp(-(h.d - dekat) / 0.028)
    if (w < 0.004) continue
    const i = Math.min(Math.floor(h.t + 1e-6), h.rantai.length - 1), j = Math.min(i + 1, h.rantai.length - 1), f = jepit(h.t - i, 0, 1)
    bobot.set(h.rantai[i], (bobot.get(h.rantai[i]) ?? 0) + w * (1 - f))
    if (f) bobot.set(h.rantai[j], (bobot.get(h.rantai[j]) ?? 0) + w * f)
    warna += h.g * w; jumlah += w
  }
  const [a, b] = [...bobot].sort((u, v) => v[1] - u[1]), bagi = b ? b[1] / (a[1] + b[1]) : 0
  // Bayangan di lekukan: seberapa sempit ruang di depan permukaannya.
  let tutup = 0
  for (let s = 1; s <= 6; s++) { const l = 0.035 * s * s ** 0.35; tutup += Math.max(0, l - medan(p[0] + g[0] * l, p[1] + g[1] * l, p[2] + g[2] * l)) / l / s ** 0.8 }
  let terang = campur(1, 0.42, jepit(tutup / 2.6, 0, 1))
  // Perut, bagian dalam kaki, dan tenggorokan lebih muda. Punggung, punuk, dan tengkuk lebih tua.
  const [x, y, z] = p, badan = y > 1 && z < 1.3
  warna /= jumlah
  if (badan) { terang *= 1 + 0.1 * halus(0.1, -0.8, g[1]); warna += 0.22 * halus(0.35, 1, g[1]) }
  if (z >= 1.1 && y < 2.75) warna += 0.3 * halus(0.1, -0.9, g[2]) * halus(1.7, 2.1, y)
  if (y < 1.25) { terang *= 1 + 0.1 * halus(0.3, -0.8, g[0] * Math.sign(x - 0.28 || 1)); warna += 0.14 * halus(0.75, 0.1, y) }
  isi.letak.set(p.map((v) => Math.round(v * 8000)), n * 3)
  isi.arah.set(g.map((v) => Math.round(v * 127)), n * 3)
  isi.tulang.set([a[0], b ? b[0] : a[0]], n * 2)
  isi.rupa.set([Math.round(bagi * 255), Math.round(jepit(warna / 2, 0, 1) * 255), Math.round(jepit(terang / 1.25, 0, 1) * 255)], n * 3)
}

// ---------- Alas pelana mengikuti punggung yang sudah dipahat. ----------
const BARIS = 12, KOLOM = 26, alas = new Int16Array((BARIS + 1) * (KOLOM + 1) * 3)
for (let i = 0; i <= BARIS; i++) for (let k = 0; k <= KOLOM; k++) {
  // Sinar dari tengah badan ke luar, dan titiknya sedikit di atas kulit.
  const z = campur(-0.56, 0.5, i / BARIS), s = -0.24 + (k / KOLOM) * (Math.PI + 0.48), u = [Math.cos(s), Math.sin(s)]
  const luar = (r) => medan(u[0] * r, 1.72 + u[1] * r, z) > 0.03
  let r = 0.2
  while (!luar(r)) r += 0.01
  for (let n = 0, l = 0.005; n < 8; n++, l /= 2) r += luar(r) ? -l : l
  alas.set([u[0] * r, 1.72 + u[1] * r, z].map((v) => Math.round(v * 8000)), (i * (KOLOM + 1) + k) * 3)
}

const kepala = new Uint16Array([N, urut.length, BARIS, KOLOM]), sambung = [kepala, isi.letak, alas, new Uint16Array(urut), isi.arah, isi.tulang, isi.rupa].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)), semua = Buffer.concat(sambung)
await writeFile(new URL('../src/dunia/pahatanUnta.ts', import.meta.url), `// Dibuat oleh scripts/pahat-unta.mjs, jangan diubah dengan tangan. Isinya angka-angka bentuk unta dalam base64, dibaca oleh kulitUnta.ts.\nexport const PAHATAN = '${semua.toString('base64')}'\n`)
console.log(`${muka.length / 3} segitiga dipahat, disimpan ${urut.length / 3} (separuh badan), ${N} titik, galat ${galat.toFixed(4)}, ${(semua.length / 1024).toFixed(0)} KB`)
