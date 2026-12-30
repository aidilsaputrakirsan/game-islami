import type { NomorBab } from '../data/bab'
import { campur, derau, fbm, halus, jepit } from './acak'

const RUAS = 360
type Titik = { x: number; y: number; z: number; s: number; lebar: number }
type XZ = { x: number; z: number }
type Kotak = { p: number; l: number; /** Tinggi bangunannya. */ t: number }

/** Bentang alam satu bab. Bentuk dan ukurannya ilustrasi, bukan peta sebenarnya. */
type Bentang = {
  /** Titik jalur untuk k dari 0 sampai 1. */
  jalur: (k: number) => { x: number; y: number; z: number }
  lebar: (u: number) => number
  /** Tinggi tanah asli, sebelum diratakan untuk jalur. */
  alam: (x: number, z: number) => number
  /** Seberapa hijau tanahnya, 0 sampai 1. Kosong = tandus. */
  hijau?: (x: number, z: number) => number
  /** Seberapa berdebu udaranya, 0 sampai 1. Kosong = penuh, seperti di lembah yang gersang. */
  debu?: number
  /** Seberapa hitam batunya, 0 sampai 1. Kosong = batu biasa. */
  hitam?: (x: number, z: number) => number
  /** Seberapa dalam sebuah titik berada di laut, 0 sampai 1. Kosong = tidak ada laut. */
  laut?: (x: number, z: number) => number
  /** Lebar peralihan dari jalur ke tanah asli. */
  lereng: (u: number) => number
  /** Jenis tanah: 0 = pasir, 1 = batu gunung. */
  batuan: (x: number, z: number, longgar?: number) => number
  /** 1 = jalur menempel di lereng gunung, 0 = di tempat datar. */
  mendaki: (u: number) => number
  /** Letak acak untuk pohon dan semak. */
  tumbuh: (r: () => number, semak: boolean) => XZ
  /** Letak pos: u di jalur, dan sisi dalam meter agar tidak menghalangi jalan. */
  pos: [number, number][]
  /** Tempat singgah sebelum kitab pertamanya, dengan ukuran yang sama: tempat barangnya diambil, lalu tempat barangnya diantar. Kalau tidak ada yang diantar, cukup satu. */
  singgah?: [number, number][]
  /** Tempat yang dibiarkan kosong dari batu dan tumbuhan, dan tidak bisa ditembus unta. */
  lapang: ({ nama?: string; jari: number; rumah?: true; /** Bangunan persegi yang bisa dikelilingi sampai dekat dindingnya. */ kotak?: Kotak } & ({ u: number; sisi: number } | { x: number; z: number; /** Titik yang dihadapi bagian depannya. */ ke: [number, number] }))[]
  /** Jalan lain yang bercabang dari jalan utama. */
  cabang?: { titik: [number, number][]; lebar: number }[]
  /** Tanah lapang yang bisa dijelajahi ke segala arah. */
  pelataran?: { x: number; z: number; jari: number }[]
  /** Tinggi tanah di cabang dan pelataran. Wajib ada kalau keduanya dipakai. */
  dasar?: (x: number, z: number) => number
  /** Banyaknya pohon berduri. Kosong = 20. */
  pohon?: number
  /** Letak dan arah kamera di layar judul. */
  judul: { dari: [number, number, number]; ke: [number, number, number] }
  /** Arah datangnya sinar matahari, dalam radian. */
  matahari: number
  /** Terang langit (0 malam, 1 pagi) setelah sejumlah pos selesai. */
  waktu: (selesai: number, jumlah: number) => number
}

/** Garis lengkung yang melewati semua titiknya. */
const kurva = (t: [number, number][]) => (k: number) => {
  const n = t.length - 1, s = jepit(k, 0, 1) * n, i = Math.min(Math.floor(s), n - 1), v = s - i
  const di = (j: 0 | 1) => {
    const [a, b, c, d] = [t[Math.max(0, i - 1)][j], t[i][j], t[i + 1][j], t[Math.min(n, i + 2)][j]]
    return 0.5 * (2 * b + (c - a) * v + (2 * a - 5 * b + 4 * c - d) * v * v + (3 * b - a - 3 * c + d) * v * v * v)
  }
  const x = di(0), z = di(1)
  return { x, y: dataran(x, z), z }
}
/** Tanah dasar lembah yang hampir rata. */
const dataran = (x: number, z: number) => 0.45 * Math.sin(z * 0.035 + 0.4) + 0.35 * Math.sin(x * 0.045 - 1)
/** Tebing dan puncak di kedua sisi jalan, mulai dari jarak `w`. */
const tebingSisi = (x: number, z: number, d: number, w: number, benih: number) =>
  ((Math.pow(1 - Math.abs(derau(x * 0.07 + benih, z * 0.07 - 3)), 2) * 8 + (1 - Math.abs(derau(x * 0.2 - 6, z * 0.2 + benih))) * 2.4) * halus(w + 2, w + 22, d))
/** Bukit yang baru naik setelah jarak `w` dari tempat yang bisa dijalani. */
const bukitDi = (x: number, z: number, w: number, benih: number, tinggi = 1) => {
  const d = Math.max(0, luar(x, z) + 6 * fbm(x * 0.03 + benih, z * 0.03 - 4)), puncak = 32 + 17 * fbm(x * 0.019 - 6, z * 0.019 + benih)
  return (puncak * Math.pow(halus(w, w + 54, d), 1.14) + tebingSisi(x, z, d, w, benih)) * tinggi + 0.5 * fbm(x * 0.05 + 7, z * 0.05)
}
const batuanDi = (w: number) => (x: number, z: number, longgar = 0) => halus(w - longgar, w + 15 + longgar, luar(x, z) + 6 * fbm(x * 0.03 + 11, z * 0.03 - 4))
/** Tumbuhan yang tersebar di sekitar jalan, tidak di gunungnya. */
const tumbuhDi = ([x0, x1]: [number, number], [z0, z1]: [number, number]) => (r: () => number, semak: boolean) => {
  let p = { x: 0, z: 0 }
  for (let i = 0; i < 12; i++) { p = { x: campur(x0, x1, r()), z: campur(z0, z1, r()) }; const d = luar(p.x, p.z); if (d > (semak ? 1.5 : 6) && d < (semak ? 26 : 22)) break }
  return p
}

// Bab 3 punya dua babak: pendakian ke Gua Hira, lalu lembah tempat kisahnya berlanjut. Semuanya ilustrasi, bukan peta.
// Babak 1: Jabal Nur. Jalannya menyusuri kaki gunung, lalu melingkari gunung sampai mulut gua.
const JARI = 84, TINGGI = 50, PUTARAN = 4.6, AKHIR = 19
/** Bagian awal jalur yang berada di lembah datar, dan jauhnya jalan itu memutari kaki gunung, dalam radian. */
const LEMBAH = 0.43, DATANG = 1.42
const profil = (r: number) => TINGGI * Math.pow(jepit(1 - r / JARI, 0, 1), 1.3)
const jabalNur: Bentang = {
  pohon: 4,
  jalur(k) {
    let r: number, y: number, sudut: number
    if (k < LEMBAH) {
      const t = k / LEMBAH
      r = campur(JARI + 42, JARI, halus(0, 1.25, t) / halus(0, 1.25, 1)) + 9 * Math.sin(t * Math.PI * 2) * (1 - t); y = 0; sudut = Math.PI / 2 + DATANG * (1 - t)
    } else {
      const v = (k - LEMBAH) / (1 - LEMBAH), rr = AKHIR + (JARI - AKHIR) * Math.pow(1 - v, 1.5)
      // Di ujung, jalur berbelok masuk ke tebing supaya pemain datang menghadap mulut gua.
      r = rr - 6.5 * halus(0.95, 1, v); y = profil(rr); sudut = Math.PI / 2 - PUTARAN * (v < 0.95 ? v : 0.95 + (v - 0.95) * 0.4)
    }
    return { x: Math.cos(sudut) * r, y, z: Math.sin(sudut) * r }
  },
  // Lebar di lembah, menyempit di lereng, lalu melebar lagi di pelataran gua.
  lebar: (u) => campur(7, 2.9, halus(0.41, 0.5, u)) + 1.7 * halus(0.965, 0.993, u),
  alam(x, z) {
    const r = Math.hypot(x, z)
    const isi = halus(JARI + 8, JARI - 26, r)
    const rr = r + 10 * fbm(x * 0.028 + 3, z * 0.028) * halus(6, 26, r)
    const tebing = (Math.pow(1 - Math.abs(derau(x * 0.075, z * 0.075)), 2) * 7.5 + (1 - Math.abs(derau(x * 0.21 + 9, z * 0.21))) * 2.4) * isi * halus(3, 16, r)
    // Lembahnya dikelilingi bukit rendah yang membulat. Tingginya ditahan supaya matahari terbit di pos pertama tidak tertutup.
    const tepi = 13 * halus(JARI + 48, JARI + 84, r) * (1 + 0.8 * fbm(x * 0.03, z * 0.03))
    return profil(rr) + tebing - 2.5 * isi + 0.7 * fbm(x * 0.05, z * 0.05) + tepi
  },
  lereng: (u) => campur(7.5, 4.6, halus(0.93, 0.986, u)),
  batuan: (x, z, longgar = 0) => halus(JARI + 6 + longgar, JARI - 12 - longgar, Math.hypot(x, z)),
  mendaki: (u) => halus(0.43, 0.5, u),
  tumbuh(r, semak) {
    const a = r() * Math.PI * 2, j = semak ? JARI - 14 + r() * 66 : JARI + 8 + r() * 46
    return { x: Math.cos(a) * j, z: Math.sin(a) * j }
  },
  pos: [[0.22, -4.5], [0.44, 4.2], [0.67, 2], [1, 0]],
  // Batu gunung biasa yang bisa dilihat dari dekat.
  lapang: [{ nama: 'batu', u: 0.385, sisi: -7.6, jari: 1.5 }],
  judul: { dari: [-60, 9, 134], ke: [4, 21, 0] },
  matahari: 2.6,
  // Pos pertama membawa langit dari malam ke subuh. Pos berikutnya membawanya ke pagi.
  waktu: (selesai) => [0, 0.6, 0.67, 0.73, 0.8][selesai] ?? 0.8,
}

/** Tinggi Jabal Nur di jarak x, z dari puncaknya. Dipakai untuk menggambar gunungnya dari kejauhan. */
export const bentukJabalNur = (x: number, z: number) => jabalNur.alam(x, z)

// Bab 1 punya tiga babak di lembah Makkah, lembah tandus yang diapit gunung batu. Semuanya ilustrasi, bukan peta Makkah.
// Ka'bah tidak digambarkan di sini. Model yang ada di game ini berbentuk seperti setelah dibangun kembali oleh Quraisy, dan pembangunan itu baru diceritakan di Bab 2.

// Babak 1: jalannya berkelok di antara rumah-rumah.
const rumahMakkah: Bentang = {
  jalur: kurva([[-20, 100], [-5, 87], [11, 74], [19, 56], [13, 37], [-3, 25], [-15, 9], [-11, -10], [5, -22], [15, -38], [9, -57], [0, -76]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 19, 3),
  lereng: () => 9,
  batuan: batuanDi(19),
  mendaki: () => 0,
  pohon: 4,
  tumbuh: tumbuhDi([-70, 66], [-96, 118]),
  pos: [[0.41, -4.3], [0.83, 4.3]],
  lapang: [
    { x: 27, z: 93, ke: [4, 80], jari: 9, rumah: true }, { x: -10, z: 58, ke: [14, 58], jari: 10, rumah: true }, { x: 36, z: 28, ke: [12, 34], jari: 9, rumah: true },
    { x: -36, z: 22, ke: [-13, 12], jari: 9, rumah: true }, { x: 13, z: 4, ke: [-12, 0], jari: 9, rumah: true }, { x: -16, z: -38, ke: [10, -32], jari: 9, rumah: true }, { x: 36, z: -56, ke: [12, -50], jari: 9, rumah: true },
    { nama: 'idzkhir', u: 0.25, sisi: -10, jari: 2.6 },
  ],
  judul: { dari: [-13, 14, 122], ke: [2, 3, 56] },
  matahari: 1.2,
  waktu: (selesai) => [0.64, 0.71, 0.78][selesai] ?? 0.78,
}

// Babak 2: pinggir lembah. Kandangnya berdiri di tengah tanah lapang yang bisa dikelilingi, dan dari sana ada jalan pintas ke jalan utama.
const pinggirLembah: Bentang = {
  jalur: kurva([[26, 104], [10, 93], [-6, 80], [-14, 62], [-10, 43], [5, 31], [20, 19], [25, 1], [17, -17], [2, -29], [-9, -45], [-7, -64], [4, -80]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 20, 19, 0.92),
  dasar: (x, z) => dataran(x, z),
  lereng: () => 9,
  batuan: batuanDi(20),
  mendaki: () => 0,
  pohon: 5,
  tumbuh: tumbuhDi([-70, 76], [-100, 122]),
  cabang: [{ titik: [[20, 52], [34, 45], [42, 28], [38, 10], [25, 0]], lebar: 5 }],
  pelataran: [{ x: 8, z: 55, jari: 17 }],
  pos: [[0.39, 4.2], [0.8, 4.2]],
  lapang: [{ nama: 'kandang', x: 8, z: 55, ke: [-4, 38], jari: 5.2 }, { x: -36, z: 78, ke: [-10, 72], jari: 9, rumah: true }, { x: -20, z: 8, ke: [4, 28], jari: 9, rumah: true }, { x: 20, z: -52, ke: [-6, -52], jari: 9, rumah: true }],
  judul: { dari: [22, 13, 104], ke: [2, 1, 52] },
  matahari: 1.2,
  waktu: (selesai) => [0.78, 0.86, 0.93][selesai] ?? 0.93,
}

// Babak 3: celah lembah yang sepi. Hanya ada rumah-rumah terakhir di awal jalannya. Makamnya tidak digambarkan, karena haditsnya tidak menyebut letaknya.
const jalanSepi: Bentang = {
  jalur: kurva([[-22, 78], [-10, 63], [6, 52], [18, 37], [18, 18], [6, 3], [-8, -10], [-14, -28], [-6, -46], [8, -58]]),
  lebar: () => 6,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 13, 51),
  lereng: () => 8,
  batuan: batuanDi(13),
  mendaki: () => 0,
  pohon: 3,
  tumbuh: tumbuhDi([-56, 58], [-80, 100]),
  pos: [[0.53, -4]],
  // Rumah yang dituju ada di seberang tikarnya, di sisi jalan yang sama dengan kitabnya.
  singgah: [[0.15, -2], [0.3, -4.2]],
  lapang: [{ x: 1, z: 32.4, ke: [15.2, 42.3], jari: 9, rumah: true }],
  judul: { dari: [-20, 12, 100], ke: [8, 3, 34] },
  matahari: 1.2,
  waktu: (selesai) => (selesai ? 1 : 0.93),
}

// Bab 5 punya empat babak, dan tiap babak punya bentangnya sendiri. Semuanya ilustrasi, bukan peta jalan hijrah.
/** Letak sebuah tempat lapang menurut namanya. Belum ada selama bentangnya masih disusun. */
const tempatnya = (nama: string) => lapang.find((l) => l.nama === nama)

// Babak 1: Makkah. Ka'bah berdiri di tengah dasar lembah yang terbuka, dan rumah-rumahnya mengelilinginya dari jauh.
// Di pertigaan, jalannya bercabang ke Ka'bah dan ke kitab. Keduanya bertemu lagi sebelum kitab, jadi tidak ada jalan buntu.
const KABAH = { x: -28, z: 12, ke: [-8, 56] as [number, number] }
/** Hijr: setengah lingkaran yang titik tengahnya `maju` meter dari dinding kanan Ka'bah, dan jari-jarinya sampai ke pagarnya. */
export const HIJR = { maju: 2.2, jari: 4.9 }
/** Titik di sekitar Ka'bah. x = ke kanan orang yang menghadap pintunya, z = menjauh dari pintunya. */
const dariKabah = (x: number, z: number) => { const a = Math.atan2(KABAH.ke[0] - KABAH.x, KABAH.ke[1] - KABAH.z); return { x: KABAH.x + x * Math.cos(a) + z * Math.sin(a), z: KABAH.z - x * Math.sin(a) + z * Math.cos(a) } }
const PELATARAN_KABAH = { x: KABAH.x, z: KABAH.z, jari: 26 }
/** Ka'bah, Hijr, dan Zamzam. Dipakai di Bab 2, 4, dan 5, jadi letaknya selalu sama. */
const LAPANG_KABAH: Bentang['lapang'] = [
  { nama: 'tengara', ...KABAH, jari: 0, kotak: { p: 11.7, l: 10.1, t: 8.6 } },
  { nama: 'hijr', ...dariKabah(5.85 + HIJR.maju, 0), ke: KABAH.ke, jari: HIJR.jari + 1.5 }, { nama: 'zamzam', ...dariKabah(-11.5, 11.5), ke: KABAH.ke, jari: 2 },
]
const sekitarKabah: Bentang = {
  jalur: kurva([[5, 86], [2, 72], [0, 60], [12, 46], [25, 32], [32, 14], [33, -4], [28, -22], [18, -40], [10, -58]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 17, 8),
  dasar: (x, z) => dataran(x, z),
  lereng: () => 9,
  batuan: batuanDi(17),
  mendaki: () => 0,
  pohon: 4,
  tumbuh: tumbuhDi([-84, 62], [-84, 112]),
  cabang: [{ titik: [[1, 62], [-7, 53], [-15, 44], [-20, 34]], lebar: 6 }, { titik: [[-6, 13], [8, 13], [20, 17], [31, 18]], lebar: 5.5 }],
  pelataran: [PELATARAN_KABAH],
  pos: [[0.6, -4.2]],
  lapang: [
    { nama: 'bekal', u: 0.645, sisi: 11.6, jari: 2.8 },
    ...LAPANG_KABAH,
    { x: 4, z: 30, ke: [-2, 60], jari: 8, rumah: true }, { x: -62, z: 30, ke: [-28, 12], jari: 9, rumah: true }, { x: -64, z: -4, ke: [-28, 12], jari: 9, rumah: true },
    { x: -34, z: -27, ke: [-28, 12], jari: 9, rumah: true }, { x: 4, z: -10, ke: [-28, 12], jari: 8, rumah: true }, { x: 47, z: 31, ke: [27, 28], jari: 8, rumah: true },
  ],
  judul: { dari: [-2, 15, 84], ke: [-24, 2, 12] },
  matahari: 1.2,
  waktu: () => 0.95,
}

// Babak 2: jalan menanjak di antara bukit batu pada malam hari. Guanya ada di kaki sebuah bukit di sisi jalan.
const tanjakan = (z: number) => 15 * Math.sin(z * 0.045 + 1)
const naikBukit = (z: number) => 11 * halus(78, -60, z) + 0.5 * Math.sin(z * 0.06)
const dariTanjakan = (x: number, z: number) => Math.abs(x - tanjakan(z)) + 5 * fbm(x * 0.035 - 8, z * 0.035 + 3)
const bukitMalam: Bentang = {
  debu: 0.5,
  pohon: 4,
  jalur(k) { const z = campur(76, -64, k); return { x: tanjakan(z), y: naikBukit(z), z } },
  lebar: () => 6,
  alam(x, z) {
    const d = dariTanjakan(x, z), w = 13, puncak = 27 + 18 * fbm(x * 0.021 + 4, z * 0.021 - 7), g = tempatnya('tengara'), y = naikBukit(z) + puncak * Math.pow(halus(w, w + 46, d), 1.1) + tebingSisi(x, z, d, w, 15) + 0.6 * fbm(x * 0.05 - 2, z * 0.05)
    if (!g) return y
    // Di depan mulut guanya rata, dan di belakangnya bukitnya menjulang.
    const p = diJalur(g.u), l = Math.hypot(g.x - p.x, g.z - p.z), kx = (g.x - p.x) / l, kz = (g.z - p.z) / l, r = Math.hypot(x - g.x, z - g.z), b = Math.hypot(x - g.x - kx * 15, z - g.z - kz * 15)
    return campur(y, p.y, halus(11, 6, r)) + 15 * Math.exp(-((b / 9.5) ** 2)) * halus(4.5, 11, r)
  },
  lereng: () => 7,
  batuan(x, z, longgar = 0) { const g = tempatnya('tengara'), r = g ? Math.hypot(x - g.x, z - g.z) : 99; return Math.max(halus(13 - longgar, 24 + longgar, dariTanjakan(x, z)), halus(20 + longgar, 13, r)) },
  mendaki: () => 0,
  tumbuh(r, semak) {
    const z = campur(-110, 110, r()), s = r() < 0.5 ? -1 : 1
    return { x: tanjakan(z) + s * (semak ? 8 + r() * 14 : 11 + r() * 9), z }
  },
  pos: [[0.62, 3.6]],
  lapang: [{ nama: 'tengara', u: 0.7, sisi: -17, jari: 6 }],
  judul: { dari: [13, 13, 104], ke: [4, 11, 20] },
  matahari: 0.8,
  waktu: () => 0.13,
}

// Babak 3: menyusuri tepi laut di sebelah kiri jalan, dari subuh sampai pagi.
const pantai = (z: number) => 13 * Math.sin(z * 0.032 + 0.9)
const datar = (z: number) => 0.55 + 0.45 * Math.sin(z * 0.041 + 0.4)
/** Jarak ke kanan jalan. Negatif = ke arah laut. */
const dariPantai = (x: number, z: number) => x - pantai(z) + 6 * fbm(x * 0.03 + 11, z * 0.03 - 4)
const dalamLaut = (x: number, z: number) => halus(2, 9, Math.max(0, -dariPantai(x, z) - 9.5))
const tepiLaut: Bentang = {
  debu: 0.5,
  jalur(k) { const z = campur(110, -110, k); return { x: pantai(z), y: datar(z), z } },
  lebar: () => 7,
  alam(x, z) {
    const s = dariPantai(x, z), d = Math.max(0, s), w = 27, puncak = 24 + 15 * fbm(x * 0.019 - 6, z * 0.019 + 9)
    return campur(datar(z) + puncak * Math.pow(halus(w, w + 54, d), 1.14) + tebingSisi(x, z, d, w, 8) + 0.6 * fbm(x * 0.05 + 7, z * 0.05), datar(z) - 2.2 - 3.1 * halus(20, 60, -s), dalamLaut(x, z))
  },
  laut: dalamLaut,
  lereng: () => 9,
  batuan: (x, z, longgar = 0) => halus(27 - longgar, 42 + longgar, dariPantai(x, z)),
  mendaki: () => 0,
  tumbuh(r, semak) {
    // Di sisi laut tidak ada yang tumbuh.
    const z = campur(-145, 145, r())
    return { x: pantai(z) + (semak ? 9 + r() * 24 : 14 + r() * 15), z }
  },
  pos: [[0.4, -4.2], [0.8, -4.2]],
  lapang: [{ nama: 'penanda', u: 0.435, sisi: -11.8, jari: 2.8 }, { u: 0.6, sisi: 20, jari: 9, rumah: true }],
  judul: { dari: [14, 13, 132], ke: [-22, 0, 40] },
  matahari: 1.2,
  // Berangkat lagi waktu subuh, seperti di haditsnya.
  waktu: (selesai) => [0.6, 0.86, 0.95][selesai] ?? 1,
}

// Babak 4: Madinah, kebun kurma di antara dua hamparan batu hitam (Shahih al-Bukhari 3905).
// Masjidnya berdiri di tengah pelataran. Selain jalan utama, ada jalan memutar lewat kebun kurma yang berujung di pelataran itu juga.
const MASJID = { x: -18, z: -14 }
/** Kebunnya paling rimbun di awal jalan, lalu menipis di perkampungan. */
const kebunKurma = (z: number) => campur(0.3, 1, halus(-4, 34, z))
const madinah: Bentang = {
  debu: 0.35,
  jalur: kurva([[-14, 122], [6, 110], [22, 94], [27, 74], [22, 54], [12, 36], [8, 14], [9, -10], [3, -30], [-8, -44], [-12, -62], [-2, -80], [14, -92], [28, -108], [34, -126]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 34, 22, 0.42),
  dasar: (x, z) => dataran(x, z),
  hijau: (x, z) => kebunKurma(z) * halus(38, 20, luar(x, z)) * (0.62 + 0.38 * fbm(x * 0.05 - 9, z * 0.05)),
  hitam: (x, z) => halus(30, 42, luar(x, z)),
  lereng: () => 9,
  batuan: batuanDi(32),
  mendaki: () => 0,
  pohon: 6,
  tumbuh: tumbuhDi([-76, 76], [-140, 140]),
  cabang: [{ titik: [[22, 92], [6, 84], [-14, 78], [-32, 62], [-38, 40], [-34, 20], [-28, 6]], lebar: 5 }],
  pelataran: [{ ...MASJID, jari: 28 }],
  pos: [[0.305, 4.2], [0.615, -4], [0.905, 4]],
  lapang: [
    { nama: 'teduh', u: 0.335, sisi: -12.4, jari: 3.6 }, { nama: 'bata', u: 0.65, sisi: 12.4, jari: 3.4 }, { nama: 'bagi', u: 0.93, sisi: -11.8, jari: 2.8 },
    { nama: 'tengara', ...MASJID, ke: [-10, 30], jari: 0, kotak: { p: 20.5, l: 17, t: 3.3 } },
    { x: 38, z: 6, ke: [8, 4], jari: 9, rumah: true }, { x: -58, z: -8, ke: [-18, -14], jari: 9, rumah: true }, { x: -46, z: -46, ke: [-18, -14], jari: 9, rumah: true }, { x: 24, z: -58, ke: [-6, -56], jari: 9, rumah: true }, { x: -14, z: -100, ke: [8, -88], jari: 9, rumah: true },
  ],
  judul: { dari: [10, 16, 74], ke: [-14, 1, -10] },
  matahari: 1.2,
  waktu: (selesai) => [1, 1, 0.96, 0.92][selesai] ?? 1,
}

// Bab 3, babak 2: lembah di kaki gunung. Jalannya melebar di dekat perkemahan, tempat kegiatan lima kebaikan.
/** Awal babaknya masih di kaki gunung, jadi jalannya menurun dulu sebelum sampai di lembah. */
const turunKeLembah = (z: number) => 7.5 * halus(88, 130, z)
const jalanLembah = kurva([[-6, 128], [8, 113], [20, 97], [19, 77], [5, 63], [-12, 53], [-23, 37], [-21, 17], [-7, 4], [10, -5], [22, -20], [22, -40], [9, -55], [-8, -65], [-18, -81], [-15, -100], [-2, -113]])
const lembahKemah: Bentang = {
  jalur(k) { const p = jalanLembah(k); return { ...p, y: p.y + turunKeLembah(p.z) } },
  lebar: (u) => 6.5 + 4.5 * halus(0.09, 0.03, Math.abs(u - 0.31)),
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 21, 87) + turunKeLembah(z),
  lereng: () => 9,
  batuan: batuanDi(21),
  mendaki: () => 0,
  pohon: 5,
  tumbuh: tumbuhDi([-70, 70], [-132, 146]),
  pos: [[0.31, 0.6], [0.61, 5], [0.92, -4.2]],
  lapang: [{ nama: 'kemah', u: 0.31, sisi: 7.6, jari: 5.6 }],
  judul: { dari: [-2, 19, 146], ke: [2, 1, 70] },
  matahari: 1.2,
  waktu: (selesai) => [0.8, 0.87, 0.93, 1][selesai] ?? 1,
}

// Bab 2 juga punya tiga babak. Semuanya ilustrasi, bukan peta Makkah.
// Babak 1: padang gembala di luar Makkah. Rumputnya kering dan jarang. Kandangnya di tengah tanah lapang yang bisa dikelilingi.
const padangGembala: Bentang = {
  debu: 0.6,
  jalur: kurva([[0, 108], [14, 94], [18, 76], [8, 60], [-8, 50], [-22, 38], [-26, 20], [-18, 3], [-2, -8], [14, -18], [20, -36], [12, -54], [-2, -66]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 32, 61, 0.55),
  dasar: (x, z) => dataran(x, z),
  hijau: (x, z) => 0.5 * halus(-0.15, 0.5, fbm(x * 0.045 + 12, z * 0.045)) * halus(46, 24, luar(x, z)),
  lereng: () => 9,
  batuan: batuanDi(34),
  mendaki: () => 0,
  pohon: 6,
  tumbuh: tumbuhDi([-72, 68], [-90, 128]),
  cabang: [{ titik: [[0, 14], [5, 3], [6, -12]], lebar: 5 }],
  pelataran: [{ x: -2, z: 28, jari: 17 }],
  pos: [[0.39, 4.2], [0.79, 4.2]],
  // Tempat kandangnya dilebihkan, supaya unta tidak menembus kambing yang merumput di depan pagarnya.
  lapang: [
    { nama: 'kandang', x: -2, z: 28, ke: [-14, 41], jari: 6.8 }, { nama: 'timbangan', u: 0.816, sisi: -5.6, jari: 1.7 }, { nama: 'sumur', u: 0.6, sisi: 9.5, jari: 1.7 }, { nama: 'siwak', u: 0.5, sisi: -9.6, jari: 2.3 },
    { x: -42, z: 60, ke: [-18, 45], jari: 9, rumah: true }, { x: 38, z: -2, ke: [12, -14], jari: 9, rumah: true },
  ],
  judul: { dari: [12, 13, 104], ke: [-6, 1, 30] },
  matahari: 1.5,
  waktu: (selesai) => [0.72, 0.8, 0.87][selesai] ?? 0.87,
}

// Babak 2: sekitar Ka'bah, dengan bentang yang sama seperti di Bab 5. Ka'bahnya baru tampak di akhir kisah pembangunannya, dan sebelum itu hanya ada tumpukan batu.
const membangunKabah: Bentang = {
  ...sekitarKabah,
  lapang: [{ nama: 'dinding', u: 0.645, sisi: 11.6, jari: 3.8 }, ...sekitarKabah.lapang.filter((l) => l.nama !== 'bekal')],
  waktu: (selesai) => (selesai ? 0.95 : 0.9),
}

// Babak 3: padang yang luas di luar Makkah, dengan bukit di kejauhan. Arafah tidak digambarkan.
const padangTerbuka: Bentang = {
  debu: 0.6,
  jalur: kurva([[24, 98], [8, 86], [-9, 76], [-20, 60], [-16, 41], [0, 30], [17, 20], [24, 2], [18, -16], [3, -28], [-12, -40], [-17, -58], [-8, -74]]),
  lebar: () => 7,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 42, 73, 0.6),
  hijau: (x, z) => 0.4 * halus(0, 0.5, fbm(x * 0.045 - 5, z * 0.045 + 3)) * halus(46, 24, luar(x, z)),
  lereng: () => 9,
  batuan: batuanDi(44),
  mendaki: () => 0,
  pohon: 5,
  tumbuh: tumbuhDi([-72, 76], [-98, 118]),
  pos: [[0.385, 4.2], [0.775, -4.2]],
  // Kantungnya terjatuh di jalan, dan pemiliknya beristirahat di sisi luar tikungan. Kitabnya di sisi yang lain, jadi tenda dan unta mereka tidak ada di belakangnya.
  singgah: [[0.1, -2], [0.225, -4.2]],
  lapang: [{ nama: 'rehat', u: 0.225, sisi: -13.6, jari: 5.1 }, { x: 47, z: 12, ke: [22, 9], jari: 9, rumah: true }],
  judul: { dari: [26, 12, 116], ke: [-6, 1, 44] },
  matahari: 1.2,
  waktu: (selesai) => [0.95, 0.98, 1][selesai] ?? 1,
}

// Bab 4 punya lima babak. Semuanya ilustrasi, bukan peta Makkah.
/** Jarak ke tengah sebuah tempat lapang yang bernama. */
const kePusat = (nama: string, x: number, z: number) => { const l = tempatnya(nama); return l ? Math.hypot(x - l.x, z - l.z) : Infinity }

// Babak 1: jalannya memutari sebuah bukit, lalu bercabang ke Ka'bah. Di balik bukit itu ada lembah kecil yang tidak terlihat dari jalan.
const dekatKabah: Bentang = {
  jalur: kurva([[58, 100], [41, 108], [22, 104], [7, 93], [0, 78], [2, 62], [14, 47], [26, 32], [32, 14], [33, -4], [28, -22], [18, -40], [10, -56]]),
  lebar: () => 6.5,
  alam(x, z) {
    const y = dataran(x, z) + bukitDi(x, z, 17, 13), r = kePusat('lembah', x, z)
    if (r > 30) return y
    // Punggung bukit yang melingkari lembah kecilnya. Puncaknya membulat dan landai, bukan bergerigi.
    return campur(y, dataran(x, z) + 0.3 * fbm(x * 0.06, z * 0.06), halus(18, 10, r)) + 6.4 * Math.exp(-(Math.abs((r - 14) / 3.45) ** 2.7)) * (1 + 0.34 * fbm(x * 0.075, z * 0.075))
  },
  dasar: (x, z) => dataran(x, z),
  lereng: () => 8,
  batuan(x, z, longgar = 0) { const r = kePusat('lembah', x, z); return Math.max(batuanDi(17)(x, z, longgar), halus(19 + longgar, 15, r)) * halus(9, 12.5, r) },
  mendaki: () => 0,
  pohon: 4,
  tumbuh: tumbuhDi([-84, 74], [-80, 126]),
  cabang: [{ titik: [[1, 64], [-7, 54], [-15, 44], [-20, 34]], lebar: 6 }, { titik: [[-6, 13], [8, 13], [20, 17], [31, 18]], lebar: 5.5 }],
  pelataran: [PELATARAN_KABAH],
  // Kitab kedua di sisi yang membelakangi Ka'bah, supaya Ka'bah tidak terpotong di belakang tulisannya.
  pos: [[0.38, -4.2], [0.79, 4.2]],
  lapang: [
    { nama: 'lembah', x: 31, z: 75, ke: [1, 69], jari: 10 }, ...LAPANG_KABAH,
    { x: 4, z: 30, ke: [-2, 60], jari: 8, rumah: true }, { x: -62, z: 30, ke: [-28, 12], jari: 9, rumah: true }, { x: -64, z: -4, ke: [-28, 12], jari: 9, rumah: true },
    { x: -34, z: -27, ke: [-28, 12], jari: 9, rumah: true }, { x: 4, z: -10, ke: [-28, 12], jari: 8, rumah: true }, { x: 50, z: 26, ke: [30, 22], jari: 8, rumah: true },
  ],
  judul: { dari: [-2, 15, 84], ke: [-24, 2, 12] },
  matahari: 1.2,
  waktu: () => 1,
}

// Babak 2: perkampungan. Kolamnya ada di tengah tanah lapang yang bisa dikelilingi, dan dari sana ada jalan pintas ke jalan utama.
const perkampungan: Bentang = {
  jalur: kurva([[-30, 112], [-16, 97], [2, 87], [18, 74], [26, 56], [20, 38], [4, 26], [-12, 14], [-22, -2], [-18, -20], [-2, -32], [14, -44], [22, -62], [16, -82], [4, -98], [0, -116]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 18, 27),
  dasar: (x, z) => dataran(x, z),
  lereng: () => 9,
  batuan: batuanDi(18),
  mendaki: () => 0,
  pohon: 6,
  tumbuh: tumbuhDi([-70, 70], [-132, 130]),
  cabang: [{ titik: [[1, 47], [-9, 38], [-15, 27], [-15, 13]], lebar: 5 }],
  pelataran: [{ x: 6, z: 56, jari: 17 }],
  pos: [[0.3, 4.2], [0.6, 4.2], [0.905, -4.2]],
  lapang: [
    { nama: 'kolam', x: 6, z: 56, ke: [25, 50], jari: 5.4 }, { nama: 'halaman', u: 0.625, sisi: -11.6, jari: 2.8 },
    { x: 49, z: 68, ke: [24, 62], jari: 9, rumah: true }, { x: 45, z: 28, ke: [21, 40], jari: 9, rumah: true }, { x: -36, z: 56, ke: [-8, 48], jari: 9, rumah: true },
    { x: -45, z: 8, ke: [-20, 2], jari: 9, rumah: true }, { x: 9, z: -8, ke: [-16, -10], jari: 9, rumah: true }, { x: 45, z: -46, ke: [20, -54], jari: 9, rumah: true },
  ],
  judul: { dari: [-14, 13, 112], ke: [6, 1, 50] },
  matahari: 1.25,
  waktu: (selesai) => [1, 1, 0.97, 0.93][selesai] ?? 1,
}

// Babak 3: kebun di luar Makkah. Haditsnya tentang Thaif, tetapi kebun ini hanya tempat latihan, bukan gambaran kota itu.
const kebunLuar: Bentang = {
  debu: 0.35,
  jalur: kurva([[30, 94], [15, 80], [-2, 69], [-18, 56], [-26, 38], [-22, 18], [-10, 2], [2, -14], [4, -34], [-3, -52], [-6, -68]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 24, 35, 0.9),
  dasar: (x, z) => dataran(x, z),
  hijau: (x, z) => halus(34, 17, kePusat('kebun', x, z)) * (0.6 + 0.4 * fbm(x * 0.05 + 3, z * 0.05)),
  lereng: () => 9,
  batuan: batuanDi(24),
  mendaki: () => 0,
  pohon: 6,
  tumbuh(r, semak) {
    // Sebagian semaknya dikumpulkan di kebun, supaya kebunnya hijau.
    const l = tempatnya('kebun')
    if (!semak || !l || r() > 0.45) return tumbuhDi([-72, 72], [-92, 120])(r, semak)
    const a = r() * Math.PI * 2, j = 5 + r() * 22
    return { x: l.x + Math.cos(a) * j, z: l.z + Math.sin(a) * j }
  },
  cabang: [{ titik: [[6, 20], [13, 8], [12, -8], [3, -22]], lebar: 5 }],
  pelataran: [{ x: -4, z: 30, jari: 17 }],
  pos: [[0.475, -4.2]],
  lapang: [
    { nama: 'kebun', x: -4, z: 30, ke: [-24, 26], jari: 5.8 }, { nama: 'kurma', u: 0.31, sisi: 9.8, jari: 1.2 },
    { x: -52, z: 34, ke: [-26, 36], jari: 9, rumah: true }, { x: -46, z: 0, ke: [-18, 10], jari: 9, rumah: true }, { x: 38, z: 2, ke: [13, 2], jari: 9, rumah: true },
  ],
  judul: { dari: [22, 13, 96], ke: [-6, 1, 30] },
  matahari: 1.25,
  waktu: () => 0.87,
}

/** 1 di arah belakang sebuah tempat lapang, 0 di arah lain. Bukit di sana direndahkan, supaya langitnya terlihat dari tempat itu. */
function belakang(nama: string, x: number, z: number) {
  const l = tempatnya(nama)
  if (!l) return 0
  const p = diJalur(l.u), ax = l.x - p.x, az = l.z - p.z, vx = x - l.x, vz = z - l.z, v = Math.hypot(vx, vz) || 1
  return halus(0.3, 0.78, (vx * ax + vz * az) / (v * Math.hypot(ax, az))) * halus(4, 18, v)
}

// Babak 4: lembah di malam hari, tempat tiga kisah tentang malam Isra dan Mi'raj. Di seberang kitab ketiganya ada jam matahari untuk belajar waktu shalat.
const lembahMalam: Bentang = {
  debu: 0.5,
  jalur: kurva([[10, 124], [-6, 110], [-20, 95], [-24, 77], [-14, 61], [4, 52], [20, 42], [27, 25], [20, 8], [4, -3], [-13, -12], [-24, -28], [-20, -46], [-4, -57], [13, -66], [24, -81], [20, -98], [6, -110]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 15, 41, 1 - 0.8 * belakang('waktu', x, z)),
  lereng: () => 9,
  batuan: batuanDi(15),
  mendaki: () => 0,
  pohon: 6,
  tumbuh: tumbuhDi([-62, 64], [-128, 140]),
  pos: [[0.31, 4.2], [0.625, 4.2], [0.935, 4.2]],
  lapang: [
    { nama: 'waktu', u: 0.955, sisi: -12, jari: 3 },
    { x: 34, z: 70, ke: [6, 56], jari: 9, rumah: true }, { x: -40, z: 2, ke: [-16, -14], jari: 9, rumah: true },
  ],
  judul: { dari: [13, 13, 118], ke: [0, 6, 30] },
  matahari: 0.8,
  waktu: () => 0.13,
}

// Babak 5: malam yang lain, di tempat pemain berkemah. Tempatnya bukan Aqabah, dan babnya ditutup saat fajar.
const kemahMalam: Bentang = {
  debu: 0.5,
  jalur: kurva([[16, 84], [4, 70], [-11, 58], [-17, 41], [-8, 25], [7, 14], [15, -3], [9, -20], [-5, -33], [-10, -50]]),
  lebar: () => 6.5,
  alam: (x, z) => dataran(x, z) + bukitDi(x, z, 17, 67, 0.86 - 0.66 * belakang('tenda', x, z)),
  lereng: () => 9,
  batuan: batuanDi(17),
  mendaki: () => 0,
  pohon: 5,
  tumbuh: tumbuhDi([-62, 62], [-90, 122]),
  pos: [[0.6, 4.2]],
  singgah: [[0.27, -2.4]],
  lapang: [{ nama: 'tenda', u: 0.27, sisi: -11.4, jari: 4.4 }, { x: -30, z: -24, ke: [0, -27], jari: 9, rumah: true }],
  judul: { dari: [18, 11, 102], ke: [-12, 3, 30] },
  matahari: 0.8,
  waktu: (selesai) => (selesai ? 0.6 : 0.1),
}

/** Bentang tiap bab. Bab yang punya babak memakai satu bentang untuk tiap babaknya. */
const BENTANG: Record<NomorBab, Bentang[]> = { 1: [rumahMakkah, pinggirLembah, jalanSepi], 2: [padangGembala, membangunKabah, padangTerbuka], 3: [jabalNur, lembahKemah], 4: [dekatKabah, perkampungan, kebunLuar, lembahMalam, kemahMalam], 5: [sekitarKabah, bukitMalam, tepiLaut, madinah] }

// Hanya satu bentang yang aktif. Nilainya diganti oleh pakaiMedan sebelum dunia 3D dibuat.
let b = jabalNur
export let jalur: Titik[] = []
export let PANJANG = 0
export let letakPos: { u: number; x: number; y: number; z: number }[] = []
/** Tempat singgah sebelum kitab pertama di babak ini: tempat barangnya diambil, lalu tempat barangnya diantar. Kosong kalau tidak ada. */
export let letakSinggah: typeof letakPos = []
/** Tempat lapang beserta letaknya di dunia. Tempatnya dicari menurut namanya. */
export let lapang: { nama?: string; u: number; sisi: number; jari: number; rumah?: true; kotak?: Kotak; ke?: [number, number]; x: number; z: number }[] = []
/** Cabang jalan, sudah dipecah menjadi titik-titik yang rapat. */
export let cabang: { titik: XZ[]; lebar: number }[] = []
export let pelataran: { x: number; z: number; jari: number }[] = []
/** Benar kalau pemain bisa berjalan ke segala arah, tidak hanya sepanjang satu garis. */
export const bebas = () => pelataran.length > 0
/** Tempat rumah-rumah. */
export const letakRumah = () => lapang.filter((l) => l.rumah)

/** babak = bagian ke berapa dari bab itu. letakPos hanya berisi pos di babak ini. */
export function pakaiMedan(nomor: NomorBab, babak = 0) {
  b = BENTANG[nomor][babak]
  jalur = []
  for (let i = 0, s = 0; i <= RUAS; i++) {
    const t = b.jalur(i / RUAS), p = jalur[i - 1]
    if (p) s += Math.hypot(t.x - p.x, t.z - p.z, t.y - p.y)
    jalur.push({ ...t, s, lebar: 0 })
  }
  PANJANG = jalur[RUAS].s
  lapang = []
  for (const t of jalur) t.lebar = b.lebar(t.s / PANJANG)
  cabang = (b.cabang ?? []).map(({ titik, lebar }) => { const g = kurva(titik), n = titik.length * 8; return { lebar, titik: Array.from({ length: n + 1 }, (_, i) => g(i / n)) } })
  pelataran = b.pelataran ?? []
  lapang = b.lapang.map((l) => {
    if ('u' in l) return { ...l, ...diSamping(l.u, l.sisi) }
    const n = terdekat(l.x, l.z), p = diJalur(n.u)
    return { ...l, u: n.u, sisi: -(l.x - p.x) * p.az + (l.z - p.z) * p.ax }
  })
  const letakkan = ([u, sisi]: [number, number]) => { const { x, z } = diSamping(u, sisi); return { u, x, z, y: tinggi(x, z) } }
  letakPos = b.pos.map(letakkan)
  letakSinggah = (b.singgah ?? []).map(letakkan)
}
export const batuan = (x: number, z: number, longgar?: number) => b.batuan(x, z, longgar)
export const hijau = (x: number, z: number) => b.hijau?.(x, z) ?? 0
export const kadarDebu = () => b.debu ?? 1
export const hitam = (x: number, z: number) => b.hitam?.(x, z) ?? 0
export const lautan = (x: number, z: number) => b.laut?.(x, z) ?? 0
export const mendaki = (u: number) => b.mendaki(u)
export const tumbuh = (r: () => number, semak: boolean) => b.tumbuh(r, semak)
export const waktuLangit = (selesai: number) => b.waktu(selesai, letakPos.length)
export const kameraJudul = () => b.judul
export const banyakPohon = () => b.pohon ?? 20
export const arahMatahari = () => b.matahari
/** Benar kalau titik ini berada di tempat yang harus dibiarkan kosong. */
export const diLapang = (x: number, z: number, jeda = 0) => lapang.some((l) => Math.hypot(x - l.x, z - l.z) < l.jari + 2 + jeda)

/** Titik di jalur menurut u (0 = awal, 1 = ujung). */
export function diJalur(u: number) {
  const s = jepit(u, 0, 1) * PANJANG
  let a = 0, b = RUAS
  while (b - a > 1) { const m = (a + b) >> 1; if (jalur[m].s <= s) a = m; else b = m }
  const p = jalur[a], q = jalur[b], t = (s - p.s) / (q.s - p.s)
  const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz)
  return { x: campur(p.x, q.x, t), y: campur(p.y, q.y, t), z: campur(p.z, q.z, t), lebar: campur(p.lebar, q.lebar, t), ax: dx / d, az: dz / d }
}

export type Dekat = { u: number; d: number; x: number; y: number; z: number; lebar: number }
/** Titik jalur terdekat dari sebuah posisi. */
export function terdekat(x: number, z: number, hasil: Dekat = { u: 0, d: 0, x: 0, y: 0, z: 0, lebar: 0 }): Dekat {
  let min = Infinity
  for (let i = 0; i < RUAS; i++) {
    const p = jalur[i], q = jalur[i + 1]
    const dx = q.x - p.x, dz = q.z - p.z
    const t = jepit(((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz), 0, 1)
    const cx = p.x + dx * t, cz = p.z + dz * t, d2 = (x - cx) ** 2 + (z - cz) ** 2
    if (d2 < min) {
      min = d2
      hasil.x = cx; hasil.z = cz; hasil.y = p.y + (q.y - p.y) * t
      hasil.lebar = p.lebar + (q.lebar - p.lebar) * t; hasil.u = (p.s + (q.s - p.s) * t) / PANJANG
    }
  }
  hasil.d = Math.sqrt(min)
  return hasil
}

const bantu: Dekat = { u: 0, d: 0, x: 0, y: 0, z: 0, lebar: 0 }
/** Titik terdekat di sebuah cabang, dan arah jalannya di sana. */
export function diCabang(c: (typeof cabang)[number], x: number, z: number) {
  let min = Infinity, px = 0, pz = 0, ax = 0, az = 1
  for (let i = 0; i < c.titik.length - 1; i++) {
    const p = c.titik[i], q = c.titik[i + 1], dx = q.x - p.x, dz = q.z - p.z, l = dx * dx + dz * dz, t = jepit(((x - p.x) * dx + (z - p.z) * dz) / l, 0, 1)
    const cx = p.x + dx * t, cz = p.z + dz * t, d = (x - cx) ** 2 + (z - cz) ** 2
    if (d < min) { min = d; px = cx; pz = cz; ax = dx / Math.sqrt(l); az = dz / Math.sqrt(l) }
  }
  return { d: Math.sqrt(min), x: px, z: pz, ax, az }
}
/** Jarak ke tempat terdekat yang bisa dijalani. Negatif = di dalamnya. */
export function luar(x: number, z: number) {
  const n = terdekat(x, z, { ...bantu })
  let e = n.d - n.lebar
  for (const c of cabang) e = Math.min(e, diCabang(c, x, z).d - c.lebar)
  for (const p of pelataran) e = Math.min(e, Math.hypot(x - p.x, z - p.z) - p.jari)
  return e
}
/** d dan lebar = jarak ke tengah jalan dan lebar jalannya. Di cabang dan pelataran nilainya disamakan dengan jalan utama, jadi d < lebar selalu berarti bisa dijalani. kasar = 1 di pelataran, yang tanahnya tidak serata jalan. */
export function tinggiDanJalur(x: number, z: number) {
  const n = terdekat(x, z, bantu), { u, lebar } = n
  let e = n.d - lebar, dasar = n.y, kasar = 0
  for (const c of cabang) { const k = diCabang(c, x, z).d - c.lebar; if (k < e) { e = k; dasar = b.dasar!(x, z) } }
  for (const p of pelataran) { const k = Math.hypot(x - p.x, z - p.z) - p.jari; if (k < e) { e = k; kasar = halus(0, -4, k); dasar = b.dasar!(x, z) + kasar * 0.16 * fbm(x * 0.31, z * 0.31 + 5) } }
  const w = 1 - halus(0.6, b.lereng(u), e)
  return { y: campur(b.alam(x, z), dasar, w), d: Math.max(0, e + lebar), lebar, u, kasar }
}
export const tinggi = (x: number, z: number) => tinggiDanJalur(x, z).y
/** Menahan pemain agar tetap di jalur. Posisi di luar batas digeser ke tepi terdekat. */
export function batasi(x: number, z: number) {
  const n = terdekat(x, z, bantu)
  if (n.d <= n.lebar) return { x, z, u: n.u }
  let k = n.lebar / n.d, e = n.d - n.lebar, hasil = { x: n.x + (x - n.x) * k, z: n.z + (z - n.z) * k, u: n.u }
  for (const [p, d, lebar] of [...cabang.map((c) => { const q = diCabang(c, x, z); return [q, q.d, c.lebar] as const }), ...pelataran.map((q) => [q, Math.hypot(x - q.x, z - q.z), q.jari] as const)]) {
    if (d <= lebar) return { x, z, u: n.u }
    if (d - lebar < e) { e = d - lebar; k = lebar / d; hasil = { x: p.x + (x - p.x) * k, z: p.z + (z - p.z) * k, u: n.u } }
  }
  return hasil
}

/** Titik di samping jalur. Sisi dalam meter: positif = kanan orang yang mendaki. */
export function diSamping(u: number, sisi: number) {
  const p = diJalur(u)
  return { x: p.x - p.az * sisi, z: p.z + p.ax * sisi }
}
/** Tempat unta menepi di pelataran Gua Hira, beberapa langkah sebelum ujung jalan. */
export const depanGua = () => diSamping(1 - 8.2 / PANJANG, 2.2)
/** Bidang tempat kegiatan. x ke kanan layar, z ke arah kamera, dan tingginya mengikuti tanah. */
export function meja(pusat: { x: number; z: number }, kanan: { x: number; z: number }) {
  const letak = (x: number, z: number) => ({ x: pusat.x + kanan.x * x - kanan.z * z, z: pusat.z + kanan.z * x + kanan.x * z })
  return {
    /** Putaran benda supaya sumbu x-nya sejajar dengan bidang ini. */
    putar: Math.atan2(-kanan.z, kanan.x),
    /** Arah dari bidang ke kamera. */
    dekat: { x: -kanan.z, z: kanan.x },
    letak,
    titik(x: number, z: number, naik = 0): [number, number, number] { const p = letak(x, z); return [p.x, tinggi(p.x, p.z) + naik, p.z] },
  }
}

pakaiMedan(3)
