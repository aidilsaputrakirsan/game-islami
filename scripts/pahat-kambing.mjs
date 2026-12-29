// Memahat kulit kambing menjadi satu permukaan yang menyatu, lalu menyimpannya ke src/dunia/pahatanKambing.ts.
// Bentuk dasarnya dari src/dunia/irisKambing.ts, dan alatnya ada di pahat.mjs. Tanduk dan janggutnya ditambahkan di src/dunia/kulitKambing.ts.
// Jalankan setelah salah satunya berubah: node scripts/pahat-kambing.mjs
import { writeFile } from 'node:fs/promises'
import { gabungBita, halus, lonjong, muat, pahat, tabung } from './pahat.mjs'

const [{ BADAN, KEPALA, TELINGA, EKOR, KAKI }] = await muat('/src/dunia/irisKambing.ts')

// Nomor tulang sama dengan urutan pembuatannya di buatKambing: badan, leher, kepala, ekor, telinga, lalu paha dan betis tiap kaki.
const LEHER = [0, 1, 2], DEPAN = [0, 7, 8], BELAKANG = [0, 11, 12]
const BAGIAN = [
  [tabung(BADAN, LEHER), 0],
  // Tulang belikat, dada, pinggul, dan perut yang membulat.
  [lonjong([0.115, 0.84, 0.27], [0.075, 0.13, 0.09], LEHER, 0, 0, 0.25), 0.06],
  [lonjong([0.04, 0.7, 0.4], [0.075, 0.085, 0.075], LEHER, 0.1), 0.06],
  [lonjong([0.095, 0.86, -0.34], [0.07, 0.09, 0.11], LEHER, 0, 0, -0.35), 0.06],
  [lonjong([0.05, 0.63, -0.02], [0.15, 0.1, 0.24], LEHER, 0, 0), 0.08],
  [tabung(EKOR, [0, 3]), 0.03],
  [tabung(KAKI.depan, DEPAN), 0.055],
  [tabung(KAKI.belakang, BELAKANG), 0.065],
  // Kuku yang terbelah dua.
  ...[[0.313, DEPAN], [-0.346, BELAKANG]].flatMap(([z, r]) => [-1, 1].map((s) => [lonjong([0.1155 + 0.017 * s, 0.018, z + 0.022], [0.02, 0.026, 0.042], r, 2, 2), 0.008])),
  [tabung(KEPALA, LEHER), 0.03],
  // Tulang pipi dan dahi.
  [lonjong([0.035, 1.165, 0.7], [0.036, 0.055, 0.065], LEHER, 2), 0.025],
  [lonjong([0, 1.262, 0.665], [0.05, 0.035, 0.05], LEHER, 2, 0), 0.03],
  [tabung(TELINGA, [2, 4]), 0.012],
]
const { titik, urut, isi, galat, asal } = await pahat({
  bagian: BAGIAN, P: 0.0095, kotak: { lebar: 0.3, tinggi: 1.4, belakang: -0.7, panjang: 1.75 }, sasaran: +(process.argv[2] ?? 1200), besar: 0.42, baur: 0.013,
  rupa(p, g, warna, terang) {
    // Punggungnya sedikit lebih tua, dan perutnya lebih muda.
    if (p[1] > 0.55 && p[2] < 0.5) { terang *= 1 + 0.1 * halus(0.1, -0.8, g[1]); warna += 0.2 * halus(0.5, 1, g[1]) }
    return [warna, terang]
  },
})
const semua = gabungBita([new Uint16Array([titik, urut.length, 0, 0]), isi.letak, new Uint16Array(urut), isi.arah, isi.tulang, isi.rupa])
await writeFile(new URL('../src/dunia/pahatanKambing.ts', import.meta.url), `// Dibuat oleh scripts/pahat-kambing.mjs, jangan diubah dengan tangan. Isinya angka-angka bentuk kambing dalam base64, dibaca oleh kulitKambing.ts.\nexport const PAHATAN = '${semua.toString('base64')}'\n`)
console.log(`${asal} segitiga dipahat, disimpan ${urut.length / 3} (separuh badan), ${titik} titik, galat ${galat.toFixed(4)}, ${(semua.length / 1024).toFixed(0)} KB`)
