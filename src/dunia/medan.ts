import type { NomorBab } from '../data/bab'
import { campur, derau, fbm, halus, jepit } from './acak'

const RUAS = 360
type Titik = { x: number; y: number; z: number; s: number; lebar: number }
type XZ = { x: number; z: number }

/** Bentang alam satu bab. Bentuk dan ukurannya ilustrasi, bukan peta sebenarnya. */
type Bentang = {
  /** Titik jalur untuk k dari 0 sampai 1. */
  jalur: (k: number) => { x: number; y: number; z: number }
  lebar: (u: number) => number
  /** Tinggi tanah asli, sebelum diratakan untuk jalur. */
  alam: (x: number, z: number) => number
  /** Seberapa hijau tanahnya, 0 sampai 1. Kosong = tandus. */
  hijau?: (x: number, z: number) => number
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
  /** Tempat yang dibiarkan kosong dari batu dan tumbuhan, dan tidak bisa ditembus unta. */
  lapang: { nama?: string; u: number; sisi: number; jari: number; rumah?: true }[]
  /** Letak dan arah kamera di layar judul. */
  judul: { dari: [number, number, number]; ke: [number, number, number] }
  /** Arah datangnya sinar matahari, dalam radian. */
  matahari: number
  /** Terang langit (0 malam, 1 pagi) setelah sejumlah pos selesai. */
  waktu: (selesai: number, jumlah: number) => number
}

// Bab 3: Jabal Nur. Jalurnya masuk dari lembah, lalu melingkari gunung sampai mulut gua.
const JARI = 84, TINGGI = 50, PUTARAN = 4.6, AKHIR = 19
/** Bagian awal jalur yang berada di lembah datar. */
const LEMBAH = 0.16
const profil = (r: number) => TINGGI * Math.pow(jepit(1 - r / JARI, 0, 1), 1.3)
const jabalNur: Bentang = {
  jalur(k) {
    let r: number, y: number, sudut: number
    if (k < LEMBAH) {
      const t = k / LEMBAH
      r = campur(JARI + 46, JARI, t); y = 0; sudut = Math.PI / 2 + 0.1 * Math.sin(t * Math.PI)
    } else {
      const v = (k - LEMBAH) / (1 - LEMBAH), rr = AKHIR + (JARI - AKHIR) * Math.pow(1 - v, 1.5)
      // Di ujung, jalur berbelok masuk ke tebing supaya pemain datang menghadap mulut gua.
      r = rr - 6.5 * halus(0.95, 1, v); y = profil(rr); sudut = Math.PI / 2 - PUTARAN * (v < 0.95 ? v : 0.95 + (v - 0.95) * 0.4)
    }
    return { x: Math.cos(sudut) * r, y, z: Math.sin(sudut) * r }
  },
  // Lebar di lembah, menyempit di lereng, lalu melebar lagi di pelataran gua.
  lebar: (u) => campur(11, 2.9, halus(0.12, 0.26, u)) + 1.7 * halus(0.95, 0.99, u),
  alam(x, z) {
    const r = Math.hypot(x, z)
    const isi = halus(JARI + 8, JARI - 26, r)
    const rr = r + 10 * fbm(x * 0.028 + 3, z * 0.028) * halus(6, 26, r)
    const tebing = (Math.pow(1 - Math.abs(derau(x * 0.075, z * 0.075)), 2) * 7.5 + (1 - Math.abs(derau(x * 0.21 + 9, z * 0.21))) * 2.4) * isi * halus(3, 16, r)
    const tepi = 9 * Math.pow(halus(JARI + 50, JARI + 90, r), 2) * (1 + fbm(x * 0.03, z * 0.03))
    return profil(rr) + tebing - 2.5 * isi + 0.7 * fbm(x * 0.05, z * 0.05) + tepi
  },
  lereng: (u) => campur(7.5, 4.6, halus(0.9, 0.98, u)),
  batuan: (x, z, longgar = 0) => halus(JARI + 6 + longgar, JARI - 12 - longgar, Math.hypot(x, z)),
  mendaki: (u) => halus(0.15, 0.26, u),
  tumbuh(r, semak) {
    const a = r() * Math.PI * 2, j = semak ? JARI - 14 + r() * 66 : JARI + 8 + r() * 46
    return { x: Math.cos(a) * j, z: Math.sin(a) * j }
  },
  pos: [[0.045, -4.5], [0.17, 4.2], [0.52, 2], [1, 0], [0.1, 0.6], [0.035, 5], [0.145, -5]],
  // Perkemahan, tempat kegiatan lima kebaikan.
  lapang: [{ u: 0.1, sisi: 7.6, jari: 5.6 }],
  judul: { dari: [9, 9, 146], ke: [4, 21, 0] },
  matahari: 2.6,
  // Pos pertama membawa langit dari malam ke subuh. Pos berikutnya membawanya ke pagi.
  waktu: (selesai, jumlah) => (selesai ? 0.6 + (0.4 * (selesai - 1)) / (jumlah - 1) : 0),
}

// Bab 1: lembah Makkah, lembah tandus yang diapit gunung batu. Jalurnya menyusuri dasar lembah.
const tengah = (z: number) => 17 * Math.sin(z * 0.036 + 0.5)
/** Jarak ke garis tengah lembah. Garisnya diteruskan ke luar jalur, jadi kedua ujung lembah tetap terbuka. */
const dariTengah = (x: number, z: number) => Math.abs(x - tengah(z)) + 7 * fbm(x * 0.03 + 5, z * 0.03)
const lembahMakkah: Bentang = {
  jalur(k) { const z = campur(100, -100, k); return { x: tengah(z), y: 1.1 * Math.sin(z * 0.045), z } },
  lebar: () => 7.5,
  alam(x, z) {
    const d = dariTengah(x, z), naik = halus(24, 82, d)
    const puncak = 30 + 20 * fbm(x * 0.018 - 4, z * 0.018 + 2)
    const tebing = (Math.pow(1 - Math.abs(derau(x * 0.07 + 3, z * 0.07)), 2) * 9 + (1 - Math.abs(derau(x * 0.2, z * 0.2 + 7))) * 2.6) * halus(26, 46, d)
    return 1.1 * Math.sin(z * 0.045) + puncak * Math.pow(naik, 1.15) + tebing + 0.8 * fbm(x * 0.05, z * 0.05)
  },
  lereng: () => 9,
  batuan: (x, z, longgar = 0) => halus(24 - longgar, 40 + longgar, dariTengah(x, z)),
  mendaki: () => 0,
  tumbuh(r, semak) {
    const z = campur(-140, 140, r()), s = r() < 0.5 ? -1 : 1
    return { x: tengah(z) + s * (semak ? 9 + r() * 26 : 13 + r() * 18), z }
  },
  pos: [[0.08, -4.3], [0.29, 4.3], [0.52, -4.2], [0.75, 4.2], [0.97, -3.6]],
  // Rumah-rumah di kedua sisi, dan kandang kambing di dekat pos ketiga.
  lapang: [{ u: 0.21, sisi: -20, jari: 9, rumah: true }, { u: 0.27, sisi: 21, jari: 10, rumah: true }, { u: 0.4, sisi: 19, jari: 8, rumah: true }, { u: 0.36, sisi: -21, jari: 8, rumah: true }, { u: 0.52, sisi: -13, jari: 5 }],
  judul: { dari: [6, 15, 126], ke: [-9, 6, 40] },
  // Sinarnya datang searah lembah, supaya dasar lembah tidak tertutup bayangan gunung.
  matahari: 1.95,
  waktu: (selesai, jumlah) => 0.64 + (0.36 * selesai) / jumlah,
}

// Bab 2: padang gembala. Tanahnya terbuka dan bergelombang, ditumbuhi rumput, dengan bukit batu rendah di kejauhan.
const belok = (z: number) => 20 * Math.sin(z * 0.043 + 0.9)
const dariJalan = (x: number, z: number) => Math.abs(x - belok(z)) + 10 * fbm(x * 0.024 - 3, z * 0.024 + 8)
const gelombang = (z: number) => 1.7 * Math.sin(z * 0.034 + 1)
const padangGembala: Bentang = {
  jalur(k) { const z = campur(100, -100, k); return { x: belok(z), y: gelombang(z), z } },
  lebar: () => 7,
  alam(x, z) {
    const d = dariJalan(x, z), naik = halus(36, 105, d)
    const bukit = (14 + 13 * fbm(x * 0.02 + 6, z * 0.02 - 1)) * Math.pow(naik, 1.3)
    const batu = Math.pow(1 - Math.abs(derau(x * 0.06 - 2, z * 0.06)), 2) * 6 * halus(50, 80, d)
    return gelombang(z) + 1.5 * fbm(x * 0.035 + 1, z * 0.035) * halus(8, 24, d) + bukit + batu
  },
  hijau: (x, z) => halus(-0.35, 0.45, fbm(x * 0.045 + 12, z * 0.045)) * halus(80, 40, dariJalan(x, z)),
  lereng: () => 10,
  batuan: (x, z, longgar = 0) => halus(50 - longgar, 76 + longgar, dariJalan(x, z)),
  mendaki: () => 0,
  tumbuh(r, semak) {
    const z = campur(-140, 140, r()), s = r() < 0.5 ? -1 : 1
    return { x: belok(z) + s * (semak ? 9 + r() * 40 : 16 + r() * 34), z }
  },
  pos: [[0.075, 4.2], [0.31, 4.2], [0.52, 4.2], [0.76, -4], [0.97, 3.6]],
  // Kandang, timbangan, dinding, dan sumur, lalu dua kelompok rumah.
  lapang: [{ u: 0.11, sisi: -15.5, jari: 5.6 }, { u: 0.335, sisi: -5.6, jari: 1.7 }, { u: 0.545, sisi: -11.6, jari: 3.8 }, { u: 0.21, sisi: 9.5, jari: 1.7 }, { u: 0.56, sisi: -25.5, jari: 9, rumah: true }, { u: 0.9, sisi: -21, jari: 9, rumah: true }],
  judul: { dari: [0, 11, 118], ke: [-60, 1, 74] },
  // Sinarnya datang dari sisi jalan, supaya bagian depan kandang, timbangan, dan dinding tidak gelap.
  matahari: 0.85,
  waktu: (selesai, jumlah) => 0.72 + (0.28 * selesai) / jumlah,
}

// Bab 4: bukit-bukit batu di sekitar Makkah. Di balik salah satu bukitnya ada lembah kecil yang tidak terlihat dari jalan.
const liku = (z: number) => 16 * Math.sin(z * 0.037 - 1.1)
const dariLiku = (x: number, z: number) => Math.abs(x - liku(z)) + 6 * fbm(x * 0.03 - 7, z * 0.03 + 2)
const landai = (z: number) => 0.9 * Math.sin(z * 0.028 + 0.6)
/** Lembahnya makin sempit ke ujung jalan. */
const longgar4 = (z: number) => campur(25, 15, halus(-30, -92, z))
/** Jarak ke tengah sebuah tempat lapang bab ini. */
const kePusat = (i: number, x: number, z: number) => (lapang[i] ? Math.hypot(x - lapang[i].x, z - lapang[i].z) : Infinity)
const bukitMakkah: Bentang = {
  jalur(k) { const z = campur(100, -100, k); return { x: liku(z), y: landai(z), z } },
  lebar: (u) => campur(7, 5.4, halus(0.8, 0.95, u)),
  alam(x, z) {
    const d = dariLiku(x, z), w = longgar4(z), naik = halus(w, w + 52, d)
    const puncak = 34 + 18 * fbm(x * 0.019 + 9, z * 0.019 - 6)
    const tebing = (Math.pow(1 - Math.abs(derau(x * 0.07 - 5, z * 0.07 + 1)), 2) * 9 + (1 - Math.abs(derau(x * 0.2 + 4, z * 0.2))) * 2.6) * halus(w + 2, w + 22, d)
    const y = landai(z) + puncak * Math.pow(naik, 1.12) + tebing + 0.6 * fbm(x * 0.05 + 2, z * 0.05)
    const r = kePusat(0, x, z)
    if (r > 30) return y
    // Punggung bukit yang melingkari lembah kecilnya.
    return campur(y, landai(z) + 0.3 * fbm(x * 0.06, z * 0.06), halus(18, 10, r)) + 6.6 * Math.exp(-(((r - 14) / 3.3) ** 2)) * (1 + 0.3 * fbm(x * 0.12, z * 0.12))
  },
  hijau: (x, z) => halus(15, 6, kePusat(3, x, z)) * 0.9,
  lereng: () => 9,
  batuan(x, z, longgar = 0) {
    const w = longgar4(z), r = kePusat(0, x, z)
    return Math.max(halus(w - longgar, w + 15 + longgar, dariLiku(x, z)), halus(19 + longgar, 15, r)) * halus(9, 12.5, r)
  },
  mendaki: () => 0,
  tumbuh(r, semak) {
    // Sebagian semaknya dikumpulkan di kebun, supaya kebunnya hijau.
    if (semak && r() < 0.4) { const a = r() * Math.PI * 2, j = 3 + r() * 11; return { x: lapang[3].x + Math.cos(a) * j, z: lapang[3].z + Math.sin(a) * j } }
    const z = campur(-140, 140, r()), s = r() < 0.5 ? -1 : 1
    return { x: liku(z) + s * (semak ? 9 + r() * 24 : 13 + r() * 15), z }
  },
  pos: [[0.07, 4.2], [0.19, -4], [0.32, 4.2], [0.45, -4.2], [0.57, 4], [0.7, -4.2], [0.84, 3.6], [0.97, -3]],
  // Lembah di balik bukit, kolam, halaman, dan kebun, lalu tiga kelompok rumah.
  lapang: [{ u: 0.1, sisi: -29.5, jari: 10 }, { u: 0.35, sisi: -13.4, jari: 5.4 }, { u: 0.475, sisi: 11.6, jari: 2.8 }, { u: 0.725, sisi: 13, jari: 4.4 }, { u: 0.2, sisi: 21, jari: 9, rumah: true }, { u: 0.49, sisi: 26, jari: 9, rumah: true }, { u: 0.6, sisi: -21, jari: 9, rumah: true }],
  judul: { dari: [-14, 14, 128], ke: [-14, 5, 40] },
  // Sinarnya sedikit dari sisi kanan jalan, supaya punggung bukit dan kolamnya terang.
  matahari: 1.25,
  // Siang, lalu sore di kebun. Dua bacaan terakhir terjadi pada malam hari menurut haditsnya, dan babnya ditutup saat fajar.
  waktu: (selesai) => [1, 1, 1, 0.97, 0.93, 0.87, 0.13, 0.13, 0.6][selesai] ?? 1,
}

// Bab 5 punya empat babak, dan tiap babak punya bentangnya sendiri. Semuanya ilustrasi, bukan peta jalan hijrah.
/** Tebing dan puncak di kedua sisi jalan, mulai dari jarak `w`. */
const tebingSisi = (x: number, z: number, d: number, w: number, benih: number) =>
  ((Math.pow(1 - Math.abs(derau(x * 0.07 + benih, z * 0.07 - 3)), 2) * 8 + (1 - Math.abs(derau(x * 0.2 - 6, z * 0.2 + benih))) * 2.4) * halus(w + 2, w + 22, d))
/** Letak sebuah tempat lapang menurut namanya. Belum ada selama bentangnya masih disusun. */
const tempatnya = (nama: string) => lapang.find((l) => l.nama === nama)

// Babak 1: Makkah. Lembahnya lebar di sekitar Ka'bah, lalu menyempit di antara bukit batu.
const jalanKeluar = (z: number) => 12 * Math.sin(z * 0.034 + 0.2)
const dariKeluar = (x: number, z: number) => Math.abs(x - jalanKeluar(z)) + 6 * fbm(x * 0.03 + 11, z * 0.03 - 4)
const lebarMakkah = (z: number) => campur(19, 50, halus(12, 56, z))
const pinggirMakkah: Bentang = {
  jalur(k) { const z = campur(98, -52, k); return { x: jalanKeluar(z), y: 0.7 * Math.sin(z * 0.04), z } },
  lebar: () => 7,
  alam(x, z) {
    const d = dariKeluar(x, z), w = lebarMakkah(z), puncak = 32 + 17 * fbm(x * 0.019 - 6, z * 0.019 + 9)
    return 0.7 * Math.sin(z * 0.04) + puncak * Math.pow(halus(w, w + 54, d), 1.14) + tebingSisi(x, z, d, w, 8) + 0.5 * fbm(x * 0.05 + 7, z * 0.05)
  },
  lereng: () => 9,
  batuan(x, z, longgar = 0) { const w = lebarMakkah(z); return halus(w - longgar, w + 15 + longgar, dariKeluar(x, z)) },
  mendaki: () => 0,
  tumbuh(r, semak) {
    const z = campur(-90, 130, r()), s = r() < 0.5 ? -1 : 1
    return { x: jalanKeluar(z) + s * (semak ? 9 + r() * 26 : 13 + r() * 15), z }
  },
  pos: [[0.6, -4.2]],
  // Ka'bah berdiri di dasar lembah yang terbuka, dan rumah-rumahnya menjauh dari sana.
  lapang: [{ nama: 'bekal', u: 0.64, sisi: 11.8, jari: 2.8 }, { nama: 'tengara', u: 0.2, sisi: 27, jari: 11.5 }, { u: 0.09, sisi: -21, jari: 9, rumah: true }, { u: 0.29, sisi: -24, jari: 9, rumah: true }, { u: 0.415, sisi: 21, jari: 9, rumah: true }],
  judul: { dari: [-9, 13, 128], ke: [10, 3, 40] },
  matahari: 1.95,
  waktu: () => 0.95,
}

// Babak 2: jalan menanjak di antara bukit batu pada malam hari. Guanya ada di kaki sebuah bukit di sisi jalan.
const tanjakan = (z: number) => 15 * Math.sin(z * 0.045 + 1)
const naikBukit = (z: number) => 11 * halus(78, -60, z) + 0.5 * Math.sin(z * 0.06)
const dariTanjakan = (x: number, z: number) => Math.abs(x - tanjakan(z)) + 5 * fbm(x * 0.035 - 8, z * 0.035 + 3)
const bukitMalam: Bentang = {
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
const kelok = (z: number) => 25 * Math.sin(z * 0.05 + 0.4)
const dariKelok = (x: number, z: number) => Math.abs(x - 0.75 * kelok(z)) + 6 * fbm(x * 0.03 - 5, z * 0.03 + 12)
const rataMadinah = (z: number) => 0.5 * Math.sin(z * 0.036 + 1.3)
/** Kebunnya paling rimbun di awal jalan, lalu menipis di perkampungan. */
const kebunKurma = (z: number) => campur(0.3, 1, halus(-10, 34, z))
const madinah: Bentang = {
  jalur(k) { const z = campur(118, -118, k); return { x: kelok(z), y: rataMadinah(z), z } },
  lebar: () => 7,
  alam(x, z) {
    const d = dariKelok(x, z), w = 58, puncak = 13 + 9 * fbm(x * 0.02 + 3, z * 0.02 - 5)
    return rataMadinah(z) + puncak * Math.pow(halus(w, w + 48, d), 1.2) + tebingSisi(x, z, d, w + 4, 22) * 0.45 + 0.5 * fbm(x * 0.05 - 4, z * 0.05)
  },
  hijau: (x, z) => kebunKurma(z) * halus(58, 36, dariKelok(x, z)) * (0.62 + 0.38 * fbm(x * 0.05 - 9, z * 0.05)),
  hitam: (x, z) => halus(52, 66, dariKelok(x, z)),
  lereng: () => 9,
  batuan: (x, z, longgar = 0) => halus(56 - longgar, 70 + longgar, dariKelok(x, z)),
  mendaki: () => 0,
  tumbuh(r, semak) {
    const z = campur(-140, 140, r()), s = r() < 0.5 ? -1 : 1
    return { x: kelok(z) + s * (semak ? 9 + r() * 30 : 15 + r() * 26), z }
  },
  pos: [[0.3, 4.2], [0.6, -4.2], [0.89, 4]],
  lapang: [{ nama: 'teduh', u: 0.33, sisi: -12.8, jari: 3.6 }, { nama: 'bata', u: 0.635, sisi: 12.6, jari: 3.4 }, { nama: 'bagi', u: 0.92, sisi: -12, jari: 2.8 }, { nama: 'tengara', u: 0.55, sisi: -25, jari: 11.5 }, { u: 0.44, sisi: 24, jari: 9, rumah: true }, { u: 0.73, sisi: 24, jari: 9, rumah: true }, { u: 0.78, sisi: -24, jari: 9, rumah: true }, { u: 0.97, sisi: 22, jari: 9, rumah: true }],
  judul: { dari: [26, 15, 136], ke: [4, 1, 40] },
  matahari: 1.2,
  waktu: (selesai) => [1, 1, 0.96, 0.92][selesai] ?? 1,
}

/** Bentang tiap bab. Bab yang punya babak memakai satu bentang untuk tiap babaknya. */
const BENTANG: Record<NomorBab, Bentang[]> = { 1: [lembahMakkah], 2: [padangGembala], 3: [jabalNur], 4: [bukitMakkah], 5: [pinggirMakkah, bukitMalam, tepiLaut, madinah] }

// Hanya satu bentang yang aktif. Nilainya diganti oleh pakaiMedan sebelum dunia 3D dibuat.
let b = jabalNur
export let jalur: Titik[] = []
export let PANJANG = 0
export let letakPos: { u: number; x: number; y: number; z: number }[] = []
/** Tempat lapang beserta letaknya di dunia. Di Bab 3 yang pertama adalah perkemahan, di Bab 1 yang terakhir adalah kandang. Urutan di Bab 2 ada di padang.ts, dan di Bab 4 ada di makkah.ts. Di Bab 5 tempatnya dicari menurut namanya. */
export let lapang: { nama?: string; u: number; sisi: number; jari: number; rumah?: true; x: number; z: number }[] = []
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
  lapang = b.lapang.map((l) => ({ ...l, ...diSamping(l.u, l.sisi) }))
  letakPos = b.pos.map(([u, sisi]) => {
    const { x, z } = diSamping(u, sisi)
    return { u, x, z, y: tinggi(x, z) }
  })
}
export const batuan = (x: number, z: number, longgar?: number) => b.batuan(x, z, longgar)
export const hijau = (x: number, z: number) => b.hijau?.(x, z) ?? 0
export const hitam = (x: number, z: number) => b.hitam?.(x, z) ?? 0
export const lautan = (x: number, z: number) => b.laut?.(x, z) ?? 0
export const mendaki = (u: number) => b.mendaki(u)
export const tumbuh = (r: () => number, semak: boolean) => b.tumbuh(r, semak)
export const waktuLangit = (selesai: number) => b.waktu(selesai, letakPos.length)
export const kameraJudul = () => b.judul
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
export function tinggiDanJalur(x: number, z: number) {
  const n = terdekat(x, z, bantu)
  const w = 1 - halus(n.lebar + 0.6, n.lebar + b.lereng(n.u), n.d)
  return { y: campur(b.alam(x, z), n.y, w), d: n.d, lebar: n.lebar, u: n.u }
}
export const tinggi = (x: number, z: number) => tinggiDanJalur(x, z).y
/** Menahan pemain agar tetap di jalur. Posisi di luar batas digeser ke tepi terdekat. */
export function batasi(x: number, z: number) {
  const n = terdekat(x, z, bantu)
  if (n.d <= n.lebar) return { x, z, u: n.u }
  const k = n.lebar / n.d
  return { x: n.x + (x - n.x) * k, z: n.z + (z - n.z) * k, u: n.u }
}

/** Titik di samping jalur. Sisi dalam meter: positif = kanan orang yang mendaki. */
export function diSamping(u: number, sisi: number) {
  const p = diJalur(u)
  return { x: p.x - p.az * sisi, z: p.z + p.ax * sisi }
}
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
