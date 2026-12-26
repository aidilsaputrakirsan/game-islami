import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { campur, pengacak } from './acak'
import { benda, kain } from './benda'
import { matBatu, pahat } from './bentang'
import { buatKambing } from './hewan'
import { diSamping, lapang, tinggi } from './medan'

export type Kampung = ReturnType<typeof buatKampung>
const DINDING = ['#b7936b', '#a5835f', '#c4a27a', '#b08d68']

/** Menggabung benda diam yang bahannya sama menjadi satu mesh, supaya HP tidak menggambar ratusan benda kecil. */
export function gabung(grup: T.Group) {
  const kumpulan = new Map<string, { bahan: T.MeshStandardMaterial; geo: T.BufferGeometry[] }>()
  grup.updateMatrixWorld(true)
  grup.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const m = o.material as T.MeshStandardMaterial, kunci = m.map || m.emissiveIntensity !== 1 ? m.uuid : `${m.color.getHex()} ${m.side}`
    const k = kumpulan.get(kunci) ?? { bahan: m, geo: [] }
    k.geo.push((o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).applyMatrix4(o.matrixWorld))
    kumpulan.set(kunci, k)
  })
  return new T.Group().add(...[...kumpulan.values()].map(({ bahan, geo }) => {
    const o = new T.Mesh(mergeGeometries(geo), bahan)
    o.castShadow = o.receiveShadow = true
    return o
  }))
}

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

/** Bidang setempat di sebuah tempat lapang: x sejajar jalur, z menuju jalur. */
export function setempat(l: { u: number; x: number; z: number }) {
  const dekat = diSamping(l.u, 0), putar = Math.atan2(dekat.x - l.x, dekat.z - l.z), c = Math.cos(putar), s = Math.sin(putar)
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
export const bahanJendela = () => new T.MeshStandardMaterial({ color: '#4a3524', emissive: '#ffae4f', emissiveIntensity: 0 })
/** Jendela meredup ketika pagi datang. */
export const redupkan = (cahaya: T.MeshStandardMaterial, waktu: number) => { cahaya.emissiveIntensity = campur(2.4, 0, Math.min(1, Math.max(0, (waktu - 0.5) / 0.3))) }

/** Pagar batu rendah, terbuka ke arah jalur. */
export function pagarKandang(titik: ReturnType<typeof setempat>['titik'], r: () => number) {
  const n = 75, pagar = new T.InstancedMesh(pahat(new T.IcosahedronGeometry(0.34, 1), 0.16, 77), matBatu('#a68c74'), n), o = new T.Object3D()
  for (let i = 0; i < n; i++) {
    const atas = i % 3 === 2, a = campur(0.96, Math.PI * 2 - 0.96, (i + r() * 0.4) / n), v = titik(Math.sin(a) * 4.7, Math.cos(a) * 3.7 - 0.6, atas ? 0.52 : 0.14)
    o.position.copy(v)
    o.rotation.set(r() * 3, r() * 6, r() * 3)
    o.scale.setScalar((atas ? 0.8 : 1) + r() * 0.35)
    o.updateMatrix()
    pagar.setMatrixAt(i, o.matrix)
  }
  pagar.castShadow = pagar.receiveShadow = true
  return pagar
}

/**
 * Perkampungan di lembah Makkah dan kandang kambing.
 * Ka'bah tidak ditampilkan, karena bentuknya pada masa itu belum diteliti untuk game ini.
 */
export function buatKampung() {
  const grup = new T.Group(), cahaya = bahanJendela(), r = pengacak(41)
  grup.add(permukiman(lapang.slice(0, -1), cahaya, r))
  const { titik, putar } = setempat(lapang[lapang.length - 1])
  grup.add(pagarKandang(titik, r))
  const warna = ['#7a5a44', '#efe6d6', '#8a6a50', '#d9c7a6', '#e9dfcd']
  const kambing = [-2.75, -1.35, 0, 1.35, 2.75].map((x, i) => {
    const k = buatKambing(warna[i], i * 5 + 31), anak = i % 4 !== 0, tempat = titik(x, anak ? -0.35 : -0.85)
    k.grup.scale.setScalar(anak ? 0.72 : 1.12)
    k.grup.position.copy(tempat)
    k.grup.rotation.y = putar + (2 - i) * 0.12
    grup.add(k.grup)
    return { badan: k, grup: k.grup, anak, tempat, x }
  })
  return {
    grup, titik, kambing,
    /** Kambingnya santai sebelum dan sesudah kegiatan. */
    setel() { kambing.forEach((k) => { k.badan.sikap = 'santai'; k.grup.position.copy(k.tempat) }) },
    gerak(jam: number, waktu: number) {
      kambing.forEach((k) => k.badan.gerak(jam))
      redupkan(cahaya, waktu)
    },
  }
}
