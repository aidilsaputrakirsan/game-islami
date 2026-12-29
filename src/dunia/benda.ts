import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { campur, jepit } from './acak'
import { matBatu, pahat } from './bentang'

const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 0.95, ...lain })
const bayang = <O extends T.Object3D>(o: O) => { o.traverse((m) => { if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true }); return o }
function rakit(...isi: [T.BufferGeometry, T.Material, number, number, number, number?, number?, number?][]) {
  const g = new T.Group()
  for (const [geo, m, x, y, z, rx = 0, ry = 0, rz = 0] of isi) {
    const o = new T.Mesh(geo, m)
    o.position.set(x, y, z)
    o.rotation.set(rx, ry, rz)
    g.add(o)
  }
  return bayang(g)
}

/** Bahan kain bergaris. Garisnya dihitung dari koordinat permukaan, jadi tidak butuh gambar. */
export function kain(dasar: string, garis: string, banyak = 5) {
  const k = document.createElement('canvas')
  k.width = 128
  k.height = 8
  const c = k.getContext('2d')!
  c.fillStyle = dasar
  c.fillRect(0, 0, 128, 8)
  c.fillStyle = garis
  for (let i = 0; i < banyak; i++) { const x = ((i + 0.5) / banyak) * 128; c.fillRect(x - 5, 0, 3, 8); c.fillRect(x + 1, 0, 6, 8) }
  const t = new T.CanvasTexture(k)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map: t, roughness: 1, side: T.DoubleSide })
}

/** Menggabung benda diam yang bahannya sama menjadi satu mesh, supaya HP tidak menggambar ratusan benda kecil. */
export function gabung(grup: T.Group) {
  const kumpulan = new Map<string, { bahan: T.MeshStandardMaterial; geo: T.BufferGeometry[] }>()
  grup.updateMatrixWorld(true)
  grup.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const m = o.material as T.MeshStandardMaterial, kunci = m.map || m.emissiveIntensity !== 1 ? m.uuid : `${m.color.getHex()} ${m.side} ${m.flatShading} ${m.userData.tekstur}`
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

/** Bahan tanah liat. Garis putaran dan bintiknya muncul kalau gambar halus menyala. */
const liat = (warna: string) => mat(warna, { side: T.DoubleSide, flatShading: false, roughness: 0.88, userData: { tekstur: 'liat' } })
/** Wadah yang dibentuk dengan diputar. profil = [jari, tinggi] dari alas, lewat bibir, sampai ke dalamnya. Lekuknya dihaluskan, jadi tidak ada sudut yang tajam. */
function gerabah(profil: [number, number][], sisi: number, m: T.Material) {
  const lekuk = new T.SplineCurve(profil.map(([x, y]) => new T.Vector2(x, y))).getPoints(Math.round(profil.length * (sisi > 20 ? 1.7 : 1.2))).map((p) => p.set(Math.max(0, p.x), Math.max(0, p.y)))
  return new T.Mesh(new T.LatheGeometry(lekuk, sisi), m)
}
const MANGKUK: [number, number][] = [[0, 0], [0.24, 0.005], [0.5, 0.22], [0.545, 0.34], [0.47, 0.325], [0.24, 0.09], [0, 0.07]]
/** Permukaan isi mangkuk yang bisa naik dan turun. k = 0 hampir habis, 1 = penuh. Lebarnya mengikuti dinding dalam mangkuknya. */
export function isiMangkuk(m: T.Material) {
  const o = new T.Mesh(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), m)
  o.receiveShadow = true
  const isi = (k: number) => { o.visible = k > 0.01; o.position.y = campur(0.09, 0.27, k); o.scale.setScalar(campur(0.2, 0.455, Math.sqrt(jepit(k, 0, 1)))) }
  isi(1)
  return { o, isi }
}

const KURMA = ['#e0a02e', '#d17f28', '#c4651f', '#e3ad44', '#cc7424'].map((w) => mat(w, { flatShading: false, roughness: 0.4 })), PANGKAL_KURMA = mat('#f0e0b0')
/** Satu butir kurma. pangkal = arah kelopaknya. */
export function butirKurma(n: number, letak: T.Vector3, pangkal: T.Vector3, besar = 1) {
  const g = new T.Group().add(new T.Mesh(new T.SphereGeometry(0.066, 8, 6).scale(1, 1.6, 1), KURMA[Math.floor(n) % KURMA.length]), new T.Mesh(new T.CylinderGeometry(0.014, 0.032, 0.03, 6).translate(0, 0.108, 0), PANGKAL_KURMA))
  g.position.copy(letak)
  g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pangkal.normalize())
  g.scale.setScalar(besar)
  return g
}

export const benda = {
  /** Kantong air dari kulit. */
  air: () => rakit(
    [pahat(new T.IcosahedronGeometry(0.34, 1).scale(1, 1.05, 0.8), 0.05, 41), mat('#8d5a35'), 0, 0.34, 0],
    [new T.CylinderGeometry(0.07, 0.13, 0.24, 7), mat('#6d4226'), 0, 0.74, 0],
    [new T.CylinderGeometry(0.09, 0.09, 0.08, 7), mat('#3f86b5'), 0, 0.88, 0],
  ),
  /** Keranjang kurma segar (ruthab): keemasan dan jingga, dengan tangkai dan daunnya. Warnanya sengaja bukan cokelat tua, supaya jelas makanan. */
  kurma: () => {
    const g = rakit(
      [new T.CylinderGeometry(0.4, 0.29, 0.36, 12), mat('#d2a55c'), 0, 0.18, 0], [new T.TorusGeometry(0.4, 0.045, 5, 14), mat('#a87b3c'), 0, 0.36, 0, Math.PI / 2],
      [new T.TorusGeometry(0.352, 0.03, 4, 14), mat('#a8402f'), 0, 0.2, 0, Math.PI / 2],
    )
    const daun = mat('#7f9f3f'), tangkai = mat('#e2b04a'), atas = new T.Vector3(0, 1, 0)
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4, r = 0.073 * Math.sqrt(i)
      g.add(butirKurma(i, new T.Vector3(Math.cos(a) * r, 0.47 - r * 0.28, Math.sin(a) * r), new T.Vector3(Math.cos(a * 1.7), 0.45, Math.sin(a * 1.7))))
    }
    // Tiga tangkai menjulur ke luar keranjang, masing-masing masih berbuah.
    for (const [n, a] of [0.5, 2.7, 4.7].entries()) {
      const luar = new T.Vector3(Math.cos(a), 0, Math.sin(a)), sisi = new T.Vector3(-luar.z, 0, luar.x), p = luar.clone().multiplyScalar(0.2).setY(0.5), q = luar.clone().multiplyScalar(0.62).setY(0.43)
      const o = new T.Mesh(new T.CylinderGeometry(0.012, 0.018, p.distanceTo(q), 5), tangkai)
      o.position.copy(p).lerp(q, 0.5)
      o.quaternion.setFromUnitVectors(atas, q.clone().sub(p).normalize())
      g.add(o)
      for (const [j, s] of [[0.98, 0], [0.78, 1], [0.7, -1]]) g.add(butirKurma(n + j * 10, p.clone().lerp(q, j).addScaledVector(sisi, 0.075 * s).setY(0.4 + 0.02 * (1 - j)), sisi.clone().multiplyScalar(-s).addScaledVector(luar, -0.6).setY(0.5)))
      const d = new T.Mesh(new T.ConeGeometry(0.06, 0.44, 4).scale(1, 1, 0.25), daun)
      d.position.copy(luar).multiplyScalar(0.34).addScaledVector(sisi, 0.14).setY(0.53)
      d.quaternion.setFromUnitVectors(atas, luar.clone().addScaledVector(sisi, 0.35).setY(0.42).normalize())
      g.add(d)
    }
    return gabung(g)
  },
  /** Tumpukan roti pipih. */
  roti: () => rakit(...[0, 1, 2].map((i) => [pahat(new T.CylinderGeometry(0.38, 0.4, 0.1, 11), 0.035, 60 + i), mat(['#d9a862', '#e2b56f', '#d3a05a'][i]), 0.03 * (i - 1), 0.06 + i * 0.105, 0.02 * i] as [T.BufferGeometry, T.Material, number, number, number])),
  /** Keju kering (aqith) berbentuk bulatan-bulatan putih, di atas piring anyaman. */
  keju: () => {
    const g = rakit([new T.CylinderGeometry(0.42, 0.34, 0.09, 13), mat('#d2a55c'), 0, 0.045, 0], [new T.TorusGeometry(0.4, 0.035, 5, 14), mat('#a87b3c'), 0, 0.09, 0, Math.PI / 2]), putih = [mat('#fbf5e6'), mat('#f1e8d2')]
    for (let i = 0; i < 8; i++) {
      const atas = i > 5, a = i * (atas ? Math.PI : 1.05), r = atas ? 0.09 : i ? 0.24 : 0, o = new T.Mesh(pahat(new T.IcosahedronGeometry(0.125, 1).scale(1, 0.82, 1), 0.02, 25 + i), putih[i % 2])
      o.position.set(Math.cos(a) * r, atas ? 0.36 : 0.18, Math.sin(a) * r)
      g.add(o)
    }
    return bayang(g)
  },
  /** Keranjang berisi ikan. Bentuk ikannya polos, tanpa mata. */
  ikan: () => {
    const g = rakit([new T.CylinderGeometry(0.42, 0.32, 0.3, 12), mat('#c79a55'), 0, 0.15, 0], [new T.TorusGeometry(0.42, 0.04, 5, 14), mat('#a87b3c'), 0, 0.3, 0, Math.PI / 2]), sisik = [mat('#a9bcc4', { roughness: 0.45 }), mat('#8fa6b2', { roughness: 0.45 })]
    for (let i = 0; i < 5; i++) {
      const o = new T.Group().add(new T.Mesh(new T.SphereGeometry(0.11, 8, 6).scale(2.3, 0.75, 1), sisik[i % 2]), new T.Mesh(new T.ConeGeometry(0.12, 0.2, 4).scale(1, 1, 0.35).rotateZ(-Math.PI / 2).translate(-0.31, 0, 0), sisik[i % 2]))
      o.position.set((i % 3 - 1) * 0.09, 0.32 + i * 0.04, (i - 2) * 0.1)
      o.rotation.set(0, i * 0.9 + 0.2, 0.12)
      g.add(o)
    }
    return bayang(g)
  },
  /** Selimut tergulung. */
  selimut: () => rakit([new T.CylinderGeometry(0.24, 0.24, 0.9, 12).rotateZ(Math.PI / 2), kain('#3f6f86', '#f0e2c0', 4), 0, 0.25, 0]),
  batu: () => rakit([pahat(new T.IcosahedronGeometry(0.52, 1), 0.24, 44), matBatu('#8a7b70'), 0, 0.38, 0]),
  /** Ranting berduri yang menghalangi jalan. */
  ranting: () => {
    const kayu = mat('#6b5440'), duri = mat('#8d7355')
    const g = rakit([new T.CylinderGeometry(0.035, 0.06, 1.25, 5), kayu, 0, 0.16, 0, 0.1, 0, Math.PI / 2], [new T.CylinderGeometry(0.02, 0.04, 0.6, 5), kayu, 0.2, 0.2, 0.2, 1.1, 0, 0.9], [new T.CylinderGeometry(0.02, 0.035, 0.5, 5), kayu, -0.22, 0.22, -0.16, -1, 0, 0.7])
    for (let i = 0; i < 9; i++) {
      const o = new T.Mesh(new T.ConeGeometry(0.028, 0.2, 4), duri)
      o.position.set(-0.5 + i * 0.125, 0.24, i % 2 ? 0.07 : -0.07)
      o.rotation.set(i % 2 ? 0.8 : -0.8, 0, (i % 3) * 0.4 - 0.4)
      g.add(o)
    }
    return bayang(g)
  },
  /** Tiang kayu dengan kain, penunjuk arah di pinggir jalan. */
  tiang: () => rakit([new T.CylinderGeometry(0.05, 0.07, 1.3, 6), mat('#6a482d'), 0, 0.65, 0], [new T.BoxGeometry(0.5, 0.3, 0.03), mat('#3f6f86'), 0.27, 1.08, 0, 0, 0.15]),
  /** Tempayan besar yang tidak cocok untuk mendaki. */
  tempayan: (sisi = 14) => bayang(new T.Group().add(gerabah([[0.02, 0], [0.27, 0], [0.49, 0.4], [0.51, 0.72], [0.35, 1.02], [0.24, 1.12], [0.325, 1.23], [0.27, 1.23], [0.18, 1.1]], sisi, liat('#b8693f')))),
  /** Buntalan barang di punggung unta. */
  buntalan: (warna: string) => rakit([pahat(new T.IcosahedronGeometry(0.4, 1).scale(1, 0.85, 1), 0.08, 46), mat(warna), 0, 0.34, 0], [new T.TorusGeometry(0.33, 0.03, 5, 12), mat('#3d2a1c'), 0, 0.36, 0, 0, 0.7], [pahat(new T.IcosahedronGeometry(0.12, 0), 0.05, 47), mat(warna), 0, 0.72, 0]),
  mangkuk: () => bayang(new T.Group().add(gerabah(MANGKUK, 30, liat('#a5643c')))),
  /** Nampan berisi hidangan. */
  nampan: () => {
    const g = rakit([new T.CylinderGeometry(0.52, 0.46, 0.07, 16), mat('#c4924a', { metalness: 0.35, roughness: 0.5 }), 0, 0.05, 0])
    const r = benda.roti(), k = benda.kurma()
    r.scale.setScalar(0.55); r.position.set(-0.17, 0.08, 0.04)
    k.scale.setScalar(0.5); k.position.set(0.23, 0.08, -0.04)
    return g.add(r, k)
  },
  /** Kendi air minum. */
  kendi: (sisi = 14) => bayang(new T.Group().add(
    gerabah([[0.02, 0], [0.19, 0], [0.315, 0.22], [0.275, 0.44], [0.115, 0.62], [0.15, 0.775], [0.1, 0.775]], sisi, liat('#c37b4c')),
    new T.Mesh(new T.TorusGeometry(0.16, 0.035, 7, 14, Math.PI).rotateZ(-Math.PI / 2).translate(0.2, 0.5, 0), liat('#a5643c')),
  )),
  /** Mangkuk berisi susu. Susunya bisa berkurang lewat `userData.isi`. */
  susu: () => {
    const g = benda.mangkuk(), { o, isi } = isiMangkuk(mat('#fffaf0', { flatShading: false, roughness: 0.35, emissive: '#fff4de', emissiveIntensity: 0.15 }))
    g.userData.isi = isi
    return g.add(o)
  },
  /** Seikat rumput. */
  rumput: () => {
    const g = new T.Group(), hijau = [mat('#7d9a3f'), mat('#93ab4c'), mat('#6c8636')]
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.055 * Math.sqrt(i), o = new T.Mesh(new T.ConeGeometry(0.045, 0.72 + (i % 4) * 0.09, 4), hijau[i % 3])
      o.position.set(Math.cos(a) * r, 0.36, Math.sin(a) * r)
      o.rotation.set(Math.sin(a) * r * 2.4, 0, -Math.cos(a) * r * 2.4)
      g.add(o)
    }
    g.add(new T.Mesh(new T.TorusGeometry(0.19, 0.035, 5, 12).rotateX(Math.PI / 2).translate(0, 0.26, 0), mat('#b98d4f')))
    return bayang(g)
  },
  /**
   * Kantung air besar dari kulit, seperti dua kantung di kanan dan kiri unta yang disebut di Shahih al-Bukhari 344. Lembar tengahnya kulit tambahan (Fathul Bari 1/452).
   * Pipih ke arah x, supaya menempel di sisi unta. Lehernya diikat, dan alasnya di y = 0.
   */
  kirbat: () => {
    const kulit = mat('#8a5836', { flatShading: false, roughness: 0.78 }), tambahan = mat('#a26f45', { flatShading: false, roughness: 0.82 }), tali = mat('#dcc393')
    const badan = (tebal: number, lebar: number) => {
      const g = new T.SphereGeometry(1, 26, 18), p = g.getAttribute('position') as T.BufferAttribute
      const tumpul = (n: number, k: number) => Math.sign(n) * Math.abs(n) ** k
      for (let i = 0; i < p.count; i++) {
        const y = tumpul(p.getY(i), 0.8), z = tumpul(p.getZ(i), 0.78)
        // Airnya mengumpul di bawah, jadi bagian bawahnya lebih gemuk.
        p.setXYZ(i, p.getX(i) * tebal * (1 - 0.3 * y), 0.37 + y * 0.37, z * lebar * (1 - 0.13 * y))
      }
      g.computeVertexNormals()
      return g
    }
    const jahitan = new T.TorusGeometry(1, 0.03, 5, 30).rotateY(Math.PI / 2).scale(0.5, 0.375, 0.325).translate(0, 0.365, 0)
    // Dililit tali dua kali, supaya jelas terbaca sebagai barang bawaan.
    const lilit = (y: number, k: number) => new T.Mesh(new T.TorusGeometry(1, 0.05, 6, 34).rotateX(Math.PI / 2).scale(0.178 * k, 0.42, 0.335 * k).translate(0, y, 0), tali)
    const g = new T.Group().add(new T.Mesh(badan(0.17, 0.33), kulit), new T.Mesh(badan(0.178, 0.15), tambahan), new T.Mesh(jahitan, tali), lilit(0.24, 1.03), lilit(0.5, 0.97))
    const leher = new T.Group().add(new T.Mesh(new T.CylinderGeometry(0.066, 0.075, 0.12, 10).translate(0, 0.05, 0), kulit), new T.Mesh(new T.TorusGeometry(0.052, 0.02, 6, 12).rotateX(Math.PI / 2).translate(0, 0.1, 0), tali), new T.Mesh(new T.CylinderGeometry(0.085, 0.04, 0.07, 10).translate(0, 0.145, 0), kulit))
    leher.position.set(0, 0.68, 0.17)
    leher.rotation.x = 0.5
    // Tali untuk menggantungkannya di pelana.
    const gantungan = new T.Mesh(new T.TorusGeometry(0.17, 0.016, 5, 14, Math.PI).rotateY(Math.PI / 2).translate(0, 0.69, -0.06), tali)
    return gabung(g.add(leher, gantungan))
  },
  /** Serumpun rumput idzkhir: batangnya tipis dan tegak (Fathul Bari 4/49). ikat = sudah dipotong dan diikat. */
  idzkhir: (ikat = false, benih = 0) => {
    const g = new T.Group(), warna = [mat('#b5ad62'), mat('#99a052'), mat('#cbbb78')]
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4 + benih, r = (ikat ? 0.028 : 0.05) * Math.sqrt(i), t = 0.62 + ((i * 7 + benih) % 5) * 0.09, rebah = ikat ? 0.5 : 1.7, o = new T.Mesh(new T.CylinderGeometry(0.006, 0.014, t, 4).translate(0, t / 2, 0), warna[i % 3])
      o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
      o.rotation.set(Math.sin(a) * r * rebah, 0, -Math.cos(a) * r * rebah)
      // Ujungnya berbulir kecil.
      const bulir = new T.Mesh(new T.ConeGeometry(0.02, 0.13, 4).translate(0, t + 0.04, 0), warna[2])
      bulir.position.copy(o.position)
      bulir.rotation.copy(o.rotation)
      g.add(o, bulir)
    }
    if (ikat) g.add(new T.Mesh(new T.TorusGeometry(0.15, 0.024, 5, 14).rotateX(Math.PI / 2).translate(0, 0.33, 0), mat('#8d6a3c')))
    return gabung(g)
  },
  tikar: (p: number, l: number, dasar = '#a8402f', garis = '#f0d9a4') => {
    const o = new T.Mesh(new T.BoxGeometry(p, 0.05, l), kain(dasar, garis, 6))
    o.receiveShadow = true
    return o
  },
}

/** Tenda dengan sisi depan (+z) terbuka. */
export function tenda(p: number, l: number, t: number, dasar: string, garis: string) {
  const potong = [[-l / 2, 0], [-l * 0.36, t * 0.66], [-l * 0.06, t], [l * 0.24, t * 0.86], [l / 2, t * 0.68]], n = 6
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let i = 0; i <= n; i++) for (let j = 0; j < potong.length; j++) {
    const x = (i / n - 0.5) * p, kendur = j ? 0.1 * t * Math.abs(Math.sin((i / n) * Math.PI * 2)) : 0
    pos.push(x, potong[j][1] - kendur, potong[j][0])
    uv.push(i / n, j / 4)
  }
  const m = potong.length
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  // Dinding samping menutup sampai tanah.
  for (const i of [0, n]) {
    const x = (i / n - 0.5) * p, awal = pos.length / 3
    for (const [z, y] of [...potong, [l * 0.3, 0]]) { pos.push(x, y, z); uv.push(0.02, 0) }
    for (let j = 1; j < m; j++) idx.push(awal, awal + j, awal + j + 1)
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(idx)
  geo.computeVertexNormals()
  const g = new T.Group(), kayu = mat('#6a482d')
  g.add(new T.Mesh(geo, kain(dasar, garis, 5)))
  for (const x of [-0.47, 0, 0.47]) {
    const o = new T.Mesh(new T.CylinderGeometry(0.045, 0.055, t * 0.7, 6), kayu)
    o.position.set(x * p, t * 0.34, l * 0.48)
    g.add(o)
  }
  return bayang(g)
}

/** Nampan anyaman. Namanya di tengah selama belum dipasang, lalu pindah ke pinggir supaya tetap terbaca saat ditumpuk. tumpang = jari nampan yang akan ditaruh di atasnya. */
export function nampan(jari: number, dasar: string, tepi: string, nama: string, tumpang?: number) {
  const lukis = (melingkar: boolean) => {
    const k = document.createElement('canvas'), n = 512, c = k.getContext('2d')!, p = n / 2
    k.width = k.height = n
    c.fillStyle = dasar
    c.fillRect(0, 0, n, n)
    // Gulungan jerami yang diikat melingkar. Ikatannya berselang-seling di tiap gulungan, dan tepinya lebih gelap supaya gulungannya tampak membulat.
    for (let r = 20, baris = 0; r < p; r += 21, baris++) {
      const ikat = Math.max(8, Math.round((r * Math.PI * 2) / 27)), geser = baris * 0.5
      c.lineWidth = 17
      for (let i = 0; i < ikat; i++) {
        c.strokeStyle = i % 2 ? 'rgba(110, 70, 28, 0.13)' : 'rgba(255, 244, 214, 0.2)'
        c.beginPath(); c.arc(p, p, r, ((i + geser) / ikat) * Math.PI * 2, ((i + geser + 0.86) / ikat) * Math.PI * 2); c.stroke()
      }
      c.lineWidth = 4
      c.strokeStyle = 'rgba(84, 52, 20, 0.24)'
      c.beginPath(); c.arc(p, p, r + 10.5, 0, 7); c.stroke()
    }
    c.lineWidth = 34
    c.strokeStyle = tepi
    c.beginPath(); c.arc(p, p, p - 15, 0, 7); c.stroke()
    c.lineWidth = 9
    c.strokeStyle = 'rgba(255, 240, 210, 0.42)'
    for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; c.beginPath(); c.moveTo(p + Math.cos(a) * (p - 30), p + Math.sin(a) * (p - 30)); c.lineTo(p + Math.cos(a + 0.07) * p, p + Math.sin(a + 0.07) * p); c.stroke() }
    c.fillStyle = '#2f1d10'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (!melingkar) {
      const kata = nama.split(' '), besar = kata.length > 1 ? 118 : 108
      c.font = `700 ${besar}px "Reem Kufi", sans-serif`
      kata.forEach((t, i) => c.fillText(t, p, p + (i - (kata.length - 1) / 2) * besar * 0.95, n - 76))
    } else {
      // Hurufnya dibuat seukuran sisa tempat di antara nampan di atasnya dan tepinya, supaya tidak tertutup.
      const sisa = p - 32 - (tumpang! / jari) * p - 12, r = p - 32 - sisa / 2
      c.font = `700 ${Math.min(74, sisa / 0.72)}px "Reem Kufi", sans-serif`
      const lebar = [...nama].map((h) => c.measureText(h).width + 5), total = lebar.reduce((a, b) => a + b, 0)
      let s = -total / 2
      for (const [i, h] of [...nama].entries()) {
        const a = (s + lebar[i] / 2) / r
        c.save(); c.translate(p + r * Math.sin(a), p + r * Math.cos(a)); c.rotate(-a); c.fillText(h, 0, 0); c.restore()
        s += lebar[i]
      }
    }
    const t = new T.CanvasTexture(k)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  const gambar = lukis(false), muka = new T.MeshStandardMaterial({ map: gambar, roughness: 1, emissive: '#ffd59a', emissiveMap: gambar, emissiveIntensity: 0 }), terpasang = tumpang ? lukis(true) : null
  // Tepinya satu gulungan jerami yang membulat, sedikit lebih tinggi daripada mukanya.
  const bibir = mat(tepi, { flatShading: false, emissive: tepi, emissiveIntensity: 0 }), putih = new T.Color('#fff'), redup = new T.Color('#bdb2a5')
  const g = new T.Group().add(
    new T.Mesh(new T.TorusGeometry(jari * 0.985, 0.052, 8, 48).rotateX(Math.PI / 2).translate(0, 0.02, 0), bibir),
    new T.Mesh(new T.CircleGeometry(jari, 48).rotateX(-Math.PI / 2).translate(0, 0.05, 0), muka),
  )
  bayang(g)
  return {
    grup: g,
    pasang() { if (terpasang) { muka.map?.dispose(); muka.map = muka.emissiveMap = terpasang } },
    /** 1 = menyala karena namanya sedang disebut, 0 = biasa, -1 = meredup karena yang lain sedang disebut. */
    sorot(n: number) {
      muka.emissiveIntensity = Math.max(0, n) * 0.75
      bibir.emissiveIntensity = Math.max(0, n) * 0.9
      muka.color.lerpColors(putih, redup, Math.max(0, -n))
    },
  }
}

/** Papan nama kecil dengan tulisan di sisi +z. */
export function papanNama(nama: string, l: number, t: number) {
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = 256
  k.height = Math.round((256 * t) / l)
  c.fillStyle = '#f3e4c6'
  c.fillRect(0, 0, k.width, k.height)
  c.fillStyle = '#2f1d10'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `700 ${Math.round(k.height * 0.86)}px "Alegreya Sans", sans-serif`
  c.fillText(nama, 128, k.height * 0.53, 244)
  const peta = new T.CanvasTexture(k)
  peta.colorSpace = T.SRGBColorSpace
  peta.anisotropy = 4
  const kayu = mat('#8a6238')
  return new T.Mesh(new T.BoxGeometry(l, t, 0.05), [kayu, kayu, kayu, kayu, new T.MeshStandardMaterial({ map: peta, emissiveMap: peta, roughness: 1, emissive: '#fff0d0', emissiveIntensity: 0.3 }), kayu])
}
let pendar: T.CanvasTexture | undefined
/** Lentera di atas tiang pendek, dengan nama hari di depannya. */
export function lentera(nama: string) {
  if (!pendar) {
    const k = document.createElement('canvas'), c = k.getContext('2d')!, g = c.createRadialGradient(64, 64, 4, 64, 64, 64)
    k.width = k.height = 128
    g.addColorStop(0, 'rgba(255, 205, 120, 1)')
    g.addColorStop(0.35, 'rgba(255, 170, 80, 0.42)')
    g.addColorStop(1, 'rgba(255, 150, 60, 0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    pendar = new T.CanvasTexture(k)
    pendar.colorSpace = T.SRGBColorSpace
  }
  const tembaga = mat('#a8713a', { flatShading: false, metalness: 0.45, roughness: 0.42, side: T.DoubleSide }), api = mat('#e8c89a', { flatShading: false, emissive: '#ffa63d', emissiveIntensity: 0 })
  const logam = new T.Group(), pasang = (geo: T.BufferGeometry, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, tembaga); o.position.set(x, y, z); logam.add(o) }
  const putar = (...p: [number, number][]) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 24)
  // Alas dan tutupnya dibentuk dengan diputar, lalu rangkanya melengkung mengikuti kacanya.
  pasang(putar([0, 0.49], [0.15, 0.49], [0.225, 0.52], [0.235, 0.545], [0.2, 0.57], [0, 0.575]))
  pasang(putar([0.215, 0.91], [0.25, 0.92], [0.24, 0.945], [0.17, 1], [0.09, 1.045], [0.055, 1.09], [0.062, 1.11], [0, 1.13]))
  pasang(new T.TorusGeometry(0.062, 0.014, 6, 18), 0, 1.185)
  for (let i = 0; i < 6; i++) pasang(new T.TorusGeometry(0.6, 0.011, 4, 7, 0.62).rotateZ(-0.31).translate(-0.385, 0.74, 0).rotateY((i / 6) * Math.PI * 2 + 0.26))
  const g = rakit(
    [new T.CylinderGeometry(0.085, 0.14, 0.5, 14), mat('#6a482d', { flatShading: false }), 0, 0.25, 0],
    [putar([0.165, 0.56], [0.195, 0.65], [0.204, 0.74], [0.195, 0.83], [0.165, 0.92]), api, 0, 0, 0],
  )
  g.add(gabung(logam))
  const papan = bayang(papanNama(nama, 0.94, 0.31))
  papan.position.set(0, 0.27, 0.2)
  papan.rotation.x = -0.22
  const cahaya = new T.Sprite(new T.SpriteMaterial({ map: pendar, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }))
  cahaya.position.y = 0.76
  // Cahayanya jatuh ke tanah di sekelilingnya.
  const lantai = new T.Mesh(new T.CircleGeometry(1.15, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: pendar, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }))
  lantai.position.y = 0.035
  g.add(papan, cahaya, lantai)
  return {
    grup: g,
    /** 0 = padam, 1 = menyala, lebih dari 1 = paling terang. */
    terang(n: number) {
      api.emissiveIntensity = n * 2.2
      cahaya.material.opacity = Math.min(1, n * 0.75)
      cahaya.visible = n > 0.01
      cahaya.scale.setScalar(1.1 + n * 0.75)
      lantai.material.opacity = Math.min(0.62, n * 0.42)
      lantai.visible = cahaya.visible
    },
  }
}
