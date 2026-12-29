// Memahat kulit unta menjadi satu permukaan yang menyatu, lalu menyimpannya ke src/dunia/pahatanUnta.ts.
// Bentuk dasarnya dari src/dunia/irisUnta.ts, ditambah otot, punuk, bantalan lutut, dan jari kaki di bawah ini. Alatnya ada di pahat.mjs.
// Jalankan setelah salah satunya berubah: node scripts/pahat-unta.mjs
import { writeFile } from 'node:fs/promises'
import { campur, gabungBita, halus, lonjong, muat, pahat, tabung } from './pahat.mjs'

const [{ arahnya, BADAN, KEPALA, RAHANG, TELINGA, EKOR, KAKI }] = await muat('/src/dunia/irisUnta.ts')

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
const { medan, titik: N, urut, isi, galat, asal } = await pahat({
  bagian: BAGIAN, P: 0.021, kotak: { lebar: 0.62, tinggi: 3.25, belakang: -1.4, panjang: 4.05 }, sasaran: +(process.argv[2] ?? 6200),
  rupa(p, g, warna, terang) {
    // Perut, bagian dalam kaki, dan tenggorokan lebih muda. Punggung, punuk, dan tengkuk lebih tua.
    const [x, y, z] = p, badan = y > 1 && z < 1.3
    if (badan) { terang *= 1 + 0.1 * halus(0.1, -0.8, g[1]); warna += 0.22 * halus(0.35, 1, g[1]) }
    if (z >= 1.1 && y < 2.75) warna += 0.3 * halus(0.1, -0.9, g[2]) * halus(1.7, 2.1, y)
    if (y < 1.25) { terang *= 1 + 0.1 * halus(0.3, -0.8, g[0] * Math.sign(x - 0.28 || 1)); warna += 0.14 * halus(0.75, 0.1, y) }
    return [warna, terang]
  },
})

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

const semua = gabungBita([new Uint16Array([N, urut.length, BARIS, KOLOM]), isi.letak, alas, new Uint16Array(urut), isi.arah, isi.tulang, isi.rupa])
await writeFile(new URL('../src/dunia/pahatanUnta.ts', import.meta.url), `// Dibuat oleh scripts/pahat-unta.mjs, jangan diubah dengan tangan. Isinya angka-angka bentuk unta dalam base64, dibaca oleh kulitUnta.ts.\nexport const PAHATAN = '${semua.toString('base64')}'\n`)
console.log(`${asal} segitiga dipahat, disimpan ${urut.length / 3} (separuh badan), ${N} titik, galat ${galat.toFixed(4)}, ${(semua.length / 1024).toFixed(0)} KB`)
