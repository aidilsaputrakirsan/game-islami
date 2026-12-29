import * as T from 'three'
import type { IdLihat } from '../data/lihat'
import { campur, pengacak } from './acak'
import { benda, gabung, kain } from './benda'
import { balok, matAus, matBatu, matKayu, matPejal, pahat, tumpulkan } from './bentang'
import { buatKambing } from './hewan'
import { diJalur, diSamping, lapang, letakRumah, letakSinggah, meja, tinggi } from './medan'
import type { Lihat } from './tengara'

export type Kampung = ReturnType<typeof buatKampung>
const DINDING = ['#b7936b', '#a5835f', '#c4a27a', '#b08d68']

/** Rumah batu berbentuk kotak. Pintunya menghadap +z. */
function rumah(l: number, t: number, d: number, benih: number, cahaya: T.Material) {
  const g = new T.Group(), kayu = new T.MeshStandardMaterial({ color: '#5f4229', flatShading: true, roughness: 1 }), dinding = matBatu(DINDING[benih % 4])
  const tambah = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o) }
  // Badan rumah ditanam sedikit ke tanah, supaya tidak menggantung di tanah yang miring.
  tambah(pahat(new T.BoxGeometry(l, t + 1.2, d, 4, 4, 4), 0.14, benih), dinding, 0, t / 2 - 0.6, 0)
  tambah(pahat(new T.BoxGeometry(l + 0.24, 0.3, d + 0.24, 4, 1, 4), 0.08, benih + 9), dinding, 0, t + 0.1, 0)
  tambah(new T.BoxGeometry(0.95, 1.75, 0.1), new T.MeshStandardMaterial({ color: '#2c2019', roughness: 1 }), -l * 0.16, 0.85, d / 2 + 0.05)
  tambah(new T.BoxGeometry(1.3, 0.16, 0.24), kayu, -l * 0.16, 1.82, d / 2 + 0.08)
  tambah(new T.BoxGeometry(0.42, 0.36, 0.08), cahaya, l * 0.28, t * 0.62, d / 2 + 0.07)
  for (let i = 0; i < 4; i++) tambah(new T.CylinderGeometry(0.07, 0.07, 0.5, 5).rotateX(Math.PI / 2), kayu, (i / 3 - 0.5) * l * 0.8, t - 0.18, d / 2 + 0.16)
  return g
}
/** Peneduh kain di depan rumah. */
function peneduh(l: number, warna: string, garis: string) {
  const g = new T.Group(), kayu = new T.MeshStandardMaterial({ color: '#6a482d', flatShading: true, roughness: 1 })
  const atap = new T.Mesh(new T.BoxGeometry(l, 0.04, 1.7).rotateX(0.2), kain(warna, garis, 5))
  atap.position.set(0, 2.05, 0.85)
  g.add(atap)
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 2.6, 5), kayu); o.position.set((s * l) / 2 - s * 0.1, 0.6, 1.6); g.add(o) }
  g.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })
  return g
}

/** Bidang setempat di sebuah tempat lapang: x sejajar jalur, z menuju jalur, atau menuju titik yang dihadapinya. */
export function setempat(l: { u: number; x: number; z: number; ke?: [number, number] }) {
  const dekat = l.ke ? { x: l.ke[0], z: l.ke[1] } : diSamping(l.u, 0), putar = Math.atan2(dekat.x - l.x, dekat.z - l.z), c = Math.cos(putar), s = Math.sin(putar)
  return {
    putar,
    /** Dari titik setempat ke titik dunia, menempel di tanah. */
    titik(x: number, z: number, naik = 0) { const px = l.x + x * c + z * s, pz = l.z - x * s + z * c; return new T.Vector3(px, tinggi(px, pz) + naik, pz) },
  }
}

/** Kelompok rumah di tempat-tempat lapang. Semuanya ilustrasi, dan tidak ada yang mewakili rumah siapa pun. */
export function permukiman(tempat: typeof lapang, cahaya: T.Material, r: () => number) {
  const grup = new T.Group()
  tempat.forEach((l, i) => {
    const { putar: hadap, titik } = setempat(l)
    const denah: [number, number, number, number, number, number][] = [[-4.3, 0.6, 4.6, 2.9, 4, 0.12], [1.5, -1.4, 5.4, 3.4, 4.6, -0.06], [6.1, 1.2, 3.8, 2.5, 3.6, -0.2], [-1.6, -6.6, 5, 4.1, 4, 0.05]]
    denah.slice(0, l.jari > 8 ? 4 : 3).forEach(([x, z, p, t, d, putar], n) => {
      const o = rumah(p, t + r() * 0.5, d, i * 4 + n, cahaya)
      o.position.copy(titik(x, z))
      o.rotation.y = hadap + putar
      if (n === (i % 2 ? 2 : 0)) { const w = peneduh(p * 0.8, i % 2 ? '#3f6f86' : '#a8402f', '#f0e2c0'); w.position.z = d / 2; o.add(w) }
      grup.add(o)
    })
    for (const [n, buat] of [benda.tempayan, benda.tempayan, benda.kendi].entries()) {
      const o = buat()
      o.position.copy(titik(-1.2 + n * 0.85, 1.9 - n * 0.2))
      o.scale.setScalar(n ? 0.8 : 1)
      grup.add(o)
    }
  })
  return gabung(grup)
}
/** Sumur dengan bibir batu dan kerekan kayu. Hanya hiasan. */
export function sumur() {
  const g = new T.Group(), batu = ['#a8937d', '#96826e', '#b5a18b'].map(matPejal), kayu = matKayu(), tali = new T.MeshStandardMaterial({ color: '#b79a68', roughness: 1 })
  const tambah = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o }
  for (let b = 0; b < 2; b++) for (let i = 0; i < 11; i++) {
    const a = ((i + b * 0.5) / 11) * Math.PI * 2
    tambah(balok(0.6, 0.4, 0.4, i + b * 11, 1, 0.09), batu[(i * 2 + b) % 3], Math.sin(a) * 0.95, 0.16 + b * 0.38, Math.cos(a) * 0.95).rotation.y = a
  }
  // Dinding dalamnya gelap dan airnya lebih rendah daripada bibirnya, supaya terlihat dalam.
  tambah(new T.CylinderGeometry(0.79, 0.79, 0.74, 18, 1, true), new T.MeshStandardMaterial({ color: '#4c4036', roughness: 1, side: T.BackSide }), 0, 0.37, 0)
  tambah(new T.CircleGeometry(0.79, 20).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#27434f', roughness: 0.25 }), 0, 0.2, 0)
  for (const s of [-1, 1]) {
    tambah(new T.CylinderGeometry(0.06, 0.085, 2.35, 9), kayu, s * 1.08, 1.1, 0)
    tambah(new T.TorusGeometry(0.085, 0.022, 5, 10).rotateX(Math.PI / 2), tali, s * 1.08, 2.1, 0)
  }
  tambah(new T.CylinderGeometry(0.065, 0.065, 2.5, 9), kayu, 0, 2.18, 0).rotation.z = Math.PI / 2
  for (let i = 0; i < 4; i++) tambah(new T.TorusGeometry(0.078, 0.02, 5, 12).rotateY(Math.PI / 2), tali, 0.02 + i * 0.042, 2.18, 0)
  tambah(new T.CylinderGeometry(0.016, 0.016, 0.8, 5), tali, 0.1, 1.74, 0)
  // Timba dari kulit, dengan bibir yang ditahan gelang kayu.
  const kulit = new T.MeshStandardMaterial({ color: '#8d5a35', roughness: 0.85, side: T.DoubleSide })
  tambah(new T.LatheGeometry([[0, 0], [0.1, 0.01], [0.17, 0.08], [0.195, 0.18], [0.18, 0.29]].map(([x, y]) => new T.Vector2(x, y)), 16), kulit, 0.1, 1, 0)
  tambah(new T.TorusGeometry(0.182, 0.017, 5, 16).rotateX(Math.PI / 2), kayu, 0.1, 1.29, 0)
  tambah(new T.TorusGeometry(0.18, 0.012, 4, 12, Math.PI).scale(1, 0.55, 1), tali, 0.1, 1.27, 0)
  return g
}

export const bahanJendela = () => new T.MeshStandardMaterial({ color: '#4a3524', emissive: '#ffae4f', emissiveIntensity: 0 })
/** Jendela meredup ketika pagi datang. */
export const redupkan = (cahaya: T.MeshStandardMaterial, waktu: number) => { cahaya.emissiveIntensity = campur(2.4, 0, Math.min(1, Math.max(0, (waktu - 0.5) / 0.3))) }

/** Pagar batu rendah, terbuka ke arah jalur. bukaan = setengah lebar bukaannya, dalam radian. */
export function pagarKandang(titik: ReturnType<typeof setempat>['titik'], r: () => number, bukaan = 0.96) {
  const n = Math.round((75 * (Math.PI - bukaan)) / (Math.PI - 0.96)), pagar = new T.InstancedMesh(tumpulkan(pahat(new T.IcosahedronGeometry(0.34, 1), 0.16, 77), 0.7), matAus('#a68c74'), n), o = new T.Object3D()
  for (let i = 0; i < n; i++) {
    const atas = i % 3 === 2, a = campur(bukaan, Math.PI * 2 - bukaan, (i + r() * 0.4) / n), v = titik(Math.sin(a) * 4.7, Math.cos(a) * 3.7 - 0.6, atas ? 0.52 : 0.14)
    o.position.copy(v)
    o.rotation.set(r() * 3, r() * 6, r() * 3)
    o.scale.setScalar((atas ? 0.8 : 1) + r() * 0.35)
    o.updateMatrix()
    pagar.setMatrixAt(i, o.matrix)
  }
  pagar.castShadow = pagar.receiveShadow = true
  return pagar
}

/** Kandang dan lima kambingnya. */
function buatKandang(grup: T.Group, l: (typeof lapang)[number], r: () => number) {
  const { titik, putar } = setempat(l)
  grup.add(pagarKandang(titik, r))
  const warna = ['#7a5a44', '#efe6d6', '#8a6a50', '#d9c7a6', '#e9dfcd']
  const kambing = [-2.75, -1.35, 0, 1.35, 2.75].map((x, i) => {
    const anak = i % 4 !== 0, k = buatKambing(warna[i], i * 5 + 31, anak), tempat = titik(x, anak ? -0.35 : -0.85)
    k.grup.scale.setScalar(anak ? 0.72 : 1.12)
    k.grup.position.copy(tempat)
    k.grup.rotation.y = putar + (2 - i) * 0.12
    grup.add(k.grup)
    return { badan: k, grup: k.grup, anak, tempat, hadap: k.grup.rotation.y, x }
  })
  return { titik, kambing }
}

/**
 * Rumah kecil yang atapnya kayu dan rumput idzkhir, dengan rumputnya yang masih tumbuh dan yang sudah diikat di depannya.
 * Penduduk Makkah menaruhnya di antara kayu atap (Fathul Bari 4/49).
 */
function buatIdzkhir(grup: T.Group, l: (typeof lapang)[number], cahaya: T.Material): Lihat {
  const { titik, putar } = setempat(l), g = new T.Group(), kayu = new T.MeshStandardMaterial({ color: '#5f4229', flatShading: true, roughness: 1 }), jerami = ['#b9a566', '#a8985a', '#c9b878'].map((color) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }))
  const taruh = (o: T.Object3D, x: number, z: number, naik = 0, arah = 0) => { o.position.copy(titik(x, z, naik)); o.rotation.y = putar + arah; g.add(o); return o }
  const r = pengacak(63), P = 3, D = 2.5, T0 = 2.05, badan = taruh(rumah(P, T0 - 0.25, D, 2, cahaya), 0, -0.7)
  const atap = new T.Group()
  for (let i = 0; i < 5; i++) atap.add(new T.Mesh(new T.CylinderGeometry(0.06, 0.07, D + 0.9, 6).rotateX(Math.PI / 2).translate((i / 4 - 0.5) * (P + 0.1), 0.1, 0.05), kayu))
  // Batang-batang idzkhirnya ditumpuk melintang di atas kayu, dan ujungnya terurai di tepi depan.
  for (let i = 0; i < 230; i++) {
    const panjang = 0.9 + r() * 0.7, o = new T.Mesh(new T.CylinderGeometry(0.012, 0.02, panjang, 4).rotateX(Math.PI / 2), jerami[i % 3]), z = (r() - 0.5) * (D + 0.35)
    o.position.set((r() - 0.5) * (P + 0.3), 0.2 + r() * 0.13, z)
    o.rotation.set(z > 0.8 ? 0.35 + r() * 0.3 : (r() - 0.5) * 0.12, (r() - 0.5) * 0.5, 0)
    atap.add(o)
  }
  atap.add(new T.Mesh(pahat(new T.BoxGeometry(P + 0.25, 0.14, D + 0.2, 5, 1, 5), 0.06, 12).translate(0, 0.2, 0), jerami[1]))
  atap.position.y = T0
  badan.add(atap)
  ;([[2.05, 0.5], [2.6, 0.05], [2.35, 1.15], [-2.15, 0.75], [-2.55, 0.2], [1.55, 1.35]] as const).forEach(([x, z], i) => taruh(benda.idzkhir(false, i * 3), x, z, -0.03, i).scale.setScalar(0.85 + (i % 3) * 0.14))
  // Ikatan yang sudah dipotong, bersandar di dinding.
  for (const [x, m] of [[0.55, 0.1], [0.92, -0.06], [1.24, 0.05]]) { const o = taruh(benda.idzkhir(true, x * 9), x, 0.95, 0, 0); o.scale.setScalar(1.25); o.rotation.set(-0.24, putar, m, 'YXZ') }
  grup.add(gabung(g))
  const depan = titik(0, 4).sub(titik(0, 0)).setY(0).normalize()
  return { tempat: titik(0, 0), jangkau: 11, bingkai: { pusat: titik(0.35, 0, 1.4), dari: new T.Vector3(depan.x + depan.z * 0.35, 0.42, depan.z - depan.x * 0.35), lebar: 5.4, tinggi: 5.2 } }
}
/** Tempat memandang ke gunung-gunung di seberang lembah, bersama unta pemain. */
function pandanganLuas(): Lihat {
  const { x, z } = diJalur(0.17)
  // Kameranya rendah, supaya untanya, gunung, langit, dan tanahnya terlihat sekaligus.
  return { tempat: { x, z }, jangkau: 9, unta: true, bingkai: (u, tegak) => ({ pusat: new T.Vector3(u.x, u.y + 2, u.z), dari: new T.Vector3(-0.7, 0.02, 0.7), lebar: tegak ? 5.4 : 7.4, tinggi: 6.4 }) }
}

/** Ukuran kantung air di tanah. Sama dengan ukurannya setelah tergantung di unta pemain. */
const BESAR_KANTUNG = 0.8
/**
 * Empat kantung air di tepi jalan, dan tikar di depan rumah yang dituju. Letak ibu pembawa airnya juga ditentukan di sini.
 * Bidangnya: x searah jalan, z menuju tengah jalan, yaitu ke arah kamera.
 */
function buatSinggah(grup: T.Group) {
  const [a, b] = letakSinggah.map((l) => diJalur(l.u)), muat = meja(letakSinggah[0], { x: a.ax, z: a.az }), turun = meja(diSamping(letakSinggah[1].u, -7.7), { x: b.ax, z: b.az })
  const tikar = benda.tikar(2.3, 1.5, '#7a4a34', '#e8d2a0'), t = turun.titik(0.95, -0.35, 0.04)
  tikar.position.fromArray(t)
  tikar.rotation.y = turun.putar
  grup.add(tikar)
  const kantung = [-1.65, -0.6, 0.45, 1.5].map((x, i) => {
    const o = benda.kirbat(), miring = [0.12, -0.16, 0.1, -0.08][i]
    Object.assign(o.userData, {
      jalan: new T.Vector3(...muat.titik(x, 0.75 + (i % 2) * 0.12, 0.01)), arahJalan: muat.putar + Math.PI / 2 + miring,
      tikar: new T.Vector3(...turun.titik(0.95 + ((i % 2) - 0.5) * 0.95, i < 2 ? -0.62 : -0.1, 0.07)), arahTikar: turun.putar + Math.PI / 2 - miring, besar: BESAR_KANTUNG,
    })
    grup.add(o)
    return o
  })
  const orang = (m: typeof muat, x: number, z: number, kx: number, kz: number) => { const p = m.letak(x, z), k = m.letak(kx, kz); return { ...p, arah: Math.atan2(k.x - p.x, k.z - p.z) } }
  return {
    muat, turun, kantung,
    /** Tempat ibu pembawa airnya: menunggu di samping kantungnya, lalu di samping tikarnya. */
    ibu: { tunggu: orang(muat, 2.35, -1.5, 0.6, 3), sampai: orang(turun, 2.75, -0.9, 0, 3) },
    /** beres = airnya sudah sampai di depan rumah. */
    setel(beres: boolean) {
      for (const o of kantung) {
        grup.add(o)
        o.position.copy(beres ? o.userData.tikar : o.userData.jalan)
        o.rotation.set(0, beres ? o.userData.arahTikar : o.userData.arahJalan, 0)
        o.scale.setScalar(BESAR_KANTUNG)
      }
    },
  }
}

/**
 * Isi ketiga babak di Bab 1: rumah-rumah Makkah, kandang kambing di pinggir lembah, dan kantung air di jalan yang sepi.
 * Ka'bah tidak ditampilkan. Alasannya ada di medan.ts.
 */
export function buatKampung() {
  const grup = new T.Group(), cahaya = bahanJendela(), r = pengacak(41), letak = lapang.find((l) => l.nama === 'kandang')
  grup.add(permukiman(letakRumah(), cahaya, r))
  const kandang = letak && buatKandang(grup, letak, r), singgah = letakSinggah.length ? buatSinggah(grup) : undefined
  singgah?.setel(false)
  const semak = lapang.find((l) => l.nama === 'idzkhir'), lihat: Partial<Record<IdLihat, Lihat>> = {}
  if (semak) lihat.idzkhir = buatIdzkhir(grup, semak, cahaya)
  if (letak) lihat.ciptaan = pandanganLuas()
  return {
    grup, kandang, singgah, lihat,
    /** Kambingnya santai sebelum dan sesudah kegiatan. Kantung airnya di tepi jalan, atau di depan rumah kalau sudah diantar. */
    setel(beres: boolean) { singgah?.setel(beres); kandang?.kambing.forEach((k) => { k.badan.sikap = 'santai'; k.grup.position.copy(k.tempat); k.grup.rotation.y = k.hadap }) },
    gerak(jam: number, waktu: number) {
      kandang?.kambing.forEach((k) => k.badan.gerak(jam))
      redupkan(cahaya, waktu)
    },
  }
}
